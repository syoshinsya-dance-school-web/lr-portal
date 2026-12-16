# 新ポータル全体の社長確認用URL

https://syoshinsya-dance-school-web.github.io/lr-portal/review/president-20261216/

ユーザーの指示により、トップからLrの基本・今日やること・FAQ・申請関係・補助資料を確認できる構成で仮公開。マニュアル・資料は主要4タイルの下の横長カード。FAQには重複する資料ボタンを置かず、上下からポータルトップへ戻れる。

公開コミット94b23404f61d451f5ae02127b36febb3f52c55cd。既存mainのece152972c251867bd64dab911c840404fe32d96に確認用フォルダ74ファイルだけ追加。フォルダ外の全ツリーが不変であることを比較検査した。旧ポータルの本番ルートは変更していない。

動画18本・承認見出し51件・講師FAQ35件を含む固定スナップショット。動画は元ファイルとSHA256が一致する。FAQの未確定8件は従来文面＋確認待ち表示、ADD-03は未掲載。D1・顧客チャットの更新はしない。

再生成は node scripts/build-president-preview.mjs。元のnew/basics/assets/videosおよびlr-faqの確認用表示とfaq-data.jsonから作る。確認資料やGit・非公開設定は含めない。生成後に node --test tests/*.test.mjs で全リンクが確認用フォルダ内に解決することと、動画の一致を検証。

実行ボタンは既存の業務URLに進む。検証では実提出していない。Driveは既存共有権限のまま。

GitHub Pagesの一般公開URL。noindexは検索抑制であり閲覧制限ではない。今回は社長確認用の仮公開までで、正式切替は未実施。

旧FAQ単体プレビューURLの転送はlr-faq側の公開コミットd68bb8d31dd51a679cd75b0952ff4ea3ac61586c。旧入口index.htmlとmanuals.htmlだけ変更し、本番FAQやデータは不変。旧入口の質問ハッシュは新プレビュー内faq/へ引き継ぐ。
