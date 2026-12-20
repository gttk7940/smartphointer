# smartphointer

スマホのジャイロセンサーを、PC の画面を指すレーザーポインターとして使えるかを確かめるための PoC（概念実証）です。スマホの向きを WebRTC で PC に送り、PC のブラウザの画面にポインターを重ねて表示します。ポインターを合わせてスマホのボタンを押すと、その位置のものをクリックできます。動作確認のために、5 × 5 早押しのゲームを作りました。

<img src="docs/screenshots/pc-game.png" alt="PC の画面。5 × 5 の盤面に数字が並び、ポインターが重なっている" width="640">

## 試してみる

公開ページ: https://gttk7940.github.io/smartphointer/

PC のブラウザと、ジャイロセンサーを使えるスマホを用意します。

1. PC で公開ページを開くと、QR コードが表示されます。
2. スマホのカメラで QR コードを読み取り、開いたページで「センサーの使用を許可」を押します。
3. 案内に従い、スマホの上部を PC の画面の左上端、右下端に向けて、それぞれボタンを押します（位置の調整）。
4. スマホを動かすと、PC の画面のポインターが動きます。「クリック」ボタンを押すと、ポインターの位置にあるものをクリックします。「5 × 5 早押し」を選ぶと、ポインターでクリックして遊べます（動作確認用のゲームです）。

つながらないときや、動きが遅いとき、音が鳴らないときは、次の点を確認してください。

- TURN サーバーを使っていないため、会社や学校のネットワークなど、機器どうしが直接通信できない環境では接続できないことがあります。PC とスマホを同じ Wi-Fi につなぐと、つながりやすくなることがあります
- PC で QR コードを表示したまま 5 分ほどたつと、スマホがつながらなくなります。PC に「接続の待ち時間が過ぎました」と出たら、再読み込みしてから読み取ってください
- しばらく使われていないと、サーバーの起動に数秒かかり、最初の接続が遅れることがあります
- クリックしたときに PC から音が鳴ります。ブラウザの制限で、PC のページを一度もマウスで操作していないと鳴らないことがあります。その場合は、PC のページのどこかを一度クリックしてください
- iPad などのタブレットは、PC ではなくスマホ側として扱われることがあります

## 仕組みと構成

PC とスマホは WebRTC で直接つながり、ジャイロセンサーの値は PC に直接届きます。サーバーは、つなぐための情報を相手に渡すだけ（シグナリング）で、値は通りません。

- `apps/` モニター・コントローラー兼用 SPA（Vite + React 19 + Chakra UI v3）。GitHub Pages で公開
- `server/` シグナリング用 WebSocket サーバー（Node.js）。Cloud Run で動かす
- 仕様と実装メモは `CLAUDE.md`（Claude Code 向けの作業ガイドを兼ねる）

## ローカルで動かす

Node.js 20.19 以上（または 22.12 以上）が必要です。開発サーバー（`npm run dev`）の apps は、必ず `ws://localhost:8080` のサーバーにつなぐので、ローカルで試すときは server も起動します。ターミナルを 2 つ開き、それぞれで実行してください。

```
cd apps
npm install
npm run dev
```

```
cd server
npm install
npm run dev
```

ローカルの apps をスマホの実機で開くのはおすすめしません。ジャイロセンサーは HTTPS のページでしか使えず、server も、接続を許可しているのが公開ページと `localhost` だけだからです。スマホの実機で確かめるときは、公開ページを使ってください。

## スクリプト

**apps**（`apps/` 配下）
- `npm run dev` ローカル開発サーバー
- `npm run build` 型チェック + 本番ビルド（出力: `dist/`）
- `npm run preview` ビルド成果物をローカルでプレビュー（接続先は `VITE_SIGNALING_URL`。`apps/.env.local` に書く）
- `npm run lint` ESLint

**server**（`server/` 配下）
- `npm run dev` ローカル開発サーバーを起動（`:8080` で待ち受け、変更を自動反映）
- `npm run build` 本番ビルド（出力: `dist/`）
- `npm start` ビルド成果物を Node.js で起動
- `npm run deploy` Cloud Run へデプロイ（前提：`gcloud` CLI、`gcloud auth login` 済み、`smartphointer` プロジェクトへのアクセス権）

## デプロイ

PR ごとに、GitHub Actions（`.github/workflows/check.yml`）が apps の lint・build と server の build を確かめます。

**apps（GitHub Pages）** — main への push を契機に GitHub Actions（`.github/workflows/deploy.yml`）が自動でビルドと Pages へのアップロードを行います。ビルド時に GitHub Actions のリポジトリ Variables `VITE_SIGNALING_URL`（`wss://...`）が埋め込まれます。

**server（Cloud Run）** — `cd server && npm run deploy` を手動で実行します。デプロイ先: `smartphointer-signaling`（asia-northeast1, min 0 / max 1, 256Mi, 1 CPU）。URL が変わったら GitHub Actions Variables の `VITE_SIGNALING_URL` を更新し、apps を再デプロイしてください。

## シグナリングサーバー仕様

- 接続 URL: `ws://localhost:8080/?room=<id>` または `wss://<Cloud Run URL>/?room=<id>`
- 1 ルーム最大 2 接続まで（3 番目は `1008 'room is full'` で切断）
- 受信メッセージは同ルームの他方の接続へ転送
- 1 メッセージの上限は 64 KB（超えると `1009` で切断）
- 接続できるのは、Origin が `https://gttk7940.github.io` か `http://localhost`（ポートは問わない）のページだけ（それ以外は `1008 'origin not allowed'` で切断）

## 環境変数

- `VITE_SIGNALING_URL`: apps が使うシグナリング WebSocket URL。`apps/.env.local` または GitHub Actions Variables。開発サーバー（`npm run dev`）では無視され、`ws://localhost:8080` を使います。
- `PORT`: server の listen port（既定 8080。Cloud Run が自動で上書き）。
