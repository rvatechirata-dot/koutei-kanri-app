"use client";

/**
 * ガント（4段目）。横棒＝工程の「開始予定〜納期」。色と字で まだ／中（作業中）／済（完了）／遅れ（納期すぎで終わっていない）。
 * 土日・休日は灰色、今日は青い縦線。棒を1回押すと選ぶ（管理者）、ダブルクリックで工程の大きい画面（開始・完了）。管理者はそこから開始予定・納期を直せる。
 * 上の帯の「前後の工程も連動する」（初めはオン）：小窓・引っぱる・まとめてずらす のどれで動かしても、動かした向きで決める。
 *   遅らせた → 同じ品目の後ろの工程だけ、早めた → 前の工程だけ を、納期を動かした日数だけずらす（まだ終わっていないもの。出荷も入る）。
 *   右の端で納期だけ延ばす・縮めるときも同じ。オフなら動かした棒だけ。
 *   「休日を数えない」（初めはオン）なら稼働日の数に直してずらす。2本以上選んでいても、同じ工程は1回だけ動かす。
 *   2つの印はそのパソコンに覚えておく。
 * 動かしたら、保存を待たずに行き先の位置で見せる（2026-11-11。保存に失敗したら元に戻して知らせる）。
 * 複数選ぶ（試作と同じ）：Ctrl か Shift を押しながら棒を押す／「複数選ぶ」を入れて押す と、選ぶ・外すになる。
 *   選んだ棒は上の帯の「−1日」「＋1日」「○日ずらす」で、全部同じだけ動かす（開始予定と納期の両方）。Esc か「選ぶのをやめる」で外す。
 *   動かす前に確かめる。
 * マウスで引っぱる（2026-11-11 川﨑部長の希望）：パソコンのマウスだけ、棒を左右に引っぱると1日単位で動く（右の端をつかむと納期だけ）。
 *   選んでいる棒の1本をつかむと、選んだ棒が全部一緒に動く。指（タッチ）とペンでは引っぱれない（指で誤って動かさないため。押すと日付の小窓）。
 *   引っぱった日数はカレンダーの日数（見えている升目どおり）。放すとすぐ保存し、「元に戻す」で戻せる。引っぱっている途中の Esc でやめる。
 * 元に戻す・やり直す（2026-11-11〜 画面を開いている間は何回でも）：保存した予定の変更を、新しい方から順に戻す・戻したものをもう一度する
 *   （ほかの人が間に変えていたら、サーバーが断り、その1回分は捨てる）。新しく動かすと、やり直すの方は消える。
 * 自由に選んだ品目（2026-12-01 川﨑部長「検索に引っかかった案件しか入らない」）：行の左の「＋入れる」で品目を足し、上の札の ✕ で外す。
 *   「選んだ品目だけ」と「全部」を切り替える。選んだ品目は期間・予定の有無・納品済みに関係なく出す。
 *   選んだ品目だけのとき、さがす欄に入れると下に候補（期間で絞らない・50件まで）が出る。選んだ品目はアドレスの ?items= に入れる。
 *   工程一覧でチェックした品目の「ガントで見る」からも、この形で開く。
 * 開始・完了（2026-12-14 川﨑部長「ガントの画面でも工程を開始・完了できるように」）：棒をダブルクリックすると（1回押すのは選ぶ・動かす。同日に変更）、工程一覧と同じ工程の大きい画面（ProcPanel）が開き、
 *   だれでも開始・作業・完了を押せる（過去の日時も同じ）。管理者は、その画面の「開始予定・納期を直す」から今までの日付の小窓へ。
 *   引っぱる・Ctrl/Shift で複数選ぶ・「複数選ぶ」は今までどおり管理者だけ。
 * 作業者のバー（2026-12-15 川﨑部長「ガントに作業者のバーも入れたい」「工程のバーの高さ半分・字も小さくて良い」）：
 *   品目の行の工程の棒の下に、半分の高さの棒で「だれが・いつ」を出す。中身は作業者の予定（worker_plans）で、1工程に何人でも・工程の期間の一部でも入れられる。
 *   作業者の予定がまだ無い社内の工程は、エムネットの担当（processes.assignee）を点線の棒で工程と同じ期間に出す（ダブルクリックで作業者の予定にできる）。
 *   作業者の予定はエムネットのCSV取り込みでは変わらない。工程の棒を棒ごと動かすと、その工程の作業者の棒も同じ日数ずれる（サーバーの plan.ts）。
 *   管理者：作業者の棒を引っぱる（右の端＝終わりだけ・左の端＝始めだけ）・ダブルクリックで作業者・工程・日付を直す／消す。
 *   上の帯の「作業者のバー」で出す・出さないを切り替える（そのパソコンに覚えておく）。
 * 人の重なり（2026-12-15 川﨑部長「人の重なりが見えにくい」→ 案A＋B＋C）：
 *   A 人の負荷の帯：日付の見出しの下に作業者1人1行。日ごとに「その人が持っている品目の数」（1＝薄い青・2以上＝赤＋数）。縦に動かしても残る。
 *     数えるのは終わっていない工程の作業者の棒（作業者の予定＋エムネットの担当の点線）。さがす欄に関係なく全部の品目（納品済み・隠した品目は除く）。
 *     同じ品目の工程が同じ日に続く（L-1 と L-2 を同じ人が同じ日）のは1件に数える。
 *   B 重なりの印：同じ人が同じ日に別の品目も持っている作業者の棒は、赤枠＋「重」。マウスを乗せると相手の品目・工程。
 *   C 1人を目立たせる：負荷の帯の名前・赤いマス・作業者の棒を押すと、その人（マスならその日）の棒だけ濃く、ほかは薄く。もう一度押すか Esc でやめる。
 *     （上に「仕事○件」の帯を出していたが、押すと画面の位置が下がってダブルクリックできないので、同日にやめた）
 *   人の並び（同日 川﨑部長「人の負荷のところも非表示・順番入替えできるように」）：上の帯の「👤 人の並び」で、負荷の帯の人を1人ずつ隠す・上下に並べ替える。
 *     そのパソコンに覚えておく（kotei-gantt-people）。並びを決めていない人は名前の順で後ろに。
 * （2026-11-11 夕方まであった「前の工程もずらす」「後ろの工程もずらす」の2つは、向きで決める上の1つにまとめた）
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Board, BoardItem, BoardProc, WorkerPlan } from "@/lib/kotei/board";
import { todayJst } from "@/lib/kotei/time";
import { matchSearch, parseSearch } from "@/lib/kotei/search";
import { isItemDone } from "@/lib/kotei/rules";
import ProcPanel, { type Send } from "@/components/board/ProcPanel";
import MemoBox, { MemoMarks } from "@/components/board/MemoBox";
import CaseQuickEdit from "@/components/board/CaseQuickEdit";
import ProcAddBox from "./ProcAddBox";
import Link from "next/link";
import type { Act } from "@/lib/kotei/acts";

type Me = { name: string; named: boolean; admin: boolean };
const DAY_W = 32; // 1日の幅（px）
const LEFT_W = 288; // 左の品目の欄の幅（px）
const BAR_H = 36; // 工程の棒の高さ（px）。段の高さは 40
const W_LANE = 20; // 作業者の棒の段の高さ（px）。棒は工程の半分の 18（2026-12-15 川﨑部長）
/** エムネットの担当で「だれでもない」書き方 */
const NO_WHO = ["", "-", "－", "ー"];
const SPANS: [number, string][] = [
  [14, "2週"],
  [31, "1か月"],
  [92, "3か月"],
];

const toUtc = (d: string) => {
  const [y, m, dd] = d.slice(0, 10).split("/").map(Number);
  return Date.UTC(y, m - 1, dd);
};
const fromUtc = (t: number) => new Date(t).toISOString().slice(0, 10).replace(/-/g, "/");
const addDays = (d: string, n: number) => fromUtc(toUtc(d) + n * 86400000);
const diffDays = (a: string, b: string) => Math.round((toUtc(b) - toUtc(a)) / 86400000);

type Change = { pid: string; s: string; e: string; base: { s: string; e: string } };
/** 元に戻す・やり直すの1回分（changes＝そのとき送る中身） */
type Step = { label: string; changes: Change[] };
const flip = (cs: Change[]): Change[] => cs.map((c) => ({ pid: c.pid, s: c.base.s, e: c.base.e, base: { s: c.s, e: c.e } }));
/** マウスで引っぱっている途中の様子（mode：move＝棒ごと／end＝納期だけ） */
type Drag = { pid: string; ids: string[]; mode: "move" | "end" | "start"; x0: number; k: number; moved: boolean; cx: number; cy: number; minK: number; maxK: number };

/** 予定の文字（YYYY/MM/DD か YYYY/MM/DD HH:MM）を、時刻はそのままで n 日ずらす（work なら土日・休日を数えない） */
function shiftDate(d: string, n: number, work: boolean, isOff: (d: string) => boolean): string {
  if (!d || !n) return d;
  const time = d.length > 10 ? d.slice(10) : "";
  let x = d.slice(0, 10);
  if (!work) return addDays(x, n) + time;
  const step = n > 0 ? 1 : -1;
  let left = Math.abs(n);
  while (left > 0) {
    x = addDays(x, step);
    if (!isOff(x)) left--;
  }
  return x + time;
}

/** a から b まで何日動いたか（work なら土日・休日を数えない稼働日の数） */
function daysBetween(a: string, b: string, work: boolean, isOff: (d: string) => boolean): number {
  if (!a || !b || a === b) return 0;
  if (!work) return diffDays(a, b);
  const step = b > a ? 1 : -1;
  let n = 0;
  let x = a;
  while (x !== b) {
    x = addDays(x, step);
    if (!isOff(x)) n += step;
  }
  return n;
}

/**
 * 品目の緑の線の範囲＝受注日〜最終納期（YYYY/MM/DD）。2026-12-14 川﨑部長。
 * 受注日が無ければ工程のいちばん早い日、最終納期が無ければ工程のいちばん遅い日で代わりにする。どちらも無ければ空。
 */
function itemSpan(it: BoardItem): [string, string] {
  const ds = it.procs.flatMap((p) => [p.plan_start, p.due].filter(Boolean).map((x) => x.slice(0, 10))).sort();
  let s = (it.order_date || "").slice(0, 10) || ds[0] || (it.final_due || "").slice(0, 10);
  let e = (it.final_due || "").slice(0, 10) || ds[ds.length - 1] || s;
  if (!/^\d{4}\/\d{2}\/\d{2}$/.test(s) || !/^\d{4}\/\d{2}\/\d{2}$/.test(e)) return ["", ""];
  if (s > e) [s, e] = [e, s];
  return [s, e];
}

/** ガントに出す作業者の棒1本（mnet＝作業者の予定が無いのでエムネットの担当を工程と同じ期間で出しているもの） */
export type WBar = { id: string; pid: string; pname: string; worker: string; s: string; e: string; mnet: boolean; done: boolean; wp?: WorkerPlan };

/** 品目の作業者の棒を作る。作業者の予定が無い社内の工程は、エムネットの担当を点線で出す */
function workerBars(it: BoardItem): WBar[] {
  const byP = new Map(it.procs.map((p) => [p.id, p]));
  const has = new Set(it.wplans.map((w) => w.process_id));
  const real: WBar[] = it.wplans.map((w) => {
    const p = byP.get(w.process_id);
    return { id: w.id, pid: w.process_id, pname: p?.name ?? "", worker: w.worker, s: w.plan_start, e: w.plan_end, mnet: false, done: !!p?.done_at, wp: w };
  });
  const mnet: WBar[] = it.procs
    .filter((p) => p.in_out !== "外注" && !has.has(p.id) && !NO_WHO.includes(p.assignee.trim()) && (p.plan_start || p.due))
    .map((p) => ({
      id: "mnet:" + p.id,
      pid: p.id,
      pname: p.name,
      worker: p.assignee.trim(),
      s: (p.plan_start || p.due).slice(0, 10),
      e: (p.due || p.plan_start).slice(0, 10),
      mnet: true,
      done: !!p.done_at,
    }));
  return [...real, ...mnet];
}

/** 作業者の棒を引っぱっている途中の様子 */
type WDrag = { id: string; mode: "move" | "end" | "start"; x0: number; k: number; moved: boolean; cx: number; cy: number; minK: number; maxK: number };

type Hit = { it: BoardItem; p: BoardProc };
/** 同じ品目で、この工程より後ろの、まだ終わっていない予定の入った工程（出荷も入る。試作の gLater と同じ） */
const laterProcs = (it: BoardItem, p: BoardProc) => {
  const i = it.procs.findIndex((x) => x.id === p.id);
  return it.procs.slice(i + 1).filter((x) => !x.done_at && (x.plan_start || x.due));
};
/** 同じ品目で、この工程より前の、まだ終わっていない予定の入った工程（2026-11-11 前の工程もずらす） */
const earlierProcs = (it: BoardItem, p: BoardProc) => {
  const i = it.procs.findIndex((x) => x.id === p.id);
  return it.procs.slice(0, Math.max(i, 0)).filter((x) => !x.done_at && (x.plan_start || x.due));
};

/** 上の帯の印：前後の工程も連動する（初めはオン）・休日を数えない（初めはオン） */
type Opt = { link: boolean; work: boolean; wbar: boolean; load: boolean };

/**
 * 動かした棒の新しい予定から、送る中身を作る。動かした棒はそのとおりに。
 * link なら、動かした向きで一緒に動く工程を決める（2026-11-11 川﨑部長の指示「A,B,C,D で C を後ろに動かすと D だけ、前に動かすと A,B だけ」）：
 *   遅らせた（＋）→ 同じ品目の後ろの工程だけ／早めた（−）→ 同じ品目の前の工程だけ を、
 *   「納期の動き（納期が無ければ開始予定の動き）」だけずらす（work なら稼働日の数に直してずらす）。
 * 同じ品目の棒を2本以上動かしたときは、遅らせるなら選んだうちいちばん後ろの棒より後ろ、早めるならいちばん前の棒より前だけ
 * （選んだ棒の間の工程は動かさない）。同じ工程は1回だけ動かす。
 * word は「と前1個」「と後ろ2個」のような、知らせに足す言葉。
 */
function planMany(
  list: (Hit & { ns: string; ne: string })[],
  { link, work }: Opt,
  isOff: (d: string) => boolean
): { changes: Change[]; front: number; later: number; word: string } {
  const map = new Map<string, Change>();
  const put = (q: BoardProc, s: string, e: string) => {
    if (!map.has(q.id)) map.set(q.id, { pid: q.id, s, e, base: { s: q.plan_start, e: q.due } });
  };
  list.forEach((x) => put(x.p, x.ns, x.ne));
  const fronts = new Set<string>();
  if (link) {
    // 品目ごとに、選んだ棒を工程の並び順にまとめる
    const groups = new Map<BoardItem, (Hit & { ns: string; ne: string; idx: number })[]>();
    list.forEach((x) => {
      const g = groups.get(x.it) ?? [];
      g.push({ ...x, idx: x.it.procs.findIndex((q) => q.id === x.p.id) });
      groups.set(x.it, g);
    });
    /** その棒が何日動いたか（納期の動き。納期が無ければ開始予定の動き） */
    const moved = (x: Hit & { ns: string; ne: string }) => {
      const o = (x.p.due || x.p.plan_start).slice(0, 10);
      const m = (x.p.due ? x.ne : x.ns).slice(0, 10);
      return o && m ? daysBetween(o, m, work, isOff) : 0;
    };
    const mv = (q: BoardProc, k: number) => put(q, shiftDate(q.plan_start, k, work, isOff), shiftDate(q.due, k, work, isOff));
    groups.forEach((g, it) => {
      g.sort((a, b) => a.idx - b.idx);
      const last = g[g.length - 1];
      const first = g[0];
      const kl = moved(last);
      const kf = moved(first);
      // 遅らせた → いちばん後ろの棒より後ろだけ
      if (kl > 0) laterProcs(it, last.p).forEach((q) => mv(q, kl));
      // 早めた → いちばん前の棒より前だけ
      if (kf < 0)
        earlierProcs(it, first.p).forEach((q) => {
          if (!map.has(q.id)) fronts.add(q.id);
          mv(q, kf);
        });
    });
  }
  const changes = [...map.values()].filter((c) => c.s !== c.base.s || c.e !== c.base.e);
  const others = changes.filter((c) => !list.some((x) => x.p.id === c.pid));
  const front = others.filter((c) => fronts.has(c.pid)).length;
  const later = others.length - front;
  const word = front || later ? `と${[front ? `前${front}個` : "", later ? `後ろ${later}個` : ""].filter(Boolean).join("・")}` : "";
  return { changes, front, later, word };
}

/** 上の帯の印を、そのパソコンに覚えておく */
const PREF_KEY = "kotei-gantt-pref";
const readPref = (): Opt => {
  try {
    const v = JSON.parse(localStorage.getItem(PREF_KEY) || "{}");
    // 前の版で「後ろの工程もずらす」を外していた人は、オフのまま始める
    return { link: typeof v.link === "boolean" ? v.link : v.cascade !== false, work: v.work !== false, wbar: v.wbar !== false, load: v.load !== false };
  } catch {
    return { link: true, work: true, wbar: true, load: true };
  }
};

/** 人の負荷の帯の並び・隠す人（そのパソコンに覚えておく） */
type People = { order: string[]; hidden: string[] };
const PEOPLE_KEY = "kotei-gantt-people";
const readPeople = (): People => {
  try {
    const v = JSON.parse(localStorage.getItem(PEOPLE_KEY) || "{}");
    return { order: Array.isArray(v.order) ? v.order.map(String) : [], hidden: Array.isArray(v.hidden) ? v.hidden.map(String) : [] };
  } catch {
    return { order: [], hidden: [] };
  }
};

/** 「3」「−2」「－２」などを整数にする（数でなければ 0） */
const toInt = (v: string) => {
  const n = Number(v.normalize("NFKC").replace(/[−－ー]/g, "-").trim());
  return Number.isInteger(n) ? n : 0;
};

/** 「選んだ品目だけ」のときに、さがした結果として下に並べる候補の上限 */
const CAND_MAX = 50;
/** アドレスの ?items=ID,ID から、選んだ品目のIDを読む（同じIDは1つに） */
const readPickUrl = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const v = new URLSearchParams(window.location.search).get("items") ?? "";
    return [...new Set(v.split(",").map((x) => x.trim()).filter(Boolean))];
  } catch {
    return [];
  }
};

/** アドレスの ?key= の値（無ければ空）。2026-12-14 さがす・期間・予定なし・選んだ棒もアドレスに入れる */
const readUrl = (key: string): string => {
  if (typeof window === "undefined") return "";
  try {
    return new URLSearchParams(window.location.search).get(key) ?? "";
  } catch {
    return "";
  }
};
const readList = (key: string): string[] => [...new Set(readUrl(key).split(",").map((x) => x.trim()).filter(Boolean))];

export default function GanttView() {
  const today = todayJst();
  const [board, setBoard] = useState<(Board & { me: Me }) | null>(null);
  const [hol, setHol] = useState<Set<string>>(new Set());
  const [span, setSpan] = useState(() => Number(readUrl("span")) || 31);
  const [start, setStart] = useState(() => addDays(today, -3));
  const [q, setQ] = useState(() => readUrl("q"));
  const [noPlan, setNoPlan] = useState(() => readUrl("noplan") === "1");
  /**
   * 自由に選んだ品目（2026-12-01 川﨑部長「検索に引っかかった案件しか入らない」）。品目のIDを選んだ順に持つ。
   * アドレスの ?items=ID,ID に入れる（ブックマーク・LINE WORKS で同じ組み合わせを開ける。工程一覧の「ガントで見る」もここへ来る）。
   * only＝「選んだ品目だけ」を見ているか。アドレスに品目が入っていれば、開いた直後から選んだ品目だけ。
   */
  const [pick, setPick] = useState<string[]>(readPickUrl);
  const [only, setOnly] = useState(() => readPickUrl().length > 0 && readUrl("only") !== "0");
  const pickSet = useMemo(() => new Set(pick), [pick]);
  const togglePick = (id: string) => {
    const n = pickSet.has(id) ? pick.filter((x) => x !== id) : [...pick, id];
    setPick(n);
    if (!n.length) setOnly(false);
  };
  /** 複数選んだ棒（工程ID）。アドレスの ?sel= から始める */
  const [selRaw, setSel] = useState<Set<string>>(() => new Set(readList("sel")));
  /**
   * 見ている形をアドレスに入れる（2026-12-14 川﨑部長「ブックマークにさがす条件・複数選択も残したい」）：
   *   q＝さがす・span＝期間の日数・noplan＝予定なしも出す・items＝選んだ品目（only=0 は「全部」を見ている）・sel＝選んだ棒。
   *   ブックマークすると同じ形で開く。始まりの日は入れない（開いた日から数える）。
   */
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      ["q", "span", "noplan", "items", "only", "sel"].forEach((k) => u.searchParams.delete(k));
      const rest = u.searchParams.toString();
      // 区切りの「,」を %2C にしない（アドレスを見て分かるように）
      const list = (k: string, v: string[]) => (v.length ? `${k}=${v.map(encodeURIComponent).join(",")}` : "");
      const parts = [
        rest,
        q.trim() ? `q=${encodeURIComponent(q.trim())}` : "",
        span !== 31 ? `span=${span}` : "",
        noPlan ? "noplan=1" : "",
        list("items", pick),
        pick.length && !only ? "only=0" : "",
        list("sel", [...selRaw]),
      ];
      const qs = parts.filter(Boolean).join("&");
      const url = u.pathname + (qs ? `?${qs}` : "") + u.hash;
      if (url !== window.location.pathname + window.location.search + window.location.hash) window.history.replaceState(window.history.state, "", url);
    } catch {
      // 書き換えられなくても選ぶのは動く
    }
  }, [pick, q, span, noPlan, only, selRaw]);
  const [edit, setEdit] = useState<{ it: BoardItem; p: BoardProc } | null>(null);
  /** 作業者の予定を入れる・直す小窓（bar が real なら直す、mnet か無ければ入れる） */
  const [wEdit, setWEdit] = useState<{ it: BoardItem; pid: string; bar?: WBar } | null>(null);
  const [wdrag, setWDrag] = useState<WDrag | null>(null);
  const wdragRef = useRef<WDrag | null>(null);
  /** 開いている工程の大きい画面（開始・完了）。保存のあと読み直した中身で出すので、IDで持つ */
  const [panel, setPanel] = useState<{ item: string; pid: string } | null>(null);
  /** 品目の欄を押して開いた品目（ノウハウ・備考・案件メモを下に出す。2026-12-14 川﨑部長） */
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  /** 案件メモを書く小窓で開いている品目のID */
  const [memoFor, setMemoFor] = useState<string | null>(null);
  /** 品目の欄をダブルクリックして、案件を直す小窓で開いている品目のID（管理者だけ。2026-12-14 川﨑部長） */
  const [caseFor, setCaseFor] = useState<string | null>(null);
  /** 「工程追加」の小窓で開いている品目のID（管理者だけ。2026-12-14 川﨑部長） */
  const [addFor, setAddFor] = useState<string | null>(null);
  /** 枠の見えている幅（開いた品目の中身を横いっぱいに出すため） */
  const [boxW, setBoxW] = useState(1200);
  /** 共有メールのときに端末で選んだ作業者（工程一覧と同じ覚え方） */
  const [wpick, setWpickState] = useState<string>(() => {
    try {
      return typeof window === "undefined" ? "" : localStorage.getItem("koutei:worker") || "";
    } catch {
      return "";
    }
  });
  const setWpick = (v: string) => {
    setWpickState(v);
    try {
      localStorage.setItem("koutei:worker", v);
    } catch {
      // 覚えられなくても動く
    }
  };
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  /** 「複数選ぶ」を入れているか（タブレット用。入れると棒を押すたびに選ぶ・外す） */
  const [selMode, setSelMode] = useState(false);
  const [shiftN, setShiftN] = useState("1");
  /** 前後の工程も連動する（初めはオン。遅らせる→後ろ・早める→前）／休日を数えない（稼働日でずらす） */
  // 最初の表示は「読み込み中…」だけなので、サーバーで作る画面と食い違わない
  const [opt, setOptRaw] = useState<Opt>(readPref);
  const { link, work, wbar, load: showLoad } = opt;
  /** 目立たせている人（day があればその日の棒だけ）。案C */
  const [focus, setFocus] = useState<{ worker: string; day?: string } | null>(null);
  /** 人の負荷の帯の並び・隠す人 */
  const [people, setPeopleRaw] = useState<People>(() => (typeof window === "undefined" ? { order: [], hidden: [] } : readPeople()));
  const setPeople = (v: People) => {
    setPeopleRaw(v);
    try {
      localStorage.setItem(PEOPLE_KEY, JSON.stringify(v));
    } catch {
      /* 覚えられなくても動く */
    }
  };
  /** 「人の並び」の小窓を開いているか */
  const [peopleOpen, setPeopleOpen] = useState(false);
  const setOpt = (v: Partial<Opt>) => {
    const n = { ...opt, ...v };
    setOptRaw(n);
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(n));
    } catch {
      /* 覚えられなくても動く */
    }
  };
  /**
   * 元に戻す・やり直す（画面を開いている間は何回でも。古い方から捨てて50回まで）。中身は「その変更を逆に送るもの」。
   * 新しく動かすと、やり直すの方は消える。
   */
  const [undos, setUndos] = useState<Step[]>([]);
  const [redos, setRedos] = useState<Step[]>([]);
  const undo = undos[undos.length - 1] ?? null;
  const redo = redos[redos.length - 1] ?? null;
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** 引っぱり終わった直後の「押した」を無視する印（引っぱりを押したと取り違えないため） */
  const dragged = useRef(false);
  /** 引っぱりの最新の様子（マウスの動きをすぐ追うため、画面の状態とは別に持つ） */
  const dragRef = useRef<Drag | null>(null);
  /**
   * ガントの枠（2026-11-28 川﨑部長「チルトで横、ホイールで縦に切り替えると1秒くらい止まる」）：
   * 横は枠・縦はページ全体と、スクロールする所が2つに分かれていると、ブラウザが直前の所にしばらく吸い付いて空振りする。
   * 縦も横もこの1つの枠で動かすようにし、枠の高さは画面の下の端までにする。日付の見出しと品目の欄は動かしても残す。
   */
  const boxRef = useRef<HTMLDivElement | null>(null);
  /** 前に棒を押したとき（ダブルクリックを自分で数える。prev＝押す前の選んだ棒） */
  const lastClick = useRef<{ pid: string; t: number; prev: Set<string> } | null>(null);
  /** 選んだ棒をまとめて動かす帯（画面の下に固定）。枠の高さから、この帯の高さだけ引く */
  const barRef = useRef<HTMLDivElement | null>(null);
  const [boxH, setBoxH] = useState(600);

  const load = useCallback(
    () =>
      Promise.all([fetch("/api/board", { cache: "no-store" }).then((r) => r.json()), fetch("/api/plan", { cache: "no-store" }).then((r) => r.json())])
        .then(([b, h]) => {
          setBoard(b as Board & { me: Me });
          setHol(new Set((h as { date: string }[]).map((x) => x.date)));
        })
        .catch(() => setMsg({ text: "読み込めませんでした。", bad: true })),
    []
  );
  useEffect(() => {
    load();
  }, [load]);
  // Esc で選んだ棒を外す（小窓が開いていれば小窓を閉じる）
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      if (wEdit) setWEdit(null);
      else if (edit) setEdit(null);
      else if (focus) setFocus(null);
      else setSel(new Set());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [edit, wEdit, focus]);

  /** 作業者の予定を送る（入れる・直す・消す）。うまくいけば読み直す */
  const sendW = useCallback(
    async (body: Record<string, unknown>, done: string): Promise<boolean> => {
      setBusy(true);
      try {
        const r = await fetch("/api/wplans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const j = (await r.json().catch(() => ({}))) as { error?: string };
        if (!r.ok) {
          setMsg({ text: (j.error || `保存できませんでした（${r.status}）`) + "（何も保存されていません）", bad: true });
          await load();
          return false;
        }
        setMsg({ text: done });
        await load();
        return true;
      } catch {
        setMsg({ text: "つながりませんでした。保存されたか分からないので、画面を読み直して確かめてください。", bad: true });
        return false;
      } finally {
        setBusy(false);
      }
    },
    [load]
  );

  /** 作業者の棒をマウスでつかむ（作業者の予定だけ。エムネットの担当の点線は動かさない） */
  const startWDrag = (b: WBar, ev: React.PointerEvent<HTMLElement>) => {
    if (!b.wp || ev.pointerType !== "mouse" || ev.button !== 0 || busy) return;
    ev.preventDefault();
    ev.stopPropagation();
    const edge = (ev.target as HTMLElement).dataset.edge;
    const mode: WDrag["mode"] = edge === "start" ? "start" : edge ? "end" : "move";
    const span = Math.max(0, diffDays(b.s, b.e));
    const first: WDrag = { id: b.id, mode, x0: ev.clientX, k: 0, moved: false, cx: ev.clientX, cy: ev.clientY, minK: mode === "end" ? -span : -Infinity, maxK: mode === "start" ? span : Infinity };
    wdragRef.current = first;
    setWDrag(first);
    const move = (e: PointerEvent) => {
      const d = wdragRef.current;
      if (!d) return;
      const dx = e.clientX - d.x0;
      const moved = d.moved || Math.abs(dx) > 4;
      const nd = { ...d, moved, k: moved ? Math.min(Math.max(Math.round(dx / DAY_W), d.minK), d.maxK) : 0, cx: e.clientX, cy: e.clientY };
      wdragRef.current = nd;
      setWDrag(nd);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key, true);
      wdragRef.current = null;
      setWDrag(null);
    };
    const up = (e: PointerEvent) => {
      move(e);
      const d = wdragRef.current;
      stop();
      if (!d || !d.moved || !d.k || !b.wp) return;
      dragged.current = true;
      setTimeout(() => (dragged.current = false), 0);
      const ns = d.mode === "end" ? b.s : addDays(b.s, d.k);
      const ne = d.mode === "start" ? b.e : addDays(b.e, d.k);
      // 保存を待たずに行き先で見せる
      setBoard((cur) =>
        cur ? { ...cur, items: cur.items.map((it) => (it.wplans.some((w) => w.id === b.id) ? { ...it, wplans: it.wplans.map((w) => (w.id === b.id ? { ...w, plan_start: ns, plan_end: ne } : w)) } : it)) } : cur
      );
      void sendW(
        { op: "save", id: b.id, worker: b.worker, s: ns, e: ne, base: { worker: b.wp.worker, s: b.wp.plan_start, e: b.wp.plan_end } },
        `作業者の予定を直しました：${b.worker} ${b.pname} ${ns}〜${ne}`
      );
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      stop();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", key, true);
  };

  /**
   * 予定の変更を送る。うまくいけば、逆に送る中身を「元に戻す」（戻したときは「やり直す」）に積む。
   * 送る前に、画面のデータを行き先の日付に書き換えて見せておく（保存を待つ間に棒が元の位置へ戻って見えないように）。
   * 保存に失敗したら、画面を元の予定に戻して知らせる。
   */
  const sendPlan = useCallback(
    async (changes: Change[], label: string, kind: "new" | "undo" | "redo" = "new"): Promise<boolean> => {
      if (!changes.length) return false;
      setBusy(true);
      const before = board; // 保存に失敗したとき元に戻すため
      if (before) {
        const m = new Map(changes.map((c) => [c.pid, c]));
        setBoard({
          ...before,
          items: before.items.map((it) =>
            it.procs.some((p) => m.has(p.id)) ? { ...it, procs: it.procs.map((p) => (m.has(p.id) ? { ...p, plan_start: m.get(p.id)!.s, due: m.get(p.id)!.e } : p)) } : it
          ),
        });
      }
      const putBack = () => {
        if (before) setBoard(before);
      };
      try {
        const r = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ changes }) });
        const j = (await r.json().catch(() => ({}))) as { error?: string; changed?: number };
        if (!r.ok) {
          putBack();
          // 戻す・やり直すが断られたら、その1回分は捨てる（間にほかの人が変えたので、もう同じには戻せない）
          if (kind === "undo") setUndos((u) => u.slice(0, -1));
          if (kind === "redo") setRedos((r) => r.slice(0, -1));
          setMsg({ text: (j.error || `保存できませんでした（${r.status}）`) + "（何も保存されていません。元の予定に戻しました）", bad: true });
          await load();
          return false;
        }
        const step = { label, changes: flip(changes) };
        if (kind === "new") {
          setUndos((u) => [...u.slice(-49), step]);
          setRedos([]);
        } else if (kind === "undo") {
          setUndos((u) => u.slice(0, -1));
          setRedos((r) => [...r, step]);
        } else {
          setRedos((r) => r.slice(0, -1));
          setUndos((u) => [...u, step]);
        }
        setMsg({ text: `${kind === "undo" ? `元に戻しました：${label}` : kind === "redo" ? `やり直しました：${label}` : label}（${j.changed ?? 0}件）` });
        await load();
        return true;
      } catch {
        putBack();
        setMsg({ text: "つながりませんでした。何も保存されていません。元の予定に戻しました。", bad: true });
        return false;
      } finally {
        setBusy(false);
      }
    },
    [load, board]
  );

  const days = useMemo(() => Array.from({ length: span }, (_, i) => addDays(start, i)), [start, span]);
  const isOff = useCallback((d: string) => {
    const w = new Date(toUtc(d)).getUTCDay();
    return w === 0 || w === 6 || hol.has(d);
  }, [hol]);

  /** 工程ID → 品目と工程（選んだ棒を探す） */
  const byPid = useMemo(() => {
    const m = new Map<string, { it: BoardItem; p: BoardProc }>();
    board?.items.forEach((it) => it.procs.forEach((p) => m.set(p.id, { it, p })));
    return m;
  }, [board]);
  /** 作業者の候補：基本の一覧の作業者＋エムネットの担当（社内）＋作業者の予定に出てくる名前 */
  const whoList = useMemo(() => {
    const seen = new Set<string>(board?.lists.workers ?? []);
    board?.items.forEach((it) => {
      it.procs.forEach((p) => p.in_out !== "外注" && !NO_WHO.includes(p.assignee.trim()) && seen.add(p.assignee.trim()));
      it.wplans.forEach((w) => w.worker && seen.add(w.worker));
    });
    return [...seen].sort((a, b) => a.localeCompare(b, "ja"));
  }, [board]);
  /** 数える作業者の棒：全部の品目（納品済み・隠したものは除く）の、終わっていない工程の作業者の棒 */
  const liveW = useMemo(() => {
    const out: { b: WBar; it: BoardItem }[] = [];
    board?.items
      .filter((it) => it.hidden !== "1" && it.case_hidden !== "1" && !isItemDone(it.kubun, it.procs))
      .forEach((it) => workerBars(it).forEach((b) => !b.done && /^\d{4}\/\d{2}\/\d{2}$/.test(b.s) && /^\d{4}\/\d{2}\/\d{2}$/.test(b.e) && out.push({ b, it })));
    return out;
  }, [board]);
  /** 重なりの相手（案B）：作業者の棒ID → 同じ人・同じ日にかかる別の品目の棒（「管理番号 工程」） */
  const conflicts = useMemo(() => {
    const m = new Map<string, string[]>();
    const byW = new Map<string, { b: WBar; it: BoardItem }[]>();
    liveW.forEach((x) => byW.set(x.b.worker, [...(byW.get(x.b.worker) ?? []), x]));
    byW.forEach((xs) => {
      xs.sort((a, b) => a.b.s.localeCompare(b.b.s));
      xs.forEach((x, i) => {
        for (let j = i + 1; j < xs.length && xs[j].b.s <= x.b.e; j++) {
          const y = xs[j];
          if (y.it.id === x.it.id) continue;
          m.set(x.b.id, [...(m.get(x.b.id) ?? []), `${y.it.mgmt_no} ${y.b.pname}`]);
          m.set(y.b.id, [...(m.get(y.b.id) ?? []), `${x.it.mgmt_no} ${x.b.pname}`]);
        }
      });
    });
    return m;
  }, [liveW]);
  /** 人の負荷（案A）：作業者 → 見えている日ごとの { 品目ID → その日の棒 } */
  const loadRows = useMemo(() => {
    const first = days[0];
    const last = days[days.length - 1];
    const m = new Map<string, Map<string, Map<string, { b: WBar; it: BoardItem }[]>>>();
    liveW.forEach((x) => {
      if (x.b.e < first || x.b.s > last) return;
      const wm = m.get(x.b.worker) ?? new Map();
      m.set(x.b.worker, wm);
      days.forEach((d) => {
        if (d < x.b.s || d > x.b.e) return;
        const dm = wm.get(d) ?? new Map();
        wm.set(d, dm);
        dm.set(x.it.id, [...(dm.get(x.it.id) ?? []), x]);
      });
    });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "ja"));
  }, [liveW, days]);
  /** 小窓に出す人（全部の品目に出てくる作業者）を、決めた並びで */
  const peopleAll = useMemo(() => {
    const names = [...new Set(liveW.map((x) => x.b.worker))];
    const idx = (n: string) => {
      const i = people.order.indexOf(n);
      return i < 0 ? Infinity : i;
    };
    return names.sort((a, b) => idx(a) - idx(b) || a.localeCompare(b, "ja"));
  }, [liveW, people.order]);
  /** 帯に出す行（隠した人を除き、決めた並びで） */
  const loadShown = useMemo(() => {
    const pos = new Map(peopleAll.map((n, i) => [n, i]));
    return loadRows.filter(([w]) => !people.hidden.includes(w)).sort((a, b) => (pos.get(a[0]) ?? 0) - (pos.get(b[0]) ?? 0));
  }, [loadRows, peopleAll, people.hidden]);
  /** 小窓で i 番目の人を d だけ上下に動かす（今の並びをそのまま覚える） */
  const movePerson = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= peopleAll.length) return;
    const n = [...peopleAll];
    [n[i], n[j]] = [n[j], n[i]];
    setPeople({ ...people, order: n });
  };

  // 読み直して消えた工程・終わった工程は、選んだものに数えない
  const sel = useMemo(() => new Set([...selRaw].filter((id) => byPid.get(id) && !byPid.get(id)!.p.done_at)), [selRaw, byPid]);

  const toggle = (pid: string) =>
    setSel((cur) => {
      const n = new Set(cur);
      if (n.has(pid)) n.delete(pid);
      else n.add(pid);
      return n;
    });

  /** 選んだ棒を全部 n 日ずらす（開始予定と納期の両方） */
  const shiftSelected = async (n: number) => {
    if (!n || !sel.size) return;
    const list = [...sel].map((id) => byPid.get(id)).filter((x): x is Hit => !!x);
    const { changes, word } = planMany(
      list.map((x) => ({ ...x, ns: shiftDate(x.p.plan_start, n, work, isOff), ne: shiftDate(x.p.due, n, work, isOff) })),
      opt,
      isOff
    );
    const head = list
      .slice(0, 5)
      .map(({ it, p }) => `・${it.mgmt_no} ${p.name}`)
      .join("\n");
    const days = `${n > 0 ? "+" : ""}${n}日${work ? "（稼働日）" : ""}`;
    const tail = word ? `\n${word.slice(1)}の工程も同じだけずらします。` : "";
    if (!confirm(`選んだ ${list.length}本 の開始予定と納期を ${days} ずらします。\n${head}${list.length > 5 ? `\nほか ${list.length - 5}本` : ""}${tail}\nよろしいですか？`)) return;
    const one = list.length === 1 ? `${list[0].it.mgmt_no} ${list[0].p.name}` : `${list.length}本まとめて`;
    await sendPlan(changes, `予定の変更 ${one}${word}（${days}）`);
  };

  /** 放したら保存する（カレンダーの日数で動かす） */
  const dropDrag = useCallback(
    async (d: Drag) => {
      // 動いた日数が0（ダブルクリックの手ぶれなど）は、押したのと同じに扱う（クリックを止めない）。2026-12-15
      if (!d.moved || !d.k) return;
      dragged.current = true;
      setTimeout(() => (dragged.current = false), 0);
      const list = d.ids.map((id) => byPid.get(id)).filter((x): x is Hit => !!x);
      // 引っぱった棒はカレンダーの日数で動かす。一緒に動く前後の工程は、納期の動きを（休日を数えないなら稼働日に直して）ずらす
      const { changes, word } = planMany(
        list.map((x) => ({ ...x, ns: d.mode === "end" ? x.p.plan_start : shiftDate(x.p.plan_start, d.k, false, isOff), ne: d.mode === "start" ? x.p.due : shiftDate(x.p.due, d.k, false, isOff) })),
        opt,
        isOff
      );
      const one = list.length === 1 ? `${list[0].it.mgmt_no} ${list[0].p.name}` : `${list.length}本まとめて`;
      await sendPlan(changes, `予定の変更 ${one}${word}（引っぱって${d.mode === "end" ? "納期を" : d.mode === "start" ? "開始予定を" : ""}${d.k > 0 ? "+" : ""}${d.k}日）`);
    },
    [byPid, isOff, sendPlan, opt]
  );

  /** マウスで棒をつかむ（指・ペンでは何もしない＝押して小窓のまま） */
  const startDrag = (p: BoardProc, ev: React.PointerEvent<HTMLElement>) => {
    if (ev.pointerType !== "mouse" || ev.button !== 0 || busy) return;
    ev.preventDefault();
    // 右の端＝納期だけ、左の端＝開始予定だけ（2026-12-15 川﨑部長）、それ以外＝棒ごと
    const edge = (ev.target as HTMLElement).dataset.edge;
    const mode: Drag["mode"] = edge === "start" ? "start" : edge ? "end" : "move";
    const ids = sel.has(p.id) ? [...sel] : [p.id];
    // 納期だけ動かすとき開始予定より前にはしない／開始予定だけ動かすとき納期より後にはしない（いちばん短い棒に合わせる）
    const span =
      mode === "move"
        ? Infinity
        : Math.min(
            ...ids.map((id) => {
              const x = byPid.get(id)?.p;
              return x && x.plan_start && x.due ? Math.max(0, diffDays(x.plan_start.slice(0, 10), x.due.slice(0, 10))) : 0;
            })
          );
    const minK = mode === "end" ? -span : -Infinity;
    const maxK = mode === "start" ? span : Infinity;
    const first: Drag = { pid: p.id, ids, mode, x0: ev.clientX, k: 0, moved: false, cx: ev.clientX, cy: ev.clientY, minK, maxK };
    dragRef.current = first;
    setDrag(first);
    // つかんだその場で、画面のどこでマウスを動かしても追う（すばやく動かしても取りこぼさない）
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = e.clientX - d.x0;
      const moved = d.moved || Math.abs(dx) > 4;
      const nd = { ...d, moved, k: moved ? Math.min(Math.max(Math.round(dx / DAY_W), d.minK), d.maxK) : 0, cx: e.clientX, cy: e.clientY };
      dragRef.current = nd;
      setDrag(nd);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key, true);
      dragRef.current = null;
      setDrag(null);
    };
    const up = (e: PointerEvent) => {
      move(e);
      const d = dragRef.current;
      stop();
      if (d) void dropDrag(d);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      if (dragRef.current?.moved) {
        dragged.current = true;
        setTimeout(() => (dragged.current = false), 0);
      }
      stop();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", key, true);
  };

  const doUndo = async () => {
    if (!undo) return;
    if (!confirm(`直前の変更（${undo.label}）を元に戻します。よろしいですか？`)) return;
    await sendPlan(undo.changes, undo.label, "undo");
  };
  const doRedo = async () => {
    if (!redo) return;
    if (!confirm(`元に戻した変更（${redo.label}）を、もう一度します。よろしいですか？`)) return;
    await sendPlan(redo.changes, redo.label, "redo");
  };

  /**
   * 出す行。cand＝「選んだ品目だけ」のときに、さがした結果として下に並べる候補（＋で入れる）。
   * さがす欄はスペースで区切ると重ねて絞る（工程一覧と同じ。2026-12-01）。
   * 「選んだ品目だけ」のときは、選んだ品目を期間・予定の有無・納品済みに関係なく必ず出す（入れたのに出ない、で迷わないように）。
   * 候補も期間で絞らない（予定がまだ先・後の品目も入れられるように）。
   */
  const rows = useMemo((): { it: BoardItem; cand: boolean }[] => {
    if (!board) return [];
    // スペースで区切ると重ねて絞る、「;」で区切るとどれかに当たるもの（src/lib/kotei/search.ts）
    const groups = parseSearch(q);
    const end = days[days.length - 1];
    // 並び順は工程一覧と同じ：最終納期の近い順（納期なしは下）→ 同じ日は管理番号の順（2026-12-15 川﨑部長）
    const byDue = (a: BoardItem, b: BoardItem) => {
      const da = a.final_due || "9999";
      const dbb = b.final_due || "9999";
      return da < dbb ? -1 : da > dbb ? 1 : a.mgmt_no.localeCompare(b.mgmt_no, "ja");
    };
    const live = board.items
      .filter((it) => it.hidden !== "1" && it.case_hidden !== "1" && !isItemDone(it.kubun, it.procs))
      .filter((it) => matchSearch(groups, [it.mgmt_no, it.drawing_no, it.name, it.customer].join(" ")));
    if (only) {
      const byId = new Map(board.items.map((it) => [it.id, it]));
      const picked = pick.map((id) => byId.get(id)).filter((it): it is BoardItem => !!it).sort(byDue);
      const cands = groups.length ? live.filter((it) => !pickSet.has(it.id)).sort(byDue).slice(0, CAND_MAX) : [];
      return [...picked.map((it) => ({ it, cand: false })), ...cands.map((it) => ({ it, cand: true }))];
    }
    return live
      .filter((it) => {
        // 受注日〜最終納期が期間にかかる品目は、工程に日程が無くても出す（緑の線だけ。2026-12-14 川﨑部長）
        const [ls, le] = itemSpan(it);
        if (ls && le && ls <= end && le >= start) return true;
        const ds = it.procs.flatMap((p) => [p.plan_start, p.due].filter(Boolean).map((x) => x.slice(0, 10)));
        if (!ds.length) return noPlan;
        return ds.some((d) => d >= start && d <= end) || (Math.min(...ds.map(toUtc)) < toUtc(start) && Math.max(...ds.map(toUtc)) > toUtc(end));
      })
      .sort(byDue)
      .map((it) => ({ it, cand: false }));
  }, [board, q, noPlan, days, start, only, pick, pickSet]);
  const candN = rows.filter((r) => r.cand).length;
  /** 選んだ品目（見つかったもの）。見つからないもの＝ごみ箱に入れた・消えた品目 */
  const pickedItems = useMemo(() => {
    if (!board) return [];
    const byId = new Map(board.items.map((it) => [it.id, it]));
    return pick.map((id) => byId.get(id)).filter((it): it is BoardItem => !!it);
  }, [board, pick]);
  const lost = board ? pick.length - pickedItems.length : 0;
  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMsg({ text: "このガントのアドレスをコピーしました。ブックマークや LINE WORKS に貼ると、同じ さがす・期間・品目の組み合わせ・選んだ棒で開けます。" });
    } catch {
      setMsg({ text: "コピーできませんでした。ブラウザの上のアドレスを選んでコピーしてください。", bad: true });
    }
  };

  // 枠の高さ＝画面の高さ − 枠より上の分（ページのいちばん上にいるとき、枠がちょうど画面の下の端まで）。まとめて動かす帯が出ているときはその分あける
  useEffect(() => {
    const fit = () => {
      const el = boxRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      // 枠より下にあるもの（版の表示・下のあきなど）の高さも引いて、ページ全体は縦に動かないようにする
      // （2026-12-01）ページ全体の高さは body が画面の高さ以上に広がるため使わず、ページに並んでいる物（固定の物はのぞく）の一番下で測る
      const boxBottom = el.getBoundingClientRect().bottom;
      const last = Math.max(
        boxBottom,
        ...[...document.body.children]
          .filter((c) => !["fixed", "absolute"].includes(getComputedStyle(c).position))
          .map((c) => c.getBoundingClientRect().bottom)
      );
      const below = Math.max(0, last - boxBottom);
      // 2026-12-14 川﨑部長「Shift で複数選ぶと下に空白が出て邪魔」：前は下の余白（pb-48）と決め打ちの200を両方引いて、
      // 帯の高さの倍ほど空いていた。今は下に固定で出る帯の実際の高さ（＋すき間）だけを引く
      // （同日・2回目「まだ2列分ある。1列分に」）版の表示などの下の物と帯を足さず、大きい方だけあける（帯は下の物の上に重ねる）
      const bar = barRef.current ? barRef.current.getBoundingClientRect().height + 8 : 0;
      setBoxH(Math.max(320, window.innerHeight - top - Math.max(below, bar)));
      setBoxW(el.clientWidth);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [board, msg, selMode, undos.length, redos.length, sel.size]);

  if (!board) return <p className="py-8 text-base text-ink-sub">{msg?.text || "読み込み中…"}</p>;
  const admin = board.me.admin;
  const worker = board.me.named ? board.me.name : wpick;
  const addIt = addFor ? board.items.find((x) => x.id === addFor) ?? null : null;
  const caseIt = caseFor ? board.items.find((x) => x.id === caseFor) ?? null : null;
  const memoIt = memoFor ? board.items.find((x) => x.id === memoFor) ?? null : null;
  const send: Send = async (acts: Act[], doneMsg: string) => {
    if (!worker) {
      setMsg({ text: "工程の画面の上で作業者を選んでから押してください。", bad: true });
      return false;
    }
    try {
      const r = await fetch("/api/acts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acts, worker: board.me.named ? undefined : wpick, opId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }),
      });
      const j = (await r.json()) as { error?: string; skipped?: string[] };
      if (!r.ok) {
        setMsg({ text: (j.error || `保存できませんでした（${r.status}）`) + "（何も保存されていません）", bad: true });
        await load();
        return false;
      }
      setMsg({ text: [doneMsg, ...(j.skipped ?? [])].join("\n") });
      await load();
      return true;
    } catch {
      setMsg({ text: "通信できませんでした。保存されたか分からないので、画面を読み直して確かめてください。", bad: true });
      return false;
    }
  };
  const panelIt = panel ? board.items.find((x) => x.id === panel.item) : undefined;
  const panelP = panelIt?.procs.find((x) => x.id === panel?.pid);
  const SUB = "min-h-11 rounded-lg border border-accent bg-white px-3 text-base font-bold text-accent";
  const width = LEFT_W + span * DAY_W;

  return (
    // 2026-12-01 川﨑部長「ガントの縦の窓が狭い」：上の帯を1段に詰め（見出しも帯の中・さがす欄の説明は欄の中・使い方は畳む）、
    // 横は画面の幅いっぱいまで広げる（ほかの画面の最大幅 96rem を超えてよい。左右に 1.5rem あける）
    <div className="mx-[calc(50%-50vw+1.5rem)]">
      {msg && (
        <p role="status" className={`mb-2 whitespace-pre-wrap rounded border bg-white p-2 text-base ${msg.bad ? "border-danger text-danger" : "border-ok"}`}>
          {msg.text}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-card px-2 py-1">
        <h1 className="mr-1 text-xl font-bold">ガント</h1>
        <div className="flex gap-2">
          {SPANS.map(([n, label]) => (
            <button
              key={n}
              type="button"
              onClick={() => setSpan(n)}
              aria-pressed={span === n}
              className={`min-h-11 rounded-lg border px-3 text-base ${span === n ? "border-accent bg-accent font-bold text-white" : "border-accent bg-white text-accent"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setStart(addDays(start, -7))} className={SUB}>
            ← 1週
          </button>
          <button type="button" onClick={() => setStart(addDays(today, -3))} className={SUB}>
            今日
          </button>
          <button type="button" onClick={() => setStart(addDays(start, 7))} className={SUB}>
            1週 →
          </button>
        </div>
        <label className="flex items-center gap-2 text-base">
          さがす
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="管理番号・図面・品名・顧客（;で複数）"
            title="管理番号・図面番号・品名・顧客。スペースで区切ると重ねて絞る。「;」で区切るとどれかに当たるものを全部（例 263-16579-03;263-44755）"
            className="min-h-11 w-64 max-w-full rounded border border-ink-sub bg-white px-2 text-base"
          />
        </label>
        {!only && (
          <label className="flex min-h-11 items-center gap-2 text-base" title="開始予定も納期も入っていない品目も出します">
            <input type="checkbox" checked={noPlan} onChange={(e) => setNoPlan(e.target.checked)} className="h-5 w-5" />
            予定なしも出す
          </label>
        )}
        <label className="flex min-h-11 items-center gap-2 text-base" title="工程の棒の下に、だれが・いつ作業するかを細い棒で出します">
          <input type="checkbox" checked={wbar} onChange={(e) => setOpt({ wbar: e.target.checked })} className="h-5 w-5" />
          作業者のバー
        </label>
        <label className="flex min-h-11 items-center gap-2 text-base" title="日付の下に、作業者ごとに日ごとの仕事の数（2件以上は赤）を出します">
          <input type="checkbox" checked={showLoad} onChange={(e) => setOpt({ load: e.target.checked })} className="h-5 w-5" />
          人の負荷
        </label>
        {showLoad && wbar && (
          <button type="button" onClick={() => setPeopleOpen(!peopleOpen)} aria-expanded={peopleOpen} className={SUB} title="人の負荷の帯の人を隠す・並べ替える">
            👤 人の並び{people.hidden.length ? `（隠す${people.hidden.length}人）` : ""}
          </button>
        )}
        {/* 管理者の道具・件数・使い方（畳んである）も同じ段に（画面が狭ければ折り返す） */}
      {admin && (
        <>
          <button
            type="button"
            onClick={() => setSelMode(!selMode)}
            aria-pressed={selMode}
            className={`min-h-11 rounded-lg border px-3 text-base font-bold ${selMode ? "border-accent bg-accent text-white" : "border-accent bg-white text-accent"}`}
          >
            {selMode ? "☑ 複数選ぶ：オン" : "☐ 複数選ぶ"}
          </button>
          <button type="button" disabled={!undo || busy} onClick={doUndo} title={undo ? undo.label : ""} className={`${SUB} disabled:opacity-50`}>
            ↶ 元に戻す{undos.length > 1 ? `（${undos.length}）` : ""}
          </button>
          <button type="button" disabled={!redo || busy} onClick={doRedo} title={redo ? redo.label : ""} className={`${SUB} disabled:opacity-50`}>
            ↷ やり直す{redos.length > 1 ? `（${redos.length}）` : ""}
          </button>
          <label className="flex min-h-11 items-center gap-2 text-base" title="遅らせると後ろの工程だけ、早めると前の工程だけが同じだけずれます">
            <input type="checkbox" checked={link} onChange={(e) => setOpt({ link: e.target.checked })} className="h-5 w-5" />
            前後の工程も連動
          </label>
          <label className="flex min-h-11 items-center gap-2 text-base" title="土日・休日を数えず、稼働日でずらします">
            <input type="checkbox" checked={work} onChange={(e) => setOpt({ work: e.target.checked })} className="h-5 w-5" />
            休日を数えない
          </label>
          {(undo || redo) && (
            <span className="text-sm text-ink-sub">
              {undo ? `次に戻すのは：${undo.label}` : ""}
              {undo && redo ? "／" : ""}
              {redo ? `次にやり直すのは：${redo.label}` : ""}
            </span>
          )}
          {selMode && <span className="text-base">押した棒を選ぶ・外す（日付の小窓は開きません）</span>}
        </>
      )}
        <span className="ml-auto text-base">
          {only ? `選んだ品目 ${rows.length - candN}件${q.trim() ? `・候補 ${candN}件${candN >= CAND_MAX ? `（先頭${CAND_MAX}件）` : ""}` : ""}` : `${rows.length}件`}
        </span>
        <details className="relative">
          <summary className="flex min-h-11 cursor-pointer items-center rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">使い方</summary>
          <div className="absolute right-0 z-40 mt-1 w-[32rem] max-w-[90vw] rounded-lg border border-line bg-white p-4 text-base shadow-lg">
            <p>棒＝開始予定〜納期。灰色の列は土日・休日。今日は青い縦線。</p>
            <p className="mt-2">棒をダブルクリックすると、工程一覧と同じ工程の画面が開き、開始・作業・完了を押せます（過去の日時でも入れられます）。</p>
            {admin ? (
              <p className="mt-2">
                棒を1回押すと、その棒を選びます（下の帯の −1日・＋1日 で動かせます）。日付を入れて直すときは、ダブルクリックで開く画面の「📅 開始予定・納期を直す」を押します。パソコンのマウスなら棒を左右に引っぱっても動きます（右の端をつかむと納期だけ）。何本かまとめて動かすときは、Ctrl（か Shift）を押しながら押すか、「複数選ぶ」を入れて押します（前へは −3 のように入れます）。
                「前後の工程も連動」：遅らせると後ろの工程、早めると前の工程が同じだけずれます。
              </p>
            ) : (
              <p className="mt-2">予定を直せるのは管理者だけです。</p>
            )}
            <p className="mt-2">
              作業者のバー：工程の棒の下の細い棒が「だれが・いつ」です。点線はエムネットの担当（日程は工程と同じ）。
              {admin
                ? "ダブルクリックで作業者・日付を直す（点線は作業者の予定にする）、引っぱると動く（端をつかむと始めだけ・終わりだけ）。工程の画面の「👤 作業者を入れる」で足せます。工程の棒を棒ごと動かすと、その工程の作業者の棒も一緒に動きます。エムネットの取り込みでは変わりません。"
                : "入れる・直すのは管理者だけです。"}
            </p>
            <p className="mt-2">
              人の負荷：日付の下の行は、作業者ごとの日ごとの仕事の数です（全部の品目・終わっていない工程。同じ品目は1件）。2件以上は赤。名前や赤いマス、作業者の棒を押すと、その人の棒だけ目立ちます。赤枠に「重」の作業者の棒は、同じ日に別の品目も持っています（マウスを乗せると相手が出ます）。
            </p>
            <p className="mt-2">
              見たい品目だけを並べるときは、行の左の「選択」を押し、上の「選んだ品目だけ」を押します。選んだ品目は、期間や納品済みに関係なく出ます。「選んだ品目だけ」のときに さがす欄に入れると、下に候補が出ます（選択 で足す）。工程一覧でチェックして「ガントで見る」でも開けます。
            </p>
          </div>
        </details>
      </div>
      {/* 目立たせている人の「仕事○件」の帯は出さない（2026-12-15 川﨑部長「人を押すと位置が変わってダブルクリックできない」）。やめるのは もう一度押す か Esc */}
      {/* 自由に選んだ品目（2026-12-01）。行の「＋入れる」で足し、札の ✕ で外す */}
      {pick.length > 0 && (
        <div className="mt-1 rounded-lg border-2 border-accent bg-white px-2 py-1" role="region" aria-label="選んだ品目">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnly(true)}
              aria-pressed={only}
              className={`min-h-11 rounded-lg border px-4 text-base ${only ? "border-accent bg-accent font-bold text-white" : "border-accent bg-white text-accent"}`}
            >
              選んだ品目だけ（{pickedItems.length}）
            </button>
            <button
              type="button"
              onClick={() => setOnly(false)}
              aria-pressed={!only}
              className={`min-h-11 rounded-lg border px-4 text-base ${!only ? "border-accent bg-accent font-bold text-white" : "border-accent bg-white text-accent"}`}
            >
              全部
            </button>
            <button type="button" onClick={copyUrl} className={SUB}>
              この組み合わせのアドレスをコピー
            </button>
            <button
              type="button"
              onClick={() => {
                if (!confirm(`選んだ品目${pick.length}件を全部外します。よろしいですか？（予定は変わりません）`)) return;
                setPick([]);
                setOnly(false);
              }}
              className={SUB}
            >
              選んだのを全部外す
            </button>
          <ul className="contents">
            {pickedItems.map((it) => (
              <li key={it.id} className="flex items-center gap-1 rounded-full border border-accent bg-[#EAF1FB] pr-1 pl-3 text-base">
                <span className="font-bold">{it.mgmt_no}</span>
                <span className="text-sm text-ink-sub">{it.drawing_no}</span>
                <button
                  type="button"
                  onClick={() => togglePick(it.id)}
                  aria-label={`${it.mgmt_no}を外す`}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-full font-bold text-accent hover:bg-white"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          {lost > 0 && <span className="text-sm text-danger">見つからない品目が{lost}件（ごみ箱に入れたか、消えた品目）</span>}
          </div>
        </div>
      )}
      {admin && sel.size > 0 && (
        <div
          ref={barRef}
          role="region"
          aria-label="選んだ棒をまとめて動かす"
          className="fixed inset-x-4 bottom-1 z-30 mx-auto flex max-w-6xl flex-wrap items-center gap-2 rounded-lg border-2 border-accent bg-white px-3 py-1 shadow-lg"
        >
          <b className="text-base">{sel.size}本 選んでいます</b>
          <button type="button" disabled={busy} onClick={() => shiftSelected(-1)} className={`${SUB} disabled:opacity-50`}>
            −1日
          </button>
          <button type="button" disabled={busy} onClick={() => shiftSelected(1)} className={`${SUB} disabled:opacity-50`}>
            ＋1日
          </button>
          <label className="flex items-center gap-2 text-base">
            <input
              value={shiftN}
              onChange={(ev) => setShiftN(ev.target.value)}
              inputMode="numeric"
              aria-label="ずらす日数（前へは −）"
              className="min-h-11 w-20 rounded border border-ink-sub bg-white px-2 text-base"
            />
            日
          </label>
          <button
            type="button"
            disabled={busy || !toInt(shiftN)}
            onClick={() => shiftSelected(toInt(shiftN))}
            className="min-h-11 rounded-lg bg-accent px-4 text-base font-bold text-white disabled:opacity-50"
          >
            ずらす
          </button>
          <span className="max-w-64 text-sm leading-tight text-ink-sub">
            {work ? "休日を数えない" : "カレンダーの日数"}
            {link ? "・前後の工程も連動（＋は後ろ・−は前）" : "・選んだ棒だけ"}
          </span>
          <button type="button" onClick={() => setSel(new Set())} className={SUB}>
            選ぶのをやめる（Esc）
          </button>
        </div>
      )}
      <div ref={boxRef} className="mt-1 overflow-auto overscroll-contain rounded border border-line" style={{ height: boxH }}>
        <div style={{ width }}>
          {/* 日付の見出しと人の負荷の帯（縦に動かしても上に残す） */}
          <div className="sticky top-0 z-30 bg-white">
          <div className="flex border-b border-line bg-white">
            <div className="sticky left-0 z-10 shrink-0 border-r border-line bg-white px-2 py-1 text-sm font-bold" style={{ width: LEFT_W }}>
              品目
            </div>
            {days.map((d) => (
              <div
                key={d}
                className={`shrink-0 border-r border-line py-1 text-center text-sm ${isOff(d) ? "bg-card text-ink-sub" : ""} ${d === today ? "font-bold text-accent" : ""}`}
                style={{ width: DAY_W }}
                title={d}
              >
                {d.slice(8) === "01" || d === days[0] ? `${Number(d.slice(5, 7))}/` : ""}
                {Number(d.slice(8))}
              </div>
            ))}
          </div>
          {showLoad && wbar && loadShown.length > 0 && (
            <div className="border-b-2 border-ink-sub" role="table" aria-label="人の負荷（日ごとの仕事の数）">
              {loadShown.map(([who, dm]) => {
                const on = focus?.worker === who;
                return (
                  <div key={who} className="flex" role="row">
                    <button
                      type="button"
                      onClick={() => setFocus(on && !focus?.day ? null : { worker: who })}
                      aria-pressed={on}
                      title={`${who}の棒だけ目立たせる（もう一度押すとやめる）`}
                      className={`sticky left-0 z-10 flex shrink-0 items-center border-r border-b border-line px-2 text-left text-xs leading-none ${on ? "bg-accent font-bold text-white" : "bg-white hover:bg-[#EAF1FB]"}`}
                      style={{ width: LEFT_W, height: W_LANE }}
                    >
                      👤 {who}
                    </button>
                    {days.map((d) => {
                      const n = dm.get(d)?.size ?? 0;
                      const hit = on && focus?.day === d;
                      // 土日・休日は赤にしない（エムネットの予定が休みをまたいでいるだけのことが多い）。数だけ灰色で出す
                      const cls = isOff(d) ? "bg-card text-ink-sub" : n >= 2 ? "bg-danger font-bold text-white" : n === 1 ? "bg-[#EAF1FB] text-ink" : "";
                      return (
                        <button
                          key={d}
                          type="button"
                          role="cell"
                          disabled={!n}
                          onClick={() => setFocus(hit ? null : { worker: who, day: d })}
                          title={n ? `${who} ${d}：${n}件（押すとこの日の棒を目立たせる）` : ""}
                          className={`shrink-0 border-r border-b border-line text-center text-xs leading-none ${cls} ${hit ? "outline outline-2 -outline-offset-2 outline-accent" : ""} disabled:cursor-default`}
                          style={{ width: DAY_W, height: W_LANE }}
                        >
                          {n || ""}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
          </div>
          {rows.length === 0 && <p className="p-4 text-base text-ink-sub">{only ? "選んだ品目がありません。" : "この期間に予定のある品目がありません。"}</p>}
          {rows.map(({ it, cand }, i) => (
            <div key={it.id}>
              {cand && !rows[i - 1]?.cand && (
                <p className="sticky left-0 border-b border-line bg-card px-2 py-1 text-sm font-bold" style={{ width: LEFT_W }}>
                  さがした結果（選択 で足す）
                </p>
              )}
            <GRow
              it={it}
              picked={pickSet.has(it.id)}
              cand={cand}
              onTogglePick={() => togglePick(it.id)}
              open={openIds.has(it.id)}
              onToggleOpen={() =>
                setOpenIds((cur) => {
                  const n = new Set(cur);
                  if (n.has(it.id)) n.delete(it.id);
                  else n.add(it.id);
                  return n;
                })
              }
              infoW={Math.min(width, boxW)}
              onMemo={() => setMemoFor(it.id)}
              onAddProc={() => setAddFor(it.id)}
              onEditCase={() => {
                if (!admin) return setMsg({ text: "案件を直すのは管理者だけです。", bad: true });
                setCaseFor(it.id);
              }}
              days={days}
              today={today}
              isOff={isOff}
              admin={admin}
              sel={sel}
              drag={drag}
              wbars={wbar ? workerBars(it) : []}
              wdrag={wdrag}
              conflicts={conflicts}
              focus={focus}
              onWClick={(b) => {
                if (dragged.current) return;
                setFocus(focus?.worker === b.worker && !focus.day ? null : { worker: b.worker });
              }}
              onWGrab={admin ? startWDrag : undefined}
              onWOpen={(b) => {
                if (dragged.current) return;
                if (admin) setWEdit({ it, pid: b.pid, bar: b });
                else setPanel({ item: it.id, pid: b.pid });
              }}
              onGrab={startDrag}
              onPick={(p, multi) => {
                if (dragged.current) return;
                // ダブルクリックは自分で数える（2026-12-15 川﨑部長「短い棒はダブルクリックしても選ぶ・外すをくり返すだけで工程の画面に進めない」）：
                // 1回目で棒の中身（✓選）が変わると、ブラウザがダブルクリックと数えないことがあるため。同じ棒を0.45秒以内に2回押したら工程の画面。
                const now = Date.now();
                const lc = lastClick.current;
                if (lc && lc.pid === p.id && now - lc.t < 450) {
                  lastClick.current = null;
                  setSel(lc.prev);
                  setPanel({ item: it.id, pid: p.id });
                  return;
                }
                lastClick.current = { pid: p.id, t: now, prev: sel };
                if (admin && (multi || selMode)) {
                  if (p.done_at) return setMsg({ text: `${p.name}は完了しているので、まとめて動かす方には入れません。`, bad: true });
                  return toggle(p.id);
                }
                // 1回押す＝その棒だけを選ぶ（もう一度押すと外す）。開始・完了はダブルクリック（2026-12-14 川﨑部長「クリックはバーの選択・移動に使う」）
                if (!admin || p.done_at) return setSel(new Set());
                setSel((cur) => (cur.size === 1 && cur.has(p.id) ? new Set() : new Set([p.id])));
              }}
              onOpen={(p) => {
                if (dragged.current) return;
                lastClick.current = null;
                setPanel({ item: it.id, pid: p.id });
              }}
            />
            </div>
          ))}
        </div>
      </div>

      {drag?.moved && (
        <div role="status" className="pointer-events-none fixed z-50 rounded border border-accent bg-white px-2 py-1 text-base font-bold shadow" style={{ left: drag.cx + 12, top: drag.cy + 14 }}>
          {drag.ids.length > 1 ? `${drag.ids.length}本まとめて ` : ""}
          {drag.mode === "end" ? "納期を" : drag.mode === "start" ? "開始予定を" : ""}
          {drag.k > 0 ? "+" : ""}
          {drag.k}日{drag.k === 0 ? "（動かさない）" : ""}
        </div>
      )}

      {wdrag?.moved && (
        <div role="status" className="pointer-events-none fixed z-50 rounded border border-accent bg-white px-2 py-1 text-base font-bold shadow" style={{ left: wdrag.cx + 12, top: wdrag.cy + 14 }}>
          作業者の{wdrag.mode === "end" ? "終わりを" : wdrag.mode === "start" ? "始めを" : ""}
          {wdrag.k > 0 ? "+" : ""}
          {wdrag.k}日{wdrag.k === 0 ? "（動かさない）" : ""}
        </div>
      )}

      {panelIt && panelP && (
        <ProcPanel
          it={panelIt}
          p={panelP}
          me={board.me}
          worker={worker}
          lists={board.lists}
          send={send}
          onClose={() => setPanel(null)}
          onMemoSaved={() => load()}
          extra={
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-card p-2 text-base">
              {board.me.named ? (
                <span>
                  作業者：<b>{board.me.name}</b>（ログインした人）
                </span>
              ) : (
                <label className={`flex items-center gap-2 rounded p-1 ${wpick ? "" : "border-2 border-danger"}`}>
                  作業者（共有のメールなので選んでください）
                  <select value={wpick} onChange={(e) => setWpick(e.target.value)} className="min-h-11 rounded border border-ink-sub bg-white px-2 text-base">
                    <option value="">（選ぶ）</option>
                    {board.lists.workers.map((w) => (
                      <option key={w}>{w}</option>
                    ))}
                  </select>
                </label>
              )}
              {admin && (
                <button
                  type="button"
                  onClick={() => {
                    setPanel(null);
                    setEdit({ it: panelIt, p: panelP });
                  }}
                  className="ml-auto min-h-11 rounded-lg border border-accent bg-white px-3 text-base font-bold text-accent"
                >
                  📅 開始予定・納期を直す
                </button>
              )}
              <div className="flex w-full flex-wrap items-center gap-2">
                <span>👤 作業者の予定：</span>
                {(() => {
                  const bs = workerBars(panelIt).filter((b) => b.pid === panelP.id);
                  if (!bs.length) return <span className="text-ink-sub">（なし）</span>;
                  return bs.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      disabled={!admin}
                      onClick={() => {
                        setPanel(null);
                        setWEdit({ it: panelIt, pid: b.pid, bar: b });
                      }}
                      className={`min-h-11 rounded-lg border px-2 text-base ${b.mnet ? "border-dashed border-ink-sub bg-white" : "border-accent bg-[#EAF1FB]"} disabled:cursor-default`}
                    >
                      <b>{b.worker}</b> {b.s.slice(5)}〜{b.e.slice(5)}
                      {b.mnet ? "（エムネットの担当）" : ""}
                    </button>
                  ));
                })()}
                {admin && (
                  <button
                    type="button"
                    onClick={() => {
                      setPanel(null);
                      setWEdit({ it: panelIt, pid: panelP.id });
                    }}
                    className="min-h-11 rounded-lg border border-accent bg-white px-3 text-base font-bold text-accent"
                  >
                    👤 作業者を入れる
                  </button>
                )}
              </div>
            </div>
          }
        />
      )}

      {addIt && (
        <div role="dialog" aria-label="工程追加" className="fixed inset-x-4 top-16 bottom-4 z-40 mx-auto flex max-w-4xl flex-col rounded-lg border-2 border-accent bg-white shadow-lg">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
            <p className="min-w-0 flex-1 text-base font-bold">
              工程追加・日程を入れる：{addIt.mgmt_no}　{addIt.drawing_no} {addIt.name}
            </p>
            <button type="button" onClick={() => setAddFor(null)} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
              閉じる
            </button>
          </div>
          <div className="overflow-auto p-3">
            <ProcAddBox
              key={addIt.id}
              it={addIt}
              onClose={() => setAddFor(null)}
              onSaved={async (m) => {
                setAddFor(null);
                setMsg({ text: m });
                await load();
              }}
            />
          </div>
        </div>
      )}

      {caseIt && (
        <div role="dialog" aria-label="案件を直す" className="fixed inset-x-4 top-16 bottom-4 z-40 mx-auto flex max-w-3xl flex-col rounded-lg border-2 border-accent bg-white shadow-lg">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
            <p className="min-w-0 flex-1 text-base font-bold">
              案件を直す：{caseIt.mgmt_no}　{caseIt.drawing_no} {caseIt.name}
            </p>
            <Link href={`/cases?id=${encodeURIComponent(caseIt.case_id)}`} className="inline-flex min-h-11 items-center rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
              別画面で（品目・工程の並びも）
            </Link>
            <button type="button" onClick={() => setCaseFor(null)} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
              閉じる
            </button>
          </div>
          <div className="overflow-auto p-3">
            <CaseQuickEdit
              key={caseIt.id}
              it={caseIt}
              onClose={() => setCaseFor(null)}
              onSaved={async (m) => {
                setCaseFor(null);
                setMsg({ text: m });
                await load();
              }}
            />
          </div>
        </div>
      )}

      {memoIt && (
        <div role="dialog" aria-label="案件メモ" className="fixed inset-x-4 top-16 bottom-4 z-40 mx-auto flex max-w-3xl flex-col rounded-lg border-2 border-accent bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-line p-3">
            <p className="min-w-0 flex-1 text-base font-bold">
              {memoIt.mgmt_no}　{memoIt.drawing_no} {memoIt.name}
            </p>
            <button type="button" onClick={() => setMemoFor(null)} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
              閉じる
            </button>
          </div>
          <div className="overflow-auto p-3">
            {!board.me.named && (
              <label className={`mb-2 flex items-center gap-2 rounded p-1 text-base ${wpick ? "" : "border-2 border-danger"}`}>
                書く人（共有のメールなので選んでください）
                <select value={wpick} onChange={(e) => setWpick(e.target.value)} className="min-h-11 rounded border border-ink-sub bg-white px-2 text-base">
                  <option value="">（選ぶ）</option>
                  {board.lists.workers.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>
            )}
            <MemoBox it={memoIt} me={board.me} worker={worker} onSaved={() => load()} />
          </div>
        </div>
      )}

      {peopleOpen && (
        <div role="dialog" aria-label="人の並び・表示" className="fixed top-24 right-4 z-40 flex max-h-[80vh] w-[22rem] max-w-[92vw] flex-col rounded-lg border-2 border-accent bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-line p-2">
            <p className="flex-1 text-base font-bold">👤 人の並び・表示</p>
            <button type="button" onClick={() => setPeopleOpen(false)} className={SUB}>
              閉じる
            </button>
          </div>
          <p className="px-2 pt-1 text-sm text-ink-sub">チェックを外すと帯に出しません。▲▼で並べ替え。このパソコンに覚えます。</p>
          <ul className="overflow-auto p-2">
            {peopleAll.map((n, i) => {
              const hid = people.hidden.includes(n);
              return (
                <li key={n} className="flex items-center gap-1 border-b border-line py-0.5">
                  <label className="flex min-h-11 flex-1 items-center gap-2 text-base">
                    <input
                      type="checkbox"
                      checked={!hid}
                      onChange={() => setPeople({ ...people, hidden: hid ? people.hidden.filter((x) => x !== n) : [...people.hidden, n] })}
                      className="h-5 w-5"
                    />
                    <span className={hid ? "text-ink-sub line-through" : ""}>{n}</span>
                  </label>
                  <button type="button" disabled={i === 0} onClick={() => movePerson(i, -1)} aria-label={`${n}を上へ`} className="min-h-11 min-w-11 rounded-lg border border-accent bg-white text-base font-bold text-accent disabled:opacity-30">
                    ▲
                  </button>
                  <button type="button" disabled={i === peopleAll.length - 1} onClick={() => movePerson(i, 1)} aria-label={`${n}を下へ`} className="min-h-11 min-w-11 rounded-lg border border-accent bg-white text-base font-bold text-accent disabled:opacity-30">
                    ▼
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-line p-2">
            <button
              type="button"
              onClick={() => {
                if (confirm("人の並びと隠す人を、初め（名前の順・全員出す）に戻します。よろしいですか？")) setPeople({ order: [], hidden: [] });
              }}
              className={SUB}
            >
              初めに戻す
            </button>
          </div>
        </div>
      )}

      {wEdit && (
        <WorkerBox
          key={(wEdit.bar?.id ?? "new") + wEdit.pid}
          it={wEdit.it}
          pid={wEdit.pid}
          bar={wEdit.bar}
          who={whoList}
          busy={busy}
          onClose={() => setWEdit(null)}
          onSend={async (body, done) => {
            if (await sendW(body, done)) setWEdit(null);
          }}
        />
      )}

      {edit && (
        <EditBox
          it={edit.it}
          p={edit.p}
          isOff={isOff}
          opt={opt}
          setOpt={setOpt}
          onClose={() => setEdit(null)}
          busy={busy}
          onSave={async (changes, label) => {
            if (await sendPlan(changes, label)) setEdit(null);
          }}
        />
      )}
    </div>
  );
}

function GRow({
  it,
  picked,
  cand,
  onTogglePick,
  open,
  onToggleOpen,
  infoW,
  onMemo,
  onEditCase,
  onAddProc,
  days,
  today,
  isOff,
  admin,
  sel,
  drag,
  wbars,
  wdrag,
  conflicts,
  focus,
  onWClick,
  onWGrab,
  onWOpen,
  onGrab,
  onPick,
  onOpen,
}: {
  it: BoardItem;
  picked: boolean;
  cand: boolean;
  onTogglePick: () => void;
  /** 品目の欄を押して、ノウハウ・備考・案件メモを下に出しているか */
  open: boolean;
  onToggleOpen: () => void;
  /** 開いた中身の幅（枠の見えている幅） */
  infoW: number;
  onMemo: () => void;
  /** 品目の欄をダブルクリック＝案件を直す */
  onEditCase: () => void;
  /** 「工程追加」（管理者だけ出す） */
  onAddProc: () => void;
  days: string[];
  today: string;
  isOff: (d: string) => boolean;
  admin: boolean;
  sel: Set<string>;
  drag: Drag | null;
  /** 作業者の棒（「作業者のバー」を外しているときは空） */
  wbars: WBar[];
  wdrag: WDrag | null;
  /** 重なりの相手（作業者の棒ID → 相手） */
  conflicts: Map<string, string[]>;
  /** 目立たせている人 */
  focus: { worker: string; day?: string } | null;
  /** 作業者の棒を1回押す＝その人を目立たせる */
  onWClick: (b: WBar) => void;
  /** 作業者の棒をつかむ（管理者だけ） */
  onWGrab?: (b: WBar, ev: React.PointerEvent<HTMLElement>) => void;
  /** 作業者の棒をダブルクリック */
  onWOpen: (b: WBar) => void;
  onGrab: (p: BoardProc, ev: React.PointerEvent<HTMLElement>) => void;
  onPick: (p: BoardProc, multi: boolean) => void;
  /** ダブルクリック＝工程の大きい画面（開始・完了） */
  onOpen: (p: BoardProc) => void;
}) {
  const first = days[0];
  const last = days[days.length - 1];
  // 見えている期間にかかる工程だけを出す
  const procs = it.procs.filter((p) => {
    if (!p.plan_start && !p.due) return false;
    const s = (p.plan_start || p.due).slice(0, 10);
    const e = (p.due || p.plan_start).slice(0, 10);
    return e >= first && s <= last;
  });
  // 段の割り当て（2026-11-28 川﨑部長「エムネットのように、時期が重ならない工程は同じ段に。重なったときだけ段を分ける」）：
  // 始まりの早い順（同じ日なら工程の順）に、上の段から「前の棒の納期より後に始まる」段へ入れる。同じ日にかかるときは重なりとみなす。
  const lane = new Map<string, number>();
  const ends: string[] = []; // 段ごとの、最後に入れた棒の納期
  procs
    .map((p, i) => ({ p, i, s: (p.plan_start || p.due).slice(0, 10), e: (p.due || p.plan_start).slice(0, 10) }))
    .sort((x, y) => x.s.localeCompare(y.s) || x.i - y.i)
    .forEach(({ p, s, e }) => {
      let k = ends.findIndex((end) => end < s);
      if (k < 0) k = ends.length;
      ends[k] = e < s ? s : e;
      lane.set(p.id, k);
    });
  // 作業者の棒（工程の段の下に、半分の高さの段で。重ならないものは同じ段）
  const wl = new Map<string, number>();
  const wends: string[] = [];
  const wshow = wbars.filter((b) => b.e >= first && b.s <= last);
  wshow
    .slice()
    .sort((x, y) => x.s.localeCompare(y.s) || x.worker.localeCompare(y.worker, "ja"))
    .forEach((b) => {
      let k = wends.findIndex((end) => end < b.s);
      if (k < 0) k = wends.length;
      wends[k] = b.e < b.s ? b.s : b.e;
      wl.set(b.id, k);
    });
  // 上に緑の線（初工程の始まり〜最終工程の終わり。2026-12-14 川﨑部長）を引くので、棒は4px下げる
  const TOP = 8;
  const pH = Math.max(1, ends.length) * 40;
  const h = pH + TOP + 4 + wends.length * W_LANE;
  // 緑の線＝受注日〜最終納期（2026-12-14 同日に「初工程〜最終工程」から変更。工程と合っていなくてよい）
  const [spanS, spanE] = itemSpan(it);
  const la = spanS ? Math.max(diffDays(first, spanS), 0) : 0;
  const lb = spanE ? Math.min(diffDays(first, spanE), days.length - 1) : -1;
  const showLine = !!spanS && !!spanE && lb >= la && spanE >= first && spanS <= last;
  const done = isItemDone(it.kubun, it.procs);
  return (
    <div className="border-b border-line">
    <div className="flex">
      {/* 品目の欄（横に動かしても左に残す）。押すとノウハウ・備考・案件メモを下に出す（2026-12-14） */}
      <div className={`sticky left-0 z-20 flex shrink-0 items-start gap-1 border-r border-line px-2 py-1 ${open ? "bg-[#EAF1FB]" : cand ? "bg-card" : "bg-white"}`} style={{ width: LEFT_W }}>
        <button
          type="button"
          // ダブルクリックの2回目の押しでは開け閉めしない（開いたまま案件を直す小窓へ）
          onClick={(ev) => ev.detail < 2 && onToggleOpen()}
          onDoubleClick={onEditCase}
          aria-expanded={open}
          title={`${open ? "押すと、ノウハウ・備考・案件メモを閉じます" : "押すと、ノウハウ・備考・案件メモを下に出します"}\nダブルクリックで案件を直す（管理者）`}
          className="min-w-0 flex-1 cursor-pointer rounded text-left hover:bg-[#EAF1FB]"
        >
          <p className="text-base font-bold">
            <span className="mr-1 text-accent" aria-hidden>
              {open ? "▾" : "▸"}
            </span>
            {it.mgmt_no}
          </p>
          <p className="text-sm text-ink-sub">
            {it.drawing_no} {it.name}
            {it.final_due && `・納期 ${it.final_due.slice(0, 10)}`}
            {done && "・納品済み"}
          </p>
          <MemoMarks it={it} />
        </button>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={onTogglePick}
            aria-pressed={picked}
            aria-label={`${it.mgmt_no}を選択する`}
            title={picked ? "選択を外す" : "選択する（選択した品目だけのガントにできます）"}
            className={`min-h-11 rounded-lg border px-2 text-sm font-bold ${picked ? "border-accent bg-accent text-white" : "border-accent bg-white text-accent"}`}
          >
            {picked ? "✓選択中" : "選択"}
          </button>
          {admin && (
            <button
              type="button"
              onClick={onAddProc}
              aria-label={`${it.mgmt_no}に工程を足す・日程を入れる`}
              title="日程の入っていない工程に日程を入れる・新しい工程を足す"
              className="min-h-11 rounded-lg border border-accent bg-white px-2 text-sm font-bold text-accent"
            >
              工程追加
            </button>
          )}
        </div>
      </div>
      <div className="relative shrink-0" style={{ width: days.length * DAY_W, height: h }}>
        {days.map((d, i) =>
          isOff(d) ? <div key={d} className="absolute top-0 bottom-0 bg-card" style={{ left: i * DAY_W, width: DAY_W }} /> : null
        )}
        {today >= first && today <= last && <div className="absolute top-0 bottom-0 w-0.5 bg-accent" style={{ left: diffDays(first, today) * DAY_W + DAY_W / 2 }} aria-hidden />}
        {showLine && (
          <div
            className="absolute rounded bg-ok"
            style={{ top: 2, height: 4, left: la * DAY_W, width: (lb - la + 1) * DAY_W }}
            title={`受注日 ${it.order_date ? it.order_date.slice(0, 10) : "（なし）"} 〜 最終納期 ${it.final_due ? it.final_due.slice(0, 10) : "（なし）"}`}
            aria-hidden
          />
        )}
        {procs.length === 0 && (
          <p className="sticky left-2 top-2 inline-block pt-2 pl-2 text-sm text-ink-sub">{it.procs.some((p) => p.plan_start || p.due) ? "この期間の予定なし" : "予定なし"}</p>
        )}
        {procs.map((p) => {
          const k = lane.get(p.id) ?? 0;
          const s = (p.plan_start || p.due).slice(0, 10);
          const e = (p.due || p.plan_start).slice(0, 10);
          const a = Math.max(diffDays(first, s), -1);
          const b = Math.min(diffDays(first, e), days.length);
          if (b < 0 || a > days.length - 1) return null;
          const late = !p.done_at && !!p.due && p.due.slice(0, 10) < today;
          const st = p.done_at ? "済" : p.started_at ? "中" : late ? "遅れ" : "";
          const cls = p.done_at
            ? "border-ok bg-[#E6F2EC]"
            : p.started_at
              ? "border-[#B08A00] bg-warn-bg font-bold"
              : late
                ? "border-danger bg-white text-danger font-bold"
                : "border-ink-sub bg-white";
          const on = sel.has(p.id);
          let left = Math.max(a, 0) * DAY_W;
          let w = (Math.min(b, days.length - 1) - Math.max(a, 0) + 1) * DAY_W;
          // 引っぱっている途中は、その日数ぶん動かして見せる
          const dragging = !!drag?.moved && drag.ids.includes(p.id);
          if (dragging && drag.mode === "move") left += drag.k * DAY_W;
          if (dragging && drag.mode === "end") w += drag.k * DAY_W;
          if (dragging && drag.mode === "start") {
            left += drag.k * DAY_W;
            w -= drag.k * DAY_W;
          }
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={admin ? on : undefined}
              onPointerDown={admin ? (ev) => onGrab(p, ev) : undefined}
              onClick={(ev) => onPick(p, ev.ctrlKey || ev.metaKey || ev.shiftKey)}
              onDoubleClick={() => onOpen(p)}
              title={`${p.name}\n開始予定 ${p.plan_start || "－"}\n納期 ${p.due || "－"}${p.done_at ? `\n完了 ${p.done_at}` : ""}`}
              className={`absolute flex items-center overflow-hidden rounded border px-1 text-left text-sm whitespace-nowrap ${cls} ${on ? "outline outline-4 outline-accent" : ""} ${dragging ? "z-10 opacity-80 shadow-lg" : ""} ${admin ? "cursor-grab select-none" : "cursor-pointer"}`}
              style={{ top: TOP + k * 40, left, width: Math.max(w, DAY_W), height: BAR_H }}
            >
              {on && <span className="mr-1 font-bold text-accent">✓選</span>}
              {st && <span className="mr-1">{st}</span>}
              {p.in_out === "外注" && <span className="mr-1">外注</span>}
              {p.name}
              {admin && <span data-edge="start" aria-hidden className="absolute top-0 bottom-0 left-0 w-2 cursor-ew-resize" />}
              {admin && <span data-edge="1" aria-hidden className="absolute top-0 right-0 bottom-0 w-2 cursor-ew-resize" />}
            </button>
          );
        })}
        {wshow.map((b) => {
          const k = wl.get(b.id) ?? 0;
          const a = Math.max(diffDays(first, b.s), -1);
          const z = Math.min(diffDays(first, b.e), days.length);
          let left = Math.max(a, 0) * DAY_W;
          let w = (Math.min(z, days.length - 1) - Math.max(a, 0) + 1) * DAY_W;
          const dragging = !!wdrag?.moved && wdrag.id === b.id;
          if (dragging && wdrag.mode === "move") left += wdrag.k * DAY_W;
          if (dragging && wdrag.mode === "end") w += wdrag.k * DAY_W;
          if (dragging && wdrag.mode === "start") {
            left += wdrag.k * DAY_W;
            w -= wdrag.k * DAY_W;
          }
          const can = !!onWGrab && !b.mnet;
          const cf = b.done ? [] : (conflicts.get(b.id) ?? []);
          const lit = !!focus && focus.worker === b.worker && (!focus.day || (b.s <= focus.day && b.e >= focus.day));
          const dim = !!focus && !lit;
          const cls = lit
            ? "border-accent bg-accent text-white"
            : b.mnet
              ? "border-dashed border-ink-sub bg-white text-ink-sub"
              : b.done
                ? "border-ok bg-[#E6F2EC] text-ink"
                : "border-accent bg-[#EAF1FB] text-ink";
          return (
            <button
              key={b.id}
              type="button"
              onPointerDown={can ? (ev) => onWGrab!(b, ev) : undefined}
              onClick={() => onWClick(b)}
              onDoubleClick={() => onWOpen(b)}
              title={`👤 ${b.worker}（${b.pname}）\n${b.s}〜${b.e}${cf.length ? `\n⚠ 重なり：${cf.slice(0, 6).join("・")}${cf.length > 6 ? ` ほか${cf.length - 6}` : ""}` : ""}${b.mnet ? "\nエムネットの担当（日程は工程と同じ）。ダブルクリックで作業者の予定にできます（管理者）" : ""}\n押すとこの人だけ目立たせる`}
              className={`absolute flex items-center overflow-hidden rounded px-1 text-left text-xs leading-none whitespace-nowrap ${cf.length ? "border-2 border-danger" : "border"} ${cls} ${dim ? "opacity-30" : ""} ${lit ? "z-10 font-bold" : ""} ${dragging ? "z-10 opacity-80 shadow-lg" : ""} ${can ? "cursor-grab select-none" : "cursor-pointer"}`}
              style={{ top: TOP + pH + k * W_LANE, left, width: Math.max(w, DAY_W), height: BAR_H / 2 }}
            >
              {cf.length > 0 && <b className={`mr-0.5 ${lit ? "" : "text-danger"}`}>重</b>}
              <b className="mr-1">{b.worker}</b>
              {b.pname}
              {can && <span data-edge="start" aria-hidden className="absolute top-0 bottom-0 left-0 w-2 cursor-ew-resize" />}
              {can && <span data-edge="1" aria-hidden className="absolute top-0 right-0 bottom-0 w-2 cursor-ew-resize" />}
            </button>
          );
        })}
      </div>
    </div>
    {open && <ItemInfo it={it} w={infoW} onMemo={onMemo} />}
    </div>
  );
}

/**
 * 品目の欄を押したときに下に出す中身（2026-12-14 川﨑部長「ノウハウ・備考・案件メモが見えるように。もう1件分のスペースまで使ってよい」）。
 * 横に4つ並べ（ノウハウ・備考・品番の注意・この案件のメモ）、高さは品目1件分ほどに抑えて、長いときはその欄の中で縦に動かす。
 * 横に動かしても左に残す。メモを書く・全部見るときは小窓（工程一覧と同じ案件メモ欄）。
 */
function ItemInfo({ it, w, onMemo }: { it: BoardItem; w: number; onMemo: () => void }) {
  const box = "min-w-0 flex-1 overflow-auto rounded border border-line bg-white p-1 text-sm whitespace-pre-wrap";
  const head = "font-bold text-ink-sub";
  const none = <span className="text-ink-sub">（なし）</span>;
  const warn = it.dnote?.body ?? "";
  return (
    <div className="sticky left-0 flex gap-2 border-t border-line bg-[#EAF1FB] p-2" style={{ width: w, height: 112 }}>
      <div className={box}>
        <p className={head}>ノウハウ</p>
        {it.knowhow.trim() ? it.knowhow : none}
      </div>
      <div className={box}>
        <p className={head}>備考</p>
        {it.note.trim() ? it.note : none}
      </div>
      <div className={`${box} ${warn ? "border-[#B08A00] bg-warn-bg" : ""}`}>
        <p className={head}>⚠ 品番の注意（{it.drawing_no || "図番なし"}）</p>
        {warn ? warn : none}
      </div>
      <div className={box}>
        <p className={head}>💬 この案件のメモ（{it.memos.length}件・新しい順）</p>
        {it.memos.length === 0
          ? none
          : it.memos.map((m) => (
              <p key={m.id} className="border-b border-line py-0.5 last:border-b-0">
                <b>[{m.kind}]</b> {m.body}
                <span className="ml-1 text-ink-sub">
                  {m.created_name || m.created_by} {m.created_at}
                </span>
              </p>
            ))}
      </div>
      <button type="button" onClick={onMemo} className="min-h-11 shrink-0 self-start rounded-lg border border-accent bg-white px-3 text-sm font-bold text-accent">
        ✏ メモを
        <br />
        書く・直す
      </button>
    </div>
  );
}

/**
 * 作業者の予定を入れる・直す小窓（管理者だけ。2026-12-15）。
 * bar が作業者の予定なら直す・消す。エムネットの担当（点線）か無しなら、新しく入れる（初めは工程の期間・エムネットの担当）。
 */
function WorkerBox({
  it,
  pid,
  bar,
  who,
  busy,
  onClose,
  onSend,
}: {
  it: BoardItem;
  pid: string;
  bar?: WBar;
  who: string[];
  busy: boolean;
  onClose: () => void;
  onSend: (body: Record<string, unknown>, done: string) => void;
}) {
  const p0 = it.procs.find((x) => x.id === pid);
  const real = bar && !bar.mnet && bar.wp ? bar.wp : null;
  const day = (v: string) => (v || "").slice(0, 10);
  const [proc, setProc] = useState(pid);
  const [worker, setWorker] = useState(bar?.worker ?? (p0 && !NO_WHO.includes(p0.assignee.trim()) && p0.in_out !== "外注" ? p0.assignee.trim() : ""));
  const [s, setS] = useState(bar?.s ?? (day(p0?.plan_start || p0?.due || "") || todayJst()));
  const [e, setE] = useState(bar?.e ?? (day(p0?.due || p0?.plan_start || "") || todayJst()));
  const INPUT = "min-h-11 rounded border border-ink-sub bg-white px-2 text-base";
  const pname = it.procs.find((x) => x.id === proc)?.name ?? "";
  const save = () => {
    const ns = s.trim().replace(/-/g, "/");
    const ne = e.trim().replace(/-/g, "/");
    if (real) onSend({ op: "save", id: real.id, process_id: proc, worker: worker.trim(), s: ns, e: ne, base: { worker: real.worker, s: real.plan_start, e: real.plan_end } }, `作業者の予定を直しました：${worker.trim()} ${pname} ${ns}〜${ne}`);
    else onSend({ op: "add", process_id: proc, worker: worker.trim(), s: ns, e: ne }, `作業者の予定を入れました：${worker.trim()} ${pname} ${ns}〜${ne}`);
  };
  return (
    <div role="dialog" aria-label="作業者の予定" className="fixed inset-x-4 bottom-20 z-40 mx-auto max-w-2xl rounded-lg border-2 border-accent bg-white p-4 shadow-lg">
      <p className="text-base">
        👤 <b>作業者の予定を{real ? "直す" : "入れる"}</b>　{it.mgmt_no} {it.drawing_no}
      </p>
      {bar?.mnet && <p className="mt-1 text-sm text-ink-sub">いまはエムネットの担当を出しています。保存すると作業者の予定になり、エムネットの取り込みでは変わらなくなります。</p>}
      <div className="mt-2 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-2 text-sm">
          工程
          <select value={proc} onChange={(ev) => setProc(ev.target.value)} className={INPUT}>
            {it.procs.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
                {x.done_at ? "（済）" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          作業者
          <input value={worker} onChange={(ev) => setWorker(ev.target.value)} list="dl-wbar-who" className={`${INPUT} w-40`} />
          <datalist id="dl-wbar-who">
            {who.map((w) => (
              <option key={w} value={w} />
            ))}
          </datalist>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          始め
          <input value={s} onChange={(ev) => setS(ev.target.value)} placeholder="2026/12/16" className={`${INPUT} w-36`} />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          終わり
          <input value={e} onChange={(ev) => setE(ev.target.value)} placeholder="2026/12/17" className={`${INPUT} w-36`} />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={busy || !worker.trim()} onClick={save} className="min-h-11 rounded-lg bg-accent px-8 text-base font-bold text-white disabled:opacity-50">
          保存
        </button>
        {real && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm(`${real.worker}（${pname}）${real.plan_start}〜${real.plan_end} の作業者の予定を消します。よろしいですか？`))
                onSend({ op: "cancel", id: real.id }, `作業者の予定を消しました：${real.worker} ${pname}`);
            }}
            className="min-h-11 rounded-lg border border-danger bg-white px-4 text-base font-bold text-danger disabled:opacity-50"
          >
            消す
          </button>
        )}
        <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
          やめる
        </button>
      </div>
    </div>
  );
}

function EditBox({
  it,
  p,
  isOff,
  opt,
  setOpt,
  onClose,
  busy,
  onSave,
}: {
  it: BoardItem;
  p: BoardProc;
  isOff: (d: string) => boolean;
  opt: Opt;
  setOpt: (v: Partial<Opt>) => void;
  onClose: () => void;
  busy: boolean;
  onSave: (changes: Change[], label: string) => void;
}) {
  const [s, setS] = useState(p.plan_start);
  const [e, setE] = useState(p.due);
  const INPUT = "min-h-11 rounded border border-ink-sub bg-white px-2 text-base";
  const { link, work } = opt;
  const after = laterProcs(it, p);
  const before = earlierProcs(it, p);

  const save = () => {
    const ns = s.trim();
    const ne = e.trim();
    const { changes, word } = planMany([{ it, p, ns, ne }], opt, isOff);
    // 日付を変えていなくても、空白を消したなどで送るものがあれば送る（無ければ閉じるだけ）
    if (!changes.length) return onClose();
    const n = daysBetween((p.due || p.plan_start).slice(0, 10), (p.due ? ne : ns).slice(0, 10), work, isOff);
    if (word && !confirm(`${p.name}と、${word.slice(1)}の工程を ${n > 0 ? "+" : ""}${n}日${work ? "（稼働日）" : ""}ずらします。よろしいですか？`)) return;
    onSave(changes, `予定の変更 ${it.mgmt_no} ${p.name}${word}`);
  };

  return (
    <div role="dialog" aria-label="予定を直す" className="fixed inset-x-4 bottom-20 z-40 mx-auto max-w-2xl rounded-lg border-2 border-accent bg-white p-4 shadow-lg">
      <p className="text-base">
        <b>{it.mgmt_no}</b> {it.drawing_no}　<b>{p.name}</b>
      </p>
      <div className="mt-2 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-2 text-sm">
          開始予定
          <input value={s} onChange={(ev) => setS(ev.target.value)} placeholder="2026/11/10" className={`${INPUT} w-44`} />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          納期
          <input value={e} onChange={(ev) => setE(ev.target.value)} placeholder="2026/11/12" className={`${INPUT} w-44`} />
        </label>
      </div>
      {(after.length > 0 || before.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-4">
          <label className="flex min-h-11 items-center gap-2 text-base">
            <input type="checkbox" checked={link} onChange={(ev) => setOpt({ link: ev.target.checked })} className="h-5 w-5" />
            前後の工程も連動する（遅らせる→後ろ{after.length}個・早める→前{before.length}個）
          </label>
          <label className="flex min-h-11 items-center gap-2 text-base">
            <input type="checkbox" checked={work} onChange={(ev) => setOpt({ work: ev.target.checked })} className="h-5 w-5" />
            休日を数えない（稼働日でずらす）
          </label>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={save} className="min-h-11 rounded-lg bg-accent px-8 text-base font-bold text-white disabled:opacity-50">
          保存
        </button>
        <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-accent bg-white px-4 text-base font-bold text-accent">
          やめる
        </button>
      </div>
    </div>
  );
}
