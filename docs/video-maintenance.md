# 動画の追加・差し替え・廃止

編集正本はcontent/learning-catalog.json。生成台帳・Desktop台帳は編集しない。採番はCodexが担当する。以下はCodexが実行するローカル操作。公開とAI案内の有効化は承認された範囲だけ別途行う。

## 共通検証

```sh
node scripts/validate-video-ids.mjs --baseline HEAD
node scripts/export-video-ids.mjs
node scripts/export-video-ids.mjs --check
node scripts/build-learning.mjs
node --test tests/*.test.mjs
git diff --check
```

--baseline HEADは未コミット変更と直前コミットを比較する。コミット後のCI/レビューでは変更前のコミットを明示する（例 --baseline <作業開始時SHA>）。比較対象を省略した場合もHEADを読む。読み込みに失敗したら停止し、履歴検査を黙ってスキップしない。予約・廃止・中止を含む前版レコードの消失、番号の変更/別教材への割当、廃止/中止の復活を拒否する。

## 新規制作

1. git fetchで最新状態を確認し、他作業を上書きせず差分を確認。接頭辞・教材ID・目的・根拠・公開範囲を確定する。
2. 次の採番をプレビュー（ファイルは変えない）。

```sh
node scripts/reserve-video-id.mjs LES new-learning-id
```

3. 内容を確認して予約保存。ロック付きで同時採番を防止する。別の手動編集者/チャットがいる場合は予約コミットを共有して着手順を調整する。

```sh
node scripts/reserve-video-id.mjs LES new-learning-id --write
node scripts/export-video-ids.mjs
```

4. 予約のコミットを記録し、制作AIへ正式な制作指示書と予約済みID・固定名・revisionを渡す。
5. 納品確認後、予約レコードを同じvideo_idとidのままthemes（または承認されたstandaloneVideos）へ移す。topic_ids=[]、revision=1、AI案内は原則false。duration_secondsは実測、media_sha256は実ファイルのSHA256。掲載・対象者・権限・必要時条件は承認内容を設定する。
6. 本文・見出し・ポスター・操作先・URLを登録して共通検証、ローカル確認、承認後に公開する。新規カテゴリや接頭辞は勝手に作らない。

## 差し替え

同じ教材の更新はvideo_id・id・video・detail_pageを固定し、revisionを1増やす。Desktop納品はID/r002など版フォルダで分け、同じ固定名のMP4を受け取る。media_sha256、実尺duration_secondsと表示用duration、必要ならポスターと検証記録を更新する。本文/見出し/topic/AI許可は変更承認があるものだけ更新。実ファイルの改訂とrevisionの増加をバリデータで照合し、固定URLのキャッシュ更新も公開時に確認する。

## 廃止・中止

廃止はレコードを残してstatus=retired、ready=false、retiredAt（YYYY-MM-DD）、reason、必要ならreplacement_video_idを設定する。AI案内はfalse。生成ページは動画を載せない終了案内へ置き換え、後継があれば案内する。連携データのURLはnullになる。公開済みMP4そのものの撤去・アクセス制限は別途確認する。基本システムを廃止する場合、体験者向けguide/nyuukai.htmlなど共通MP4利用先も個別に確認する。

制作中止はvideoIdReservationsのstatusをcancelledにして残す。番号を削除・穴埋め・他用途転用しない。取り消した企画を再度始める場合は新規番号を予約する。

## 掲載と権限

既存readyを再利用し、portal_listedは自動導出する。protected/unpublishedは将来の記述欄であり、メタデータ変更だけで公開MP4が非公開になることはない。現在の生成/検証は非publicの掲載を拒否する。認証・保護配信を用意してから運用を変更する。
