# LINE AI開発チャット向け：Lr動画メタデータ連携仕様 v1

この文書を富田から202607_lr_opsの顧客AI・講師AI共通基盤の開発チャットへ渡す。今回、AI起動・他チャットへの送信・LINE API・D1接続は行っていない。

## 取得元・正本

編集正本：lr-portal/content/learning-catalog.json。
取得データ：lr-portal/content/generated/video_ids.json（UTF-8 JSON、schema_version=1）。
生成：node scripts/export-video-ids.mjs。
人向け：docs/generated/video-id-ledger.md。

現在は開発ブランチに保存する生成ファイルで、GitHub Pages上の取得エンドポイントは未設置。URLを推測してアクセスしない。将来の取得方式・更新通知・認証は別途合意する。現在の公開詳細ページURLはエクスポートに含まれるが、管理JSON自体を一般公開したことにはならない。

## フィールド

| 名前 | 型 | 意味 |
|---|---|---|
| video_id | string | 不変管理番号。連携上のキー |
| learning_id | string | 既存教材ID。不変 |
| topic_ids | string[] | LINE AI側で確定した共通ID。現在は全件[] |
| title | string | 現行ポータルの正式タイトル |
| audiences | string[] | instructor / trial_customer / customer |
| access | object | visibility: public / protected / unpublished、required_roles: string[] |
| duration_seconds | number | 完成MP4の秒数 |
| detail_page_url | string または null | 固定の詳細ページ。retiredはnull。SYS-01は動画バナーのあるLrの基本ページ |
| thumbnail_url | string または null | サムネイルURL。retiredはnull |
| revision | integer >=1 | 管理導入時1。動画差し替え時に増加 |
| status | string | published / retired |
| portal_listed | boolean | status=publishedかつ既存ready=trueから導出 |
| ai_guidance | object | enabled:boolean、mode:standard / context_only、contexts:string[] |

トップレベルはschema_version、policy、videos、reservations。予約・中止はvideosに混ぜずreservationsへvideo_id / learning_id / revision / status（reserved/cancelled）を出す。番号再利用を防ぐ情報であり、案内対象ではない。

## 案内の判定

必須項目が欠ける、未知schema/状態、データ取得失敗の場合は自動案内しない。enabledだけを見て許可しない。status=published、portal_listed=true、access.visibility=public、required_roles=[]、ai_guidance.enabled=true、利用者の対象区分がaudiencesに含まれることをすべて確認する。context_onlyではcontextsのいずれかに合う明示的な状況も必要。

現時点は20本すべてenabled=false。OUT-01はmode=context_only、contexts=["instructor_handover"]。この状況ラベルはtopic_idではなく、講師の引き継ぎ時に限る案内条件。引き継ぎの状況を利用者の属性や退会率だけで推測して案内しない。

将来、protectedを案内する場合は共通基盤の認証・権限判定と保護配信を先に実装する。現状の判定関数canGuideはprotectedを一律拒否する。audiencesは対象者の記述であり、本人確認やアクセス制御ではない。

空のtopic_idsからAIが独自のIDを作らない。空配列を「全topicに一致」と扱わない。共通topicの正本はLINE AI側。確定後に複数紐付けをポータル正本へ反映する。1topic→複数動画、1動画→複数topicを許す。動画データは正式な回答ルールの正本や、顧客への公開承認の代わりにはならない。

## 更新・整合

キーはvideo_id、教材参照にはlearning_id。ファイル名や表示順を識別キーにしない。JSONを一括取得してスキーマ・重複・状態を検証後、スナップショット全体として取り込む。失敗したデータで既存データを空に上書きしない。廃止情報は削除せず反映し、予約・中止は候補から除外する。改訂検知にはrevision、ファイル整合検証にはポータル側のmedia_sha256を使用する。

このデータには視聴履歴・講師カルテ・個人情報を含まない。カルテ連携や自動推薦、AI案内許可の有効化は今回の実装外。
