# 動画管理IDの実装・検証記録（2026-12-24）

富田が動画ID体系・採番・納品ルールと実装方法を承認。対象者・公開範囲・掲載状態・AI案内可否・必要時条件を追加し、ローカル実装した。本番公開・push・LINE AI/D1接続は未実施。

## 結果

既存20本（themes19＋standaloneVideos1）へvideo_idを追加。SYS1 / DAY4 / SET2 / LES8 / Q4 / OUT1。既存教材ID・ファイル名・URL・タイトル・表示順は維持。topic_idsは全件[]、revision=1は管理導入時の基準版。再生秒数は既存MP4のffmpegメタデータを確認し、SHA256で実ファイルと照合。

readyを掲載判定に再利用。公開状態status、audiences、access、ai_guidanceは役割を分ける。全20本のAI案内はfalse。OUT-01だけcontext_only / instructor_handover。公開動画に新たな認証・閲覧制限を掛けたものではない。

正本はcontent/learning-catalog.json。自動生成JSONとMarkdownは編集しない。Desktopの初期資料は原文の履歴として保管。今後は番号予約後に制作AIへ渡し、差し替えは固定ID/パスを維持してrevisionを増やす。

## 検証

- node scripts/validate-video-ids.mjs --baseline 2a0883c：20件成功。初期案の採番は基準コミット内のアーカイブから読み込み、作業ファイルで改ざんした対応表を基準にしない。
- node scripts/export-video-ids.mjs --check --baseline 2a0883c：20件の生成物一致。
- node scripts/reserve-video-id.mjs LES next-lesson-example：LES-09をpreview_onlyで確認。予約レコードは追加していない。
- node --test tests/*.test.mjs：34件中33成功、1件は旧専用配備テストのため既定で対象外。新規11件を含む。失敗0。
- git diff --check：成功。
- 生成処理の更新前後でbasics/new/v2/動画等の133ファイルのSHA256が一致。画面・媒体・公開先は変更していない。
- バリデーションは重複・不正形式・教材ID変更・番号変更/再利用・廃止/中止番号の復活・固定URL変更・revision逆行・改訂なし差し替え・不正topic・不正AI許可を拒否するケースを確認。

履歴比較は未コミット作業ではHEAD、コミット後は作業開始時のSHA（今回2a0883c）を指定する。過去レコードを単に消さず、廃止/中止として残す。将来のtopic ID存在確認はLINE AI側の正式一覧が確定してから追加する。

## 成果物

- 台帳：docs/generated/video-id-ledger.md
- AI連携用JSON：content/generated/video_ids.json
- 正式制作指示書：docs/video-production-delivery.md
- LINE AI開発側への仕様書：docs/line-ai-video-contract.md
- 次回の追加・差し替え：docs/video-maintenance.md
- 実装仕様：docs/video-id-design.md

現在はローカル生成データ。公開エンドポイント・D1・AI推薦処理は作成していない。対象者ラベルや公開範囲メタデータを認証の代わりに扱わない。今後の公開/保護配信・AI案内有効化は承認範囲を確認して別途実施する。

## 開発の区切り・引き継ぎ

富田の最終確認により仕様を確定。GitHub共有先はcodex/new-portal-development。0e181b9で実装、7bd9c2cで生成台帳の末尾整形を修正。20本版の基準コミット2a0883cを含む開発履歴を保持し、対象外の未コミットメモは含めない。本番main・GitHub Pagesは更新しない。今後は既存の制作/納品指示書に従って動画の追加・差し替えを継続し、topic_idはLINE AI側で確定後に富田の依頼で紐付ける。詳細はvideo-id-handoff.md。
