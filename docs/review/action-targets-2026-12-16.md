# 新ポータル・操作先一覧（2026-12-16）

既存実装のURLを再利用。架空URL、固定LIFF、講師名・署名entryの埋め込みはしない。実行操作や申請送信は検証のために行わない。

| 操作 | 実行先・開き方 | 確認元 |
|---|---|---|
| 出席をつける | https://syoshinsya-dance-school-admin.hacomono.jp/next/#/operation/auth/ | 既存ポータル t-1 |
| レッスン動画を提出 | https://lr-video-automation-prod.lr-video-automation-worker.workers.dev/teacher | 現行本番 video-submission.mjs / 8支部の単一入口 |
| 課題曲を提出 | https://script.google.com/macros/s/AKfycbwoNgyM7rSzgebq0ULzHf6rW8Z4kX6fN9Sy2P_6YQOk8VlxmBc-Ovw4OqvmeLpKuOOq/exec?app=kadai | 既存ポータル a-1 |
| 日報を出す | 自分の講師LINEグループ→「メニュー」→「今日の日報」 | 既存 daily-report.mjs。固定URLなし |
| LINE WORKS設定・生徒招待 | LINE WORKSアプリのクラスのグループで操作 | 確定納品メモ。固定URL未指定のため仮リンクなし |
| 枠の申請 | https://script.google.com/macros/s/AKfycbwoNgyM7rSzgebq0ULzHf6rW8Z4kX6fN9Sy2P_6YQOk8VlxmBc-Ovw4OqvmeLpKuOOq/exec | 既存ポータル a-2 |
| 交通費申請 | https://docs.google.com/forms/d/e/1FAIpQLSfcSNIvJ-2wI7L7uZo6u-hV1oINxi-Q-sFFne9ZUC6IyRcZlg/viewform?usp=header | 既存ポータル a-3 |
