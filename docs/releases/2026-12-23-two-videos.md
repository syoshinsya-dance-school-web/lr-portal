# 説明動画2本の本番反映（2026-12-23）

富田がローカル版を確認し、本番反映を承認。最新mainを親に、承認されたv2のページ・関連リンク・本数と仕様資料だけを反映する。

- 入会案内トーク：レッスン説明内で体験者への対応の直後。体験対応から関連リンク、既存体験者案内を開く実行ボタン。
- 講師引き継ぎ：日々やること最下部、前任講師向けの小さい入口。FAQ 5-1から関連動画へ。回答・IDは維持。
- 基本システム込み20本、レッスン説明8本、見本13本を維持。
- 既存のトップ、提出先、他のFAQ、条件確認待ち表示、過去レビュー版は維持。
- 2本は納品MP4から無加工でコピー。SHA256は video-verification-current.json。
- ローカル検証：ポータル22件・FAQ10件成功、旧配備専用1件対象外。スマホ390px、動画再生開始、FAQ導線、全編デコード確認。

## ロールバック

公開コミットをrevertする。直前main: 6bdbc79588b11980c32687cf1c89901380fc02a7

## 反映ファイル

- `v2/videos/lr-nyuukai-talk.mp4`
- `v2/assets/lr-nyuukai-talk.png`
- `v2/videos/lr-hikitsugi.mp4`
- `v2/assets/lr-hikitsugi.png`
- `v2/basics/index.html`
- `v2/basics/tasks.html`
- `v2/basics/lesson.html`
- `v2/basics/lesson-guide.html`
- `v2/basics/taiken-taio.html`
- `v2/basics/nyuukai-talk.html`
- `v2/basics/hikitsugi.html`
- `v2/faq/index.html`
- `v2/faq/faq-data.json`
- `v2/new/headings-review.html`
- `docs/portal-spec.md`
- `docs/learning-phase1.md`
- `docs/review/video-headings-current.md`
- `docs/review/video-verification-current.json`
- `README.md`
