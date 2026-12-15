-- 作業者の予定（ガントの作業者のバー）。2026-12-15 追加（川﨑部長「ガントに作業者のバーも入れたい」）。
-- 工程1つに何人でも・工程の期間の一部だけでも入れられる（例 L1 を丸山 12/16〜12/17、周 12/18）。
-- processes.assignee（エムネットの担当）はCSV取り込みで上書きされるので、別の表にして取り込みで消えないようにする。
-- 工程IDは取り込みでも変わらない（エムネットの枠 mnet_slot で突き合わせる）ので、process_id でつなぐ。
-- 足すだけ（今の表は変えない）。消しても行は残す（canceled_at）。
CREATE TABLE worker_plans (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL,                   -- 品目ID
  process_id TEXT NOT NULL,                -- 工程ID
  worker TEXT NOT NULL DEFAULT '',         -- 作業者（名前）
  plan_start TEXT NOT NULL DEFAULT '',     -- 始め（'YYYY/MM/DD'）
  plan_end TEXT NOT NULL DEFAULT '',       -- 終わり（'YYYY/MM/DD'）
  created_at TEXT NOT NULL DEFAULT '',     -- 入れた日時（日本時間の文字）
  created_by TEXT NOT NULL DEFAULT '',     -- 入れた人（メール）
  updated_at TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL DEFAULT '',
  canceled_at TEXT NOT NULL DEFAULT '',    -- 消した日時（空＝出す）
  canceled_by TEXT NOT NULL DEFAULT ''
);
CREATE INDEX ix_wplans_item ON worker_plans(item_id);
CREATE INDEX ix_wplans_proc ON worker_plans(process_id);
