# 旅の家計簿 (Account book)

海外旅行の支出を外貨と日本円で記録するスマートフォン向けWebアプリです。
Claude Artifacts 版のデザイン・機能をそのまま Vercel で公開できる形に整理したプロジェクトです。

## 構成

```
index.html              画面の土台(フォント・PWA設定の読み込み)
assets/style.css        デザイン(色・余白・角丸などは :root の変数で管理)
assets/app.js           アプリ本体(旅行/支出/為替/データ管理)
api/rates.js            Vercelサーバーレス関数 GET /api/rates(ExchangeRate-APIの中継)
manifest.webmanifest    PWA設定(ホーム画面に追加)
icons/                  アプリアイコン
scripts/test-api.mjs    api/rates.js の動作確認
package.json / vercel.json
```

ビルド工程はありません(HTML/CSS/JavaScript をそのまま配信します)。
Artifacts 版が素のJavaScriptで作られているため、デザインと動作を変えないようそのまま移植しています。

## ローカルで起動する

Node.js 18 以上が必要です。

```bash
npm run dev        # = npx vercel dev (初回はVercelアカウントへのログインが求められます)
```

http://localhost:3000 を開きます。`/api/rates` も含めて本番と同じ動きになります。
Vercelにログインしたくない場合は `npx serve .` でも画面は確認できますが、`/api/rates` が無いため
為替の自動取得は「取得できませんでした」になります(手動レートは使えます)。

API関数の確認: `npm run test:api`

## 必要な設定

環境変数やAPIキーは不要です(ExchangeRate-API の Open Access は無料・キー不要)。
利用条件として、為替レート設定画面にある提供元の表記(exchangerate-api.com)を残してください。
レートは1日1回更新で、`/api/rates` は1時間キャッシュされます。

## GitHub にアップロードする

```bash
cd tabi-kakeibo
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<ユーザー名>/tabi-kakeibo.git   # GitHubで空のリポジトリを作成してURLを貼る
git push -u origin main
```

コマンドを使わない場合: GitHubで新規リポジトリを作成し、「uploading an existing file」から
このフォルダの**中身**(`index.html` や `api` フォルダなど)をドラッグ&ドロップします。

## Vercel で公開する

1. https://vercel.com にGitHubアカウントでログインします。
2. 「Add New… → Project」で、上のリポジトリを Import します。
3. 設定はすべて初期値のままで構いません(Framework Preset: Other / Build Command・Output Directory: 空欄)。
4. 「Deploy」を押します。完了すると `https://<プロジェクト名>.vercel.app` で公開されます。
5. 以降は GitHub に push するたびに自動で再デプロイされます。

## Artifacts 版からデータを引き継ぐ

ブラウザ内のデータはサイト(ドメイン)ごと・ブラウザごとに別々に保存されるため、
Vercel の新しいURLには自動では引き継がれません。次の手順で移します。

1. **Artifacts 版**(現在のアプリ)を開き、ホーム画面の下部「データのバックアップ・復元」→「すべてのデータ(バックアップ)」を押します。
2. ファイルが保存されます。保存されない場合は、表示されるテキストを「テキストをコピー」で控えてください。
3. **Vercel 版**を開き、同じ「データのバックアップ・復元」→「ファイルを選択」(またはテキストを貼り付け)で読み込みます。
4. 「上書き」を選ぶと、旅行・支出・為替レート設定がそのまま復元されます。支出ごとの登録時レートと日本円額は変わりません。

注意:
- iPhone では、Safari で開いたときと、ホーム画面に追加したアプリとでデータが別々です。普段使う方で読み込んでください。
- 復元の直前の状態は端末内に1世代だけ退避され、「直前の復元を取り消す」で戻せます。

## データ管理機能

- 旅行データ / 支出データ / すべて(旅行+支出+為替レート)を JSON で書き出し
- ファイル選択または貼り付けで読み込み。「統合」(同じIDは更新して追加)と「上書き」を選べます
- 壊れたデータ・形式違い・旅行に紐づかない支出は読み込まずに件数を表示します

## 今後の修正

- 色・余白・角丸: `assets/style.css` の `:root`
- 通貨の追加: `assets/app.js` 先頭の `CUR`(コード:[名称, 記号, 小数桁, 予備値])に1行追加
