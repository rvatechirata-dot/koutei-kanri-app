"use client";

/**
 * ガントの「工程追加」（2026-12-14 川﨑部長「日程の入っていない工程に日程を入れる・新しい工程も足せるように」）。
 * 1つの品目の工程の並びを出し、
 *   ・今ある工程の開始予定・納期を入れる／直す（日程なしの工程は黄色で目立たせる）
 *   ・新しい工程を足す（名前・社内/外注・開始予定・納期・入れる場所。初めは出荷の前）
 * 保存は案件を直す画面と同じ /api/cases（kind: save）。案件・ほかの品目は今の値のまま送る。管理者だけ。
 * ⚠ エムネットから来た品目は、次のCSV取り込みでエムネットの中身に戻る（案件を直す画面と同じ）。
 */
import { useEffect, useState } from "react";
import type { BoardItem } from "@/lib/kotei/board";

type Row = Record<string, string>;
interface Doc {
  case: Row;
  items: (Row & { procs: Row[] })[];
  base: string;
}

const EDIT_A = ["mgmt_no", "sales_rep", "customer_po", "customer", "customer_contact", "order_date", "bulk_due", "note", "annotation", "hidden"];
const EDIT_I = ["kubun", "kubun2", "ext_barcode", "drawing_no", "name", "unit_price", "qty", "final_due", "knowhow", "note", "hidden"];
const EDIT_P = ["in_out", "name", "assignee", "machine", "plan_start", "due", "unit_price", "std_time", "note"];
const pick = (r: Row, keys: string[]) => Object.fromEntries(keys.map((k) => [k, r[k] ?? ""]));

/** 画面で持つ工程の1行。s・e は入力欄の形（YYYY-MM-DD） */
type P = { id: string; isNew: boolean; row: Row; name: string; in_out: string; s: string; e: string };

const INPUT = "min-h-11 rounded border border-ink-sub bg-white px-2 text-base";
const toInput = (v: string) => (v ?? "").slice(0, 10).replace(/\//g, "-");
/** 日付を変えていなければ元の値（時刻つきも）のまま */
const back = (v: string, old: string) => {
  const n = v.replace(/-/g, "/");
  return n === (old ?? "").slice(0, 10) ? old ?? "" : n;
};
const isShip = (name: string) => name.includes("出荷");
const nid = () => "P" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export default function ProcAddBox({ it, onClose, onSaved }: { it: BoardItem; onClose: () => void; onSaved: (msg: string) => void }) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [ps, setPs] = useState<P[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  // 新しい工程の欄
  const [nf, setNf] = useState({ name: "", in_out: "社内", s: "", e: "", at: -1 });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch(`/api/cases?id=${encodeURIComponent(it.case_id)}`, { cache: "no-store" });
        const j = (await r.json()) as Doc & { error?: string };
        if (!alive) return;
        if (!r.ok) return setErr(j.error || `読み込めませんでした（${r.status}）`);
        const me = j.items.find((x) => x.id === it.id);
        if (!me) return setErr("この品目が見つかりません（取り込みで消えたかもしれません）。画面を最新にしてください。");
        setDoc(j);
        const list = me.procs.map((p) => ({ id: p.id, isNew: false, row: p, name: p.name ?? "", in_out: p.in_out || "社内", s: toInput(p.plan_start), e: toInput(p.due) }));
        setPs(list);
        // 入れる場所の初め：最後の出荷の前（出荷が無ければいちばん後ろ）
        const k = list.map((p) => isShip(p.name)).lastIndexOf(true);
        setNf((f) => ({ ...f, at: k >= 0 ? k : list.length }));
      } catch {
        if (alive) setErr("読み込めませんでした。通信を確かめてください。");
      }
    })();
    return () => {
      alive = false;
    };
  }, [it.case_id, it.id]);

  const upd = (k: number, v: Partial<P>) => setPs((cur) => cur.map((p, i) => (i === k ? { ...p, ...v } : p)));

  const add = () => {
    setErr("");
    if (!nf.name.trim()) return setErr("新しい工程の名前を入れてください。");
    if (nf.s && nf.e && nf.s > nf.e) return setErr("新しい工程の開始予定が納期より後になっています。");
    const at = Math.min(Math.max(nf.at, 0), ps.length);
    const p: P = { id: nid(), isNew: true, row: {}, name: nf.name.trim(), in_out: nf.in_out, s: nf.s, e: nf.e };
    setPs((cur) => [...cur.slice(0, at), p, ...cur.slice(at)]);
    // 続けて足すときは、いま足した工程の後ろへ
    setNf({ name: "", in_out: nf.in_out, s: "", e: "", at: at + 1 });
  };

  const save = async () => {
    if (!doc) return;
    const bad = ps.find((p) => p.s && p.e && p.s > p.e);
    if (bad) return setErr(`${bad.name}：開始予定が納期より後になっています。`);
    setBusy(true);
    setErr("");
    const a = pick(doc.case, EDIT_A);
    const items = doc.items.map((x) => ({
      id: x.id,
      isNew: false,
      f: pick(x, EDIT_I),
      procs:
        x.id === it.id
          ? ps.map((p) => ({
              id: p.id,
              isNew: p.isNew,
              f: { ...pick(p.row, EDIT_P), name: p.name, in_out: p.in_out, plan_start: back(p.s, p.row.plan_start), due: back(p.e, p.row.due) },
            }))
          : x.procs.map((p) => ({ id: p.id, isNew: false, f: pick(p, EDIT_P) })),
    }));
    try {
      const r = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "save", aid: doc.case.id, isNew: false, base: doc.base, a, items }),
      });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) {
        setErr((j.error || `保存できませんでした（${r.status}）`) + "（何も保存されていません）");
        setBusy(false);
        return;
      }
      const nNew = ps.filter((p) => p.isNew).length;
      onSaved(`${it.mgmt_no} の工程を保存しました${nNew ? `（新しい工程 ${nNew}つ）` : ""}。`);
    } catch {
      setErr("保存できませんでした。通信を確かめてください（何も保存されていません）。");
      setBusy(false);
    }
  };

  return (
    <div>
      {it.source !== "この画面" && (
        <p className="rounded border border-[#B08A00] bg-warn-bg p-2 text-base">
          ⚠ エムネットから取り込んだ案件です。ここで足した工程・入れた日程は、次のCSV取り込みでエムネットの中身に戻ります。ずっと残したいときは、エムネットの方も直してください。
        </p>
      )}
      {!doc && !err && <p className="mt-2 text-base text-ink-sub">読み込み中…</p>}
      {doc && (
        <>
          <h3 className="mt-3 text-base font-bold">今の工程（日程なしは黄色）</h3>
          <table className="mt-1 w-full border-collapse text-base">
            <thead>
              <tr className="border-b border-line text-left text-sm text-ink-sub">
                <th className="p-1">順</th>
                <th className="p-1">工程</th>
                <th className="p-1">社内/外注</th>
                <th className="p-1">開始予定</th>
                <th className="p-1">納期</th>
                <th className="p-1" />
              </tr>
            </thead>
            <tbody>
              {ps.map((p, k) => {
                const none = !p.s && !p.e;
                const st = p.row.done_at ? "済" : p.row.started_at ? "中" : "";
                return (
                  <tr key={p.id} className={`border-b border-line ${p.isNew ? "bg-[#EAF1FB]" : none ? "bg-warn-bg" : ""}`}>
                    <td className="p-1 text-sm">{k + 1}</td>
                    <td className="p-1">
                      {p.isNew ? <b>新 </b> : null}
                      {p.name}
                      {st && <span className="ml-1 text-sm text-ink-sub">（{st}）</span>}
                      {none && !p.isNew && <span className="ml-1 text-sm font-bold">日程なし</span>}
                    </td>
                    <td className="p-1 text-sm">{p.in_out}</td>
                    <td className="p-1">
                      <input type="date" aria-label={`${p.name}の開始予定`} value={p.s} onChange={(e) => upd(k, { s: e.target.value })} className={INPUT} />
                    </td>
                    <td className="p-1">
                      <input type="date" aria-label={`${p.name}の納期`} value={p.e} onChange={(e) => upd(k, { e: e.target.value })} className={INPUT} />
                    </td>
                    <td className="p-1">
                      {p.isNew && (
                        <button type="button" onClick={() => setPs((cur) => cur.filter((x) => x.id !== p.id))} aria-label={`${p.name}を外す`} className="min-h-11 rounded border border-line px-2 text-sm">
                          ✕
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h3 className="mt-4 text-base font-bold">新しい工程を足す</h3>
          <div className="mt-1 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-card p-2">
            <label className="flex flex-col gap-1 text-sm">
              工程の名前
              <input value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} placeholder="例：MC3・検査・メッキ" className={`${INPUT} w-40`} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              社内/外注
              <select value={nf.in_out} onChange={(e) => setNf({ ...nf, in_out: e.target.value })} className={INPUT}>
                <option>社内</option>
                <option>外注</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              開始予定
              <input type="date" value={nf.s} onChange={(e) => setNf({ ...nf, s: e.target.value })} className={INPUT} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              納期
              <input type="date" value={nf.e} onChange={(e) => setNf({ ...nf, e: e.target.value })} className={INPUT} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              入れる場所
              <select value={nf.at} onChange={(e) => setNf({ ...nf, at: Number(e.target.value) })} className={INPUT}>
                {ps.map((p, k) => (
                  <option key={p.id} value={k}>
                    {k + 1}．{p.name} の前
                  </option>
                ))}
                <option value={ps.length}>いちばん後ろ</option>
              </select>
            </label>
            <button type="button" onClick={add} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
              ＋ 並びに入れる
            </button>
          </div>
          <p className="mt-1 text-sm text-ink-sub">「並びに入れる」で上の表に入ります（まだ保存されていません）。最後に「保存する」を押してください。</p>
        </>
      )}
      {err && (
        <p role="alert" className="mt-2 rounded border border-danger p-2 text-base text-danger">
          {err}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={save} disabled={!doc || busy} className="min-h-11 rounded-lg bg-accent px-8 text-base font-bold text-white disabled:opacity-50">
          {busy ? "保存中…" : "保存する"}
        </button>
        <button type="button" onClick={onClose} disabled={busy} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
          やめる
        </button>
      </div>
    </div>
  );
}
