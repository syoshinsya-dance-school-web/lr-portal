# ポータルの技術手順

表示・配置・運用の確定仕様は [portal-spec.md](portal-spec.md) を正本とする。元指示書・統合前の作業メモは [archive](archive/2026-11-28-original-briefs/README.md) に履歴保管している。

## ファイル構成

- `portal-data.json`：旧のカテゴリ/カード/支部切替設定。新側の実行先も再利用。
- `content/learning-catalog.json`：新3カテゴリ・納品済みテーマ・予告。
- `content/*-body.html`：確認済みの動画詳細本文。
- `scripts/build-learning.mjs`：静的HTML生成、パンくず・詳細型・基本システム共通プレイヤー部品。
- `new/`：新ポータルの入口・実行一覧・外部先への案内。
- `basics/`：Lrの基本・カテゴリ・動画詳細。
- `videos/`：固定名MP4。新旧から共通参照。
- `assets/`：CSS・再生/日報案内JS・動画ポスター。

## Codexが行うローカル確認

`node scripts/build-learning.mjs` でHTMLを生成し、`node --test tests/*.test.mjs` と `git diff --check` を実行する。`node scripts/preview.mjs` で `http://127.0.0.1:8794/lr-portal/` を開く。新トップは `/new/index.html`。

プレビューはGET/HEADとMP4 Rangeに対応し、サイトの必要な拡張子/パスだけを配信する。`.git` や `docs/` 等を配信しない。プレビュー停止時はCodexが起動し直す。localhostの待受けにネットワーク権限が必要な環境では必要範囲を申請する。

現行の9テストはカテゴリ地図/予告、生成ページのローカル素材・リンク解決、旧の廃止カード/並び順と残るカード、MP4範囲要求と非公開ファイル拒否、既存の支部別提出と切戻しを確認する。表示はスマホ幅でも確認する。

動画差し替えはファイル名とパスを維持し、実再生・所要時間・要点・料金や旧記載との一致を確認する。ポスターが変わる場合は同じパスへ更新。基本システムはクリックでdialog表示/再生、closeで停止する。日報の固定LIFFや署名entryを直接公開しない。

## 公開の境界

最終配信はGitHub Pages。公開ファイルの選別と現行mainとの差分確認を行い、承認された対象だけ反映する。新旧両方のローカルコードを一括pushすることを、旧だけの公開承認と同一視しない。Pagesの本番トップは `index.html`。

認証・動画受付・本人確認・承認・投稿は別repoの責務であり、この配備に含めない。公開画面の確認は無送信で行う。

## 旧だけを公開する配備

最新origin/mainを基点に別worktreeを作り、`node scripts/prepare-legacy-release.mjs <worktree>` で旧のindex/data、共有素材、3つの動画詳細、確定仕様/技術資料をコピーする。詳細の戻る/パンくずは旧トップにそろえる。新の `new/` とカテゴリ一覧/カテゴリページは配備対象外。ローカル新旧での共有素材は変えない。東京支部を含む最新の提出設定・コード・検査を保持する。

新ポータルは別のローカル試作として継続し、本番トップへの切替は別途判断する。公開前にはorigin/mainの進行、コピー対象、テスト、リンクと動画の範囲要求を確認する。

## 全18本版（2026-12-16）

`node scripts/build-learning.mjs` と `node scripts/build-heading-review.mjs` で新の本画面と見出し確認ページを生成する。確認資料は `/new/headings-review.html`。見出し案は確認資料だけに表示し、本画面の要点原文は維持する。旧への配備は停止したまま。

全18本の媒体照合・重複防止・グループ配置・実行先は `tests/eighteen-videos.test.mjs` で確認。新の実行先は `content/new-portal-data.json`。新旧の操作データを無断で混在させない。


## 承認見出しの画面適用・ブランド配色（2026-12-16）

17本×3＝51見出しを承認済みとして詳細ページへ適用。各見出しの直下に既存の要点本文を常時表示し、数値・期限・事務局への案内を省略しない。基本システムは動画のみのまま。確認資料も適用済みへ更新。

新画面は黄色を主役、ピンクを補助、白を本文・カードの土台にする。公式サイトの黄色 #fff05e、ピンク #f5a1c0 を参照し、黄色の主要ボタンには濃い文字を使用。新画面専用 assets/new-theme.css に限定し、旧・本番には反映しない。

## 現在の20本版・v2配備ファイル

`node scripts/build-learning.mjs`、`node scripts/build-heading-review.mjs`、`node scripts/build-v2.mjs` の順で生成。v2/には新ページ・素材・FAQを配置する。過去の社長確認スナップショットは再生成しない。現在の媒体検証は docs/review/video-verification-current.json、見出し確認は docs/review/video-headings-current.md。基本システム1＋詳細19本、見出し57件。テストは `node --test tests/*.test.mjs` とFAQ側の既存テストを実行する。プレビューはv2/にも対応し、FAQと動画のRange、資料非公開を確認する。

本番v2/FAQにある条件確認待ち8件の注意表示も配備生成時に保持する。FAQ元データの回答・IDは変更しない。
