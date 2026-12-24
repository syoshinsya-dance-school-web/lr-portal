# 動画2本追加：変更ファイル一覧

ローカル実装を確認後、本番公開済み（2026-12-23、bfd0cde）。既存の未追跡 docs/production-cutover-2026-12-17.md は今回の変更に含めない。

確認URL: http://127.0.0.1:8794/lr-portal/v2/new/index.html

検証：ポータル22件成功（旧専用配備1件は対象外）、FAQ10件成功。納品MP4は無加工、全編デコード成功・ブラウザ再生開始を確認。スマホ幅390px確認。FAQは5-1の関連動画以外、全データが変更前と一致。

## lr-portal：ソース・素材・生成ページ

- `README.md`
- `assets/lr-hikitsugi.png`
- `assets/lr-nyuukai-talk.png`
- `basics/hikitsugi.html`
- `basics/index.html`
- `basics/lesson-guide.html`
- `basics/lesson.html`
- `basics/nyuukai-talk.html`
- `basics/taiken-taio.html`
- `basics/tasks.html`
- `content/heading-proposals.json`
- `content/headings-review-body.html`
- `content/hikitsugi-body.html`
- `content/learning-catalog.json`
- `content/nyuukai-talk-body.html`
- `content/taiken-taio-body.html`
- `docs/learning-phase1.md`
- `docs/portal-spec.md`
- `docs/review/two-video-addition-files.md`
- `docs/review/video-headings-current.md`
- `docs/review/video-verification-current.json`
- `new/headings-review.html`
- `scripts/build-heading-review.mjs`
- `scripts/build-learning.mjs`
- `scripts/build-v2.mjs`
- `scripts/preview.mjs`
- `tests/eighteen-videos.test.mjs`
- `tests/new-videos.test.mjs`
- `videos/lr-hikitsugi.mp4`
- `videos/lr-nyuukai-talk.mp4`

## v2/：ローカルorigin/mainの配信ファイルから変化するファイル

最新リモートの取得はしていない。公開前に最新mainと再照合する。今回、v2全体をソースから生成したため、開発ブランチ上はv2全体が新規ファイルになる。媒体の既存18本は同一バイトでコピー。

- `v2/assets/lr-hikitsugi.png`
- `v2/assets/lr-nyuukai-talk.png`
- `v2/basics/checkin.html`
- `v2/basics/doga-teishutsu.html`
- `v2/basics/furikae.html`
- `v2/basics/furiotoshi.html`
- `v2/basics/hikitsugi.html`
- `v2/basics/index.html`
- `v2/basics/kadaikyoku.html`
- `v2/basics/kaisu.html`
- `v2/basics/lesson-examples.html`
- `v2/basics/lesson-flow.html`
- `v2/basics/lesson-guide.html`
- `v2/basics/lesson-mae.html`
- `v2/basics/lesson-naiyo1.html`
- `v2/basics/lesson-naiyo2.html`
- `v2/basics/lesson-tojitsu.html`
- `v2/basics/lesson.html`
- `v2/basics/lineworks-invite.html`
- `v2/basics/lineworks-setup.html`
- `v2/basics/nippo-taiken.html`
- `v2/basics/nyuukai-talk.html`
- `v2/basics/ryokin.html`
- `v2/basics/student.html`
- `v2/basics/taikai.html`
- `v2/basics/taiken-taio.html`
- `v2/basics/tasks.html`
- `v2/faq/faq-data.json`
- `v2/faq/faq-refresh.css`
- `v2/faq/index.html`
- `v2/new/after-lesson.html`
- `v2/new/apply.html`
- `v2/new/faq.html`
- `v2/new/headings-review.html`
- `v2/new/index.html`
- `v2/new/manuals.html`
- `v2/videos/lr-hikitsugi.mp4`
- `v2/videos/lr-nyuukai-talk.mp4`

## lr-faq

- `docs/handover-video-link.md`
- `faq-data.json`
- `index.html`

## 共通記録

- スプレッドシート：開発日報 A136:G136
- Obsidian：開発/Lr 講師ポータル.md（構成・入口のみ更新）

公開対象と実際の20ファイルは docs/releases/2026-12-23-two-videos.md を参照。開発版の全ファイルをそのままmainへコピーせず、既存本番から承認済み差分だけ反映した。
