# 動画管理番号の追加設計（承認済み・実装仕様）

状態：承認済み。ローカル実装・検証対象。本番公開・LINE AI/D1接続は今回行わない。初期案20件を現行の19教材＋基本システム1本とファイル名で照合し、欠落・重複なし。

## IDの役割

| フィールド | 用途 | 変更方針 |
|---|---|---|
| id | 既存教材ID。URL・本文ファイル・生成処理が参照 | 維持 |
| video_id | 人が伝え、AIが動画を特定する番号 | 一度確定したら維持・再利用禁止 |
| topic_ids | LINE AI側で確定する共通ルールIDの配列 | 複数対応。未確定なら空配列 |
| revision | 動画の改訂番号（1から単調増加） | 差し替え時に増やす |
| status | reserved / published / retired のライフサイクル | retiredは削除せず保存 |

FAQ ID（例 5-1）・教材ID・動画番号・topic_idは別の識別子。topic_idを動画番号やFAQ IDから推測・自動生成しない。1動画に複数topic、1topicに複数動画を許す。topic_idsが空でも視聴・掲載を妨げない。

## 正式な管理場所

編集する正本は content/learning-catalog.json に統一する。

- 既存 themes 19件に video_id / topic_ids / revision / status を追加。既存の id・title・category・group・配信パス・表示順は維持する。
- 例：checkin は id="checkin", video_id="DAY-01", topic_ids=[], revision=1, status="published"。revision=1は管理導入時の基準版で、過去に差し替えた回数を意味しない。
- 基本システムは通常教材に混ぜず、新設 standaloneVideos に id="system-guide", video_id="SYS-01", topic_ids=[], revision=1, status="published" と現行の動画・ポスターパスを登録。バナー再生処理もここを参照させる。基本システムの詳細ページ・要点は新設しない。
- retiredになった動画も同じ配列から削除しない。ready=falseとし、retiredAt・reason・replacement_video_id（あれば）を残す。番号と既存URLの扱いは別管理し、廃止URLから後継へ案内できる形を検討する。
- 新規採番の予約はトップレベル videoIdReservations に保存。予約番号を別動画へ転用しない。着手中止もcancelledとして残す。正式登録時だけ同じ番号の予約を教材レコードへ移す。
- video_ids.json と人向けMarkdown台帳は正本から生成する読み取り専用の出力にする。両方を手で更新しない。初期資料は docs/archive/video-id-initial-proposal/ に固定保存済み。
- 日報はスプレッドシート、全体図はObsidian、仕様・採番・確定コードはrepoという既存の分担を維持する。

## 管理番号

SYS / DAY / SET / LES / Q / OUT と初期20件の番号を採用する。接頭辞は採番時の系統であり、現在の表示カテゴリではない。SETはtasks内、OUTもtasks内の必要時入口のまま。後でカテゴリ移動しても番号は変えない。番号順に画面を並べ替えない。

初期導入完了後の次候補は SYS-02 / DAY-05 / SET-03 / LES-09 / Q-05 / OUT-02。ただし制作AIは独断で使用せず、Codexが最新正本・予約・廃止を照合して予約する。空き番号を埋めず、既発行・予約・廃止・中止を含む最大値+1。2桁は最小幅で100以上も許す。新しい接頭辞は富田確認後に追加する。

複数AIが同時制作する場合、採番はCodexへ一本化。予約保存前に最新正本と並行変更を確認し、番号の一意性を検査する。同じ番号を複数制作AIへ渡さない。

## 初期案の訂正

- LES-08・OUT-01は2026-12-23に本番公開済み。「確認待ち」の記載は履歴として扱う。
- 差し替えでもファイル名を変えず、管理番号・教材ID・公開ページURL・配信用MP4のパスを維持する。納品フォルダとrevisionで版を区別し、公開時はキャッシュ更新を考慮する。
- 台帳の略称で現行の画面タイトルを書き換えない。「グループLINE」の呼称は現行のLINE WORKS手順と合わせ、制作AIが新たなルールを作らない。
- カルテ指標と推薦動画の対応は企画の参考案。数値だけで原因・正式ルールを確定せず、今回の台帳導入でAIの推薦ロジックを有効化しない。

## 実装するファイル・検証

1. content/learning-catalog.json：19教材へ追加、standaloneVideosと予約配列を追加。
2. scripts/validate-video-ids.mjs：全配列を横断し、番号の重複・形式・既存教材ID維持・topic_idsの型/重複・状態/readyの整合・参照先を検査。前版との比較で番号の変更/削除/別教材への再割当を拒否する。現在のJSONだけの検査で非再利用を保証したことにしない。
3. scripts/export-video-ids.mjs：content/generated/video_ids.json と docs/generated/video-id-ledger.md を生成。正式なtopic一覧を取得できた段階で存在チェックを追加。LINE AIやD1への書き込みは別作業。
4. scripts/build-learning.mjs：基本システムを正本参照に変更、published/readyを満たす動画だけ表示。廃止レコードで本数が増えないようにする。
5. tests/video-ids.test.mjs：現行20件との対応、複数/未確定topic、重複・廃止番号再利用拒否、基本システムの別管理、画面の順序/URL不変を検証。
6. docs/portal-spec.md / README.md：正本・採番担当・制作指示書への入口を明記。本仕様を現行ルールとして適用する。

主な影響は管理データと検証・出力生成。動画再生成、既存教材ID変更、既存URL変更、画面への番号表示、並べ替えは不要。生成する本数は20本のまま。LINE AI向けの公開データ/URLが必要な場合は公開範囲・廃止動画の扱いを確認して実装する。

## 初期20件の対応（導入時の履歴。現在値は自動生成台帳を参照）

| video_id | 維持する教材ID | ファイル名 |
|---|---|---|
| SYS-01 | system-guide | lr-system-guide.mp4 |
| DAY-01 | checkin | lr-checkin.mp4 |
| DAY-02 | nippo-taiken | lr-nippo-taiken.mp4 |
| DAY-03 | doga-teishutsu | lr-doga-teishutsu.mp4 |
| DAY-04 | kadaikyoku | lr-kadaikyoku.mp4 |
| SET-01 | lineworks-setup | lr-lineworks-setup.mp4 |
| SET-02 | lineworks-invite | lr-lineworks-invite.mp4 |
| LES-01 | lesson-flow | lr-lesson-flow.mp4 |
| LES-02 | lesson-mae | lr-lesson-mae.mp4 |
| LES-03 | lesson-tojitsu | lr-lesson-tojitsu.mp4 |
| LES-04 | furiotoshi | lr-furiotoshi.mp4 |
| LES-05 | lesson-naiyo1 | lr-lesson-naiyo1.mp4 |
| LES-06 | lesson-naiyo2 | lr-lesson-naiyo2.mp4 |
| LES-07 | taiken-taio | lr-taiken-taio.mp4 |
| LES-08 | nyuukai-talk | lr-nyuukai-talk.mp4 |
| Q-01 | ryokin | lr-ryokin.mp4 |
| Q-02 | furikae | lr-furikae.mp4 |
| Q-03 | kaisu | lr-kaisu.mp4 |
| Q-04 | taikai | lr-taikai.mp4 |
| OUT-01 | hikitsugi | lr-hikitsugi.mp4 |

## 実装済みの拡張項目

schema_version=1。再生時間は既存MP4のffmpegメタデータから実測し duration_seconds に保存。media_sha256 は実ファイルと検証し、動画を差し替えた場合は前版よりrevisionを増やす。初期のrevision=1は既存動画を今回の管理基準版にしたもの。

audiences（対象者）、access.visibility / required_roles（公開範囲の記述）、ai_guidance.enabled / mode / contexts を追加。掲載状態は既存readyとstatusから導出し、portal_listedという重複した編集項目は置かない。今回はすべて公開媒体、20本のAI案内はfalse。OUT-01はcontext_only / instructor_handover。SYS-01は講師・体験者対象、ほか19本は講師対象。

メタデータによって認証や閲覧制限が実装されたことにはならない。非publicを掲載しようとすると検証/生成を止める。実際の保護配信と既公開ファイルの撤去は別途設計・確認が必要。台帳・連携JSONは現在ローカルのrepo内のみで、公開プレビューやv2配備へ自動コピーしない。

正式な制作指示書：video-production-delivery.md。連携仕様：line-ai-video-contract.md。追加・差し替え手順：video-maintenance.md。
