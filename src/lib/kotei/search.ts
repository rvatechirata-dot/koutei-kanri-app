/**
 * さがす欄の言葉の読み方（工程一覧・ガントで共通。2026-12-15 川﨑部長）
 * - セミコロン「;」（全角「；」、読点「、」、カンマ「,」「，」も同じ）で区切ると「または」：どれか1つに当たれば出す。
 *   例「263-16579-03;263-44755」→ どちらかを含む品目を全部。
 * - 区切りの中のスペース（全角も）は今までどおり「かつ」：全部を含むものだけ。
 *   例「島津 ハウジング;KELK」→（島津 と ハウジング を両方含む）または（KELK を含む）。
 * - 大文字・小文字は区別しない。
 */
export function parseSearch(q: string): string[][] {
  return q
    .toLowerCase()
    .split(/[;；、,，]/)
    .map((part) => part.trim().split(/[\s　]+/).filter(Boolean))
    .filter((words) => words.length > 0);
}

/** 区切ったどれか1つの言葉の組を全部含んでいれば true。言葉が無ければ true（絞らない） */
export function matchSearch(groups: string[][], hay: string): boolean {
  if (!groups.length) return true;
  const text = hay.toLowerCase();
  return groups.some((words) => words.every((w) => text.includes(w)));
}
