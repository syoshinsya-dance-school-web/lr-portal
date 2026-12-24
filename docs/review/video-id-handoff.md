# 動画管理ID導入：開発完了・次回への引き継ぎ

富田の最終確認により、今回の仕様を確定する。共有先は既存lr-portalリポジトリの開発ブランチcodex/new-portal-development。本番mainへの反映・GitHub Pages公開・AI接続はこの作業に含めない。

## 完了した範囲

- 20本の動画番号を実装。既存教材ID・URL・表示順を維持。
- 正本はcontent/learning-catalog.json。Markdown台帳とAI向けJSONを自動生成。
- 複数topic_ids、対象者、公開範囲、掲載状態、AI案内可否、必要時条件を管理。
- topic_idsは全件[]、AI案内は全件false。LINE AI/D1に未接続。
- 廃止/中止番号の再利用拒否、差し替え時のrevision更新を検証。
- 全34テスト中33成功、旧配備専用1件は対象外。失敗0。既存133ファイルの一致を確認。push前に番号検証・生成物一致・差分チェックを再確認。

## 次回の担当と入口

富田＋Codexが内容・配置・公開判断と採番を担当。動画制作AIは正式指示書に従って制作・納品する。新規は番号を予約してから制作へ渡し、納品後に検証・ローカル確認・承認範囲の公開へ進む。差し替えは固定ID/URLを維持してrevisionを増やす。

- 正式制作・納品指示書：../video-production-delivery.md
- 追加・差し替え操作：../video-maintenance.md
- 自動台帳：../generated/video-id-ledger.md
- 連携データ：../../content/generated/video_ids.json
- LINE AI開発チャットへの連携仕様：../line-ai-video-contract.md
- 実装・検証結果：video-id-implementation.md

LINE AI側が共通topic_idを確定したら、富田から依頼を受けて紐付ける。Codex/制作AIが独自採番・推測で設定しない。AI案内を有効にする場合も対象者・掲載状態・公開範囲・必要時条件を確認する。実際の保護配信は別途設計が必要で、対象者ラベルだけで閲覧を制限したことにはならない。

## Git記録

- 2a0883c：既存20本版のソースと承認済み設計の基準。
- 0e181b9：動画管理番号・履歴検証・AI連携データの実装。
- 7bd9c2c：生成台帳の末尾整形。
- この文書とREADMEの更新：仕様確定・開発ブランチ共有の記録。

本番mainは今回変更しない。別作業のdocs/production-cutover-2026-12-17.mdは未追跡のまま除外する。開発ブランチから本番への一括マージや公開は、今回のpush承認に含めない。
