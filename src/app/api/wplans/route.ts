import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { nowJst } from "@/lib/kotei/time";

export const dynamic = "force-dynamic";

/**
 * 作業者の予定（ガントの作業者のバー。2026-12-15 川﨑部長・migration 0004）。入れる・直す・消すのは管理者だけ（予定の変更と同じ）。
 *   工程1つに何人でも・工程の期間の一部だけでも入れられる。エムネットのCSV取り込みでは変わらない。
 * POST { op: "add", process_id, worker, s, e }
 *      { op: "save", id, worker, s, e, base: { worker, s, e } }（画面が見ていた中身と今が違えば断る）
 *      { op: "cancel", id }
 */
const newId = () => "WP" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const VER = "UPDATE settings SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT) WHERE key = 'ver'";
const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max).trim() : "");
const okDay = (v: string) => /^\d{4}\/\d{2}\/\d{2}$/.test(v);

type Row = { id: string; item_id: string; process_id: string; worker: string; plan_start: string; plan_end: string };

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return Response.json({ error: "作業者の予定を入れる・直すのは管理者だけです。" }, { status: 403 });
  const b = (await req.json()) as Record<string, unknown>;
  const db = await getDb();
  const now = nowJst();
  const op = "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const log = (itemId: string, pid: string, detail: string) =>
    db
      .prepare("INSERT INTO action_log (at, recorded_at, account, worker, item_id, process_id, action, op_id, detail) VALUES (?, ?, ?, ?, ?, ?, '作業者の予定', ?, ?)")
      .bind(now, now, user.email, user.name, itemId, pid, op, detail);

  if (b.op === "add" || b.op === "save") {
    const worker = str(b.worker, 50);
    const s = str(b.s, 10);
    const e = str(b.e, 10);
    if (!worker) return Response.json({ error: "作業者を入れてください" }, { status: 400 });
    if (!okDay(s) || !okDay(e)) return Response.json({ error: `日付は 2026/12/16 の形で入れてください（${s || "空"}／${e || "空"}）` }, { status: 400 });
    if (s > e) return Response.json({ error: "始めが終わりより後になっています" }, { status: 400 });

    if (b.op === "add") {
      const pid = str(b.process_id, 40);
      const p = await db.prepare("SELECT id, item_id, name FROM processes WHERE id = ?").bind(pid).first<{ id: string; item_id: string; name: string }>();
      if (!p) return Response.json({ error: "工程が見つかりません（取り込みで消えたかもしれません）" }, { status: 404 });
      const id = newId();
      await db.batch([
        db
          .prepare("INSERT INTO worker_plans (id, item_id, process_id, worker, plan_start, plan_end, created_at, created_by, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(id, p.item_id, p.id, worker, s, e, now, user.email, now, user.email),
        log(p.item_id, p.id, `入れる：${p.name} ${worker} ${s}〜${e}`),
        db.prepare(VER),
      ]);
      return Response.json({ ok: true, id });
    }

    const id = str(b.id, 40);
    const r = await db.prepare("SELECT id, item_id, process_id, worker, plan_start, plan_end FROM worker_plans WHERE id = ? AND canceled_at = ''").bind(id).first<Row>();
    if (!r) return Response.json({ error: "作業者の予定が見つかりません（消されたかもしれません）" }, { status: 404 });
    const base = (b.base ?? {}) as Record<string, unknown>;
    if (r.worker !== str(base.worker, 50) || r.plan_start !== str(base.s, 10) || r.plan_end !== str(base.e, 10))
      return Response.json({ error: "画面を見ている間に、この作業者の予定が変わっていたので直しませんでした" }, { status: 409 });
    // 工程を変える（同じ品目の別の工程へ移す）こともできる
    let pid = r.process_id;
    const np = str(b.process_id, 40);
    if (np && np !== r.process_id) {
      const p = await db.prepare("SELECT id FROM processes WHERE id = ? AND item_id = ?").bind(np, r.item_id).first();
      if (!p) return Response.json({ error: "移す先の工程が見つかりません" }, { status: 404 });
      pid = np;
    }
    if (r.worker === worker && r.plan_start === s && r.plan_end === e && pid === r.process_id) return Response.json({ ok: true, changed: 0 });
    const what = [
      r.worker !== worker ? `作業者 ${r.worker}→${worker}` : worker,
      r.plan_start !== s || r.plan_end !== e ? `${r.plan_start}〜${r.plan_end}→${s}〜${e}` : "",
      pid !== r.process_id ? "工程を移した" : "",
    ]
      .filter(Boolean)
      .join("・");
    await db.batch([
      db.prepare("UPDATE worker_plans SET worker = ?, plan_start = ?, plan_end = ?, process_id = ?, updated_at = ?, updated_by = ? WHERE id = ?").bind(worker, s, e, pid, now, user.email, id),
      log(r.item_id, pid, `直す：${what}`),
      db.prepare(VER),
    ]);
    return Response.json({ ok: true, changed: 1 });
  }

  if (b.op === "cancel") {
    const id = str(b.id, 40);
    const r = await db.prepare("SELECT id, item_id, process_id, worker, plan_start, plan_end FROM worker_plans WHERE id = ? AND canceled_at = ''").bind(id).first<Row>();
    if (!r) return Response.json({ error: "作業者の予定が見つかりません（もう消されたかもしれません）" }, { status: 404 });
    await db.batch([
      db.prepare("UPDATE worker_plans SET canceled_at = ?, canceled_by = ? WHERE id = ?").bind(now, user.email, id),
      log(r.item_id, r.process_id, `消す：${r.worker} ${r.plan_start}〜${r.plan_end}`),
      db.prepare(VER),
    ]);
    return Response.json({ ok: true });
  }
  return Response.json({ error: "わからない操作です" }, { status: 400 });
}
