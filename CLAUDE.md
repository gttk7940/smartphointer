# CLAUDE.md

このファイルは Claude Code 用の作業ガイドであり、プロダクト仕様と実装情報を一本化したものです。使い方は `README.md` を参照。

## アプリの概要

本アプリは Web アプリであり、スマホと PC を使いレーザーポインター機能を提供する。
スマホをレーザーポインターとして使うことが技術的に可能かの PoC が目的である。5 × 5 早押しのゲームは、動作確認のために作った。
依存ライブラリと実装はできるだけ最小限・シンプルに保つ。

## 技術スタック

- 全体
    - TypeScript
- アプリ（モニターアプリ・コントローラーアプリ）
    - React 19
    - Vite
    - SPA
    - GitHub Pages（ホスティング）
    - WebRTC
        - スマホ -> PC にジャイロセンサーなどの値を送信する
    - Chakra UI v3
        - UI コンポーネントライブラリ。QR コード表示（QrCode コンポーネント）も含む
    - react-icons
        - アイコン。Chakra UI v3 が推奨するもので、見た目をそろえるため Lucide のセット（`react-icons/lu`）だけを使う
- シグナリングサーバー
    - Google Cloud Run
    - WebSocket
        - WebRTC の接続確立のためのシグナリングに使う
        - Node.js

## ユーザーのフロー

1. モニターアプリを PC で開く
2. スマホでカメラを開き、モニターアプリに表示された QR コードを読み取るとコントローラーアプリが起動し、モニターアプリと P2P 通信を開始する
3. コントローラーアプリの「センサーの使用を許可」を押すと、ユーザーにジャイロセンサーの使用許可を求める
4. 許可されると、コントローラーに「モニターの左上端を指しています」「モニターの右下端を指しています」ボタンが 1 画面ずつ順に表示される。スマホをモニターアプリ画面の左上端／右下端に向けた状態でそれぞれを押すと、ジャイロセンサーが較正される
5. 較正が終わると完了画面になる。スマホを動かしてポインターを合わせ、「クリック」ボタンを押すと、モニターアプリのポインターの位置にある要素（ヘッダーのメニューなど）がクリックされる
6. どちらかのメニューで「接続を切る」を選ぶと、P2P 通信を切断できる。切断後、モニターアプリには再び QR コードが表示され、同じ QR コードで新しく接続できる。コントローラーアプリには「接続されていません」の画面が表示される

## 仕様

### シグナリングサーバー

モニターアプリとコントローラーアプリの P2P 通信を確立する。接続の仕様（ルーム上限、メッセージの上限、許可する Origin）は README の「シグナリングサーバー仕様」を参照。

### モニターアプリ

- P2P 通信が開始していない場合、P2P 通信を開始するための QR コードが表示される
- P2P 通信が開始すると QR コードは消え、ゲームのホーム画面が表示される
- 5 × 5 早押し: 5 × 5 のマスに数字が出て、5 から 1 秒ごとに 1 ずつ減る。0 になる前にクリックして消すと 1 点。0 になるとゲームオーバー。数字が出る間隔は、時間がたつほど短くなる。説明ダイアログの「スタート」で始まり（「ホームにもどる」でやめられる）、ゲームオーバーのダイアログから「もう一度あそぶ」「ホームにもどる」を選べる
- ヘッダーのメニュー: 「使い方」「接続を切る」（接続中だけ表示する。選ぶと確認ダイアログを出す）

### コントローラーアプリ

- 画面は次の順に切り替わる
    1. センサーの許可（「センサーの使用を許可」ボタン）
    2. 位置調整 1/2（「モニターの左上端を指しています」ボタン）
    3. 位置調整 2/2（「モニターの右下端を指しています」ボタン）
    4. 調整完了
    - 接続していないとき（接続が確立するまでの間、切断後、URL を直接開いたとき）は「接続されていません」の画面になる
- ヘッダーのメニュー: 「使い方」「位置の調整をやり直す」（センサーの許可後のみ。選ぶと 2 に戻る）「接続を切る」（接続中だけ表示する。選ぶと確認ダイアログを出す）
- ジャイロセンサーには DeviceOrientationEvent を使う
    - https://developer.mozilla.org/ja/docs/Web/API/DeviceOrientationEvent

## リポジトリ構成

モノレポ風の 2 ワークスペース構成（npm workspaces は未使用、各ディレクトリが独立した npm プロジェクト）。

```
smartphointer/
├── CLAUDE.md                  本ファイル（仕様 + 実装ガイド）
├── README.md                  使い方
├── docs/screenshots/          README に載せる画面のスクリーンショット
├── .github/workflows/deploy.yml  main への push で apps を GitHub Pages へ自動デプロイ
├── .github/workflows/check.yml   PR ごとに apps の lint・build と server の build を実行
├── apps/                      モニター・コントローラーを兼ねる SPA（Vite + React 19）
│   ├── src/
│   │   ├── main.tsx           エントリ（ChakraProvider でラップ）
│   │   ├── components/
│   │   │   ├── App.tsx        react-device-detect の isMobile で Monitor/Controller を切替
│   │   │   ├── common/
│   │   │   │   ├── AppHeader.tsx  アプリ名・接続状態・メニュー。「位置の調整をやり直す」「接続を切る」は、呼び出し側が関数を渡したときだけ表示する
│   │   │   │   ├── HowToUseDialog.tsx 「使い方」ダイアログ。手順は PC とスマホで共通
│   │   │   │   └── DisconnectDialog.tsx 「接続を切る」を選んだときの確認ダイアログ。文言は PC とスマホで共通
│   │   │   ├── controller/    スマホ側。Controller.tsx が状態を持ち、表示する画面を出し分ける
│   │   │   │   ├── Controller.tsx    センサー・キャリブ・WebRTC の状態を持ち、position を送信
│   │   │   │   ├── SensorPermissionGuide.tsx センサーの許可を案内
│   │   │   │   ├── CalibrationGuide.tsx      位置調整（左上端 / 右下端）を案内
│   │   │   │   ├── Clicker.tsx               調整完了後の操作画面。「クリック」ボタンを押した・離したことを送る
│   │   │   │   └── NotConnectedGuide.tsx     接続していないときに、QR コードを読み取るよう案内する
│   │   │   └── monitor/       PC 側。Monitor.tsx が状態を持ち、表示する画面を出し分ける
│   │   │       ├── Monitor.tsx       WebRTC initiator。受信した位置・押している状態・ポインターの下のボタンを PointerLayer に渡し、ボタンを離したときに位置の要素へ click を送り、クリック音を鳴らす
│   │   │       ├── QrCodeGuide.tsx   接続前に QR コードを表示し、読み取るよう案内
│   │   │       ├── ReloadGuide.tsx   スマホを待つ間にシグナリングの WebSocket が切れたとき、QR コードの代わりに出し、再読み込みを促す
│   │   │       ├── PointerLayer.tsx  接続中、画面全体の前面にポインター（SVG）を重ねて表示する層。押している間は波紋つきの画像にフェードで切り替える。Monitor が受信時に決めたポインターの下のボタンに data-hover を付け、マウスのホバーと同じ見た目にする
│   │   │       └── quickPress/   5 × 5 早押しのコンポーネント
│   │   │           ├── QuickPressMenu.tsx 接続後のホーム画面。早押しを選ぶと早押しの画面に切り替える（切断で消えるので、次の接続はホームから始まる）
│   │   │           ├── QuickPress.tsx    5 × 5 早押しの画面。盤面（QuickPressBoard）・スコア・ダイアログを組み合わせる
│   │   │           ├── QuickPressBoard.tsx 5 × 5 のマス
│   │   │           └── QuickPressScoreboard.tsx / QuickPressIntroDialog.tsx / QuickPressGameOverDialog.tsx  スコア表示と、説明（数字の色の見本つき）・ゲームオーバーのダイアログ
│   │   ├── assets/            画像（SVG）とクリック音（click.mp3、自作）
│   │   ├── domain/
│   │   │   ├── controllerMessage.ts スマホからモニターへ送るメッセージの型（pointer / press）
│   │   │   ├── pointer.ts     PointerPosition（画面の比率）, PointerCalibration, toPointerPosition（角度の最短経路補間）
│   │   │   ├── quickPress.ts  早押しのマスの数、数字の減り方と色、数字が出る間隔、数字を出すマスの選び方
│   │   │   └── signaling.ts   getSignalingUrl()（開発サーバーなら ws://localhost:8080、それ以外は VITE_SIGNALING_URL）
│   │   └── hooks/
│   │       ├── useRoomId.ts   URL の ?room=... を取得。PC 用の useOrCreateRoomId は、無ければ UUID を作る
│   │       ├── useDeviceOrientation.ts deviceorientation event の購読（alpha と beta を返す）＋ iOS の requestPermission 対応
│   │       ├── usePointer.ts  topLeft → bottomRight → done の順でキャリブ
│   │       ├── useQuickPress.ts 5 × 5 早押しの状態。各マスの残りミリ秒を配列で持ち、useState と setInterval で 100 ミリ秒ごとに減らす
│   │       └── useWebRtcDataChannel.ts WebSocket によるシグナリングと RTCPeerConnection を 1 つの effect で管理する。切断されると、PC 側は接続をやり直して次のスマホを待つ
│   ├── .env.local             VITE_SIGNALING_URL（git ignore 済み）
│   └── vite.config.ts         base: '/smartphointer/'（GitHub Pages 用）
└── server/                    シグナリングサーバー（Cloud Run 上の WebSocketServer）
    └── src/index.ts           1 ルーム最大 2 接続。受信メッセージはルーム内の他方へ broadcast。接続元の Origin は GitHub Pages と localhost だけ許可。
```

## 通信フロー（実装目線）

1. Monitor が `?room=<UUID>` 付きの自身の URL を QR 化して表示
2. スマホで QR を読み取ると同じ URL の Controller が起動
3. 双方が同じ `roomId` で WebSocket（シグナリング）に接続
4. 接続後すぐ `{type:'ready'}` を送信。両者が `ready` を受け取ると Initiator（Monitor）が offer を作成
5. offer/answer/candidate を WebSocket 経由で交換し RTCDataChannel `controller` を確立
6. `onopen` で WebSocket は閉じる。以降 Controller → Monitor へ `{type:'pointer', payload:{x,y}}` と `{type:'press', payload:{isPressed}}` を流す。Monitor は押していた状態から離されたときに、クリック音を鳴らし、ポインターの位置の要素へ click イベントを送る
7. ジャイロ値 (alpha, beta) は `usePointer` でキャリブ範囲（topLeft/bottomRight）を画面の比率（左上 0、右下 1）に変換 → Monitor の PointerLayer へ

## 既知の特性・注意点

- **iOS の DeviceOrientationEvent**: ユーザー操作起点の `requestPermission()` が必要。`useDeviceOrientation` で対応済み。許可拒否時は `window.alert`。
- **再接続**: 切断されると、PC（Monitor）は同じ roomId のまま接続をやり直し、次のスマホを待つ。接続の途中で別のスマホが来たときや、相手のスリープや電波切れで通信が途絶え ICE が failed になったときも同じ。スマホ（Controller）は自動では繋ぎ直さず「接続されていません」の画面になるので、QR コードを読み取り直して繋ぐ。
- **待ち時間の上限**: Cloud Run は WebSocket をリクエストのタイムアウト（既定の 5 分のまま）で切る。PC が QR コードを出したまま 5 分たつとスマホがつながらなくなるので、PC は ReloadGuide で再読み込みを促す。サーバー代を抑えるため、タイムアウトの延長や自動のつなぎ直しはしない（ユーザー判断）。
- **TURN サーバーなし**: STUN だけを使うので、機器どうしが直接通信できないネットワークの組み合わせでは接続できない（Issue #36 は未対応）。
- **押したまま切断されたとき**: PC は「押している状態」を残すので、次の接続の直後は、ポインターが押した見た目で出る。スマホを動かして押して離せば直る（未対応）。
- **サーバーの制限**: ルーム上限・メッセージの上限・Origin は README の「シグナリングサーバー仕様」のとおり。配信元のドメインを変えたら `server/src/index.ts` の Origin も直して再デプロイする。
- **クリック音**: ブラウザの自動再生の制限で、PC のページを一度も操作（マウスのクリックなど）していないと、音が鳴らないことがある（未対応）。
- **`react-device-detect`** で Monitor/Controller を切替えているため、PC で開きたいのに iPad 等の判定で Controller になることがある。デバッグ時は端末判定を意識する。

## 編集を始める前に

- 仕様・運用ともに本ファイル、使い方は README.md。情報源を二重化しない。
- ドキュメントだけを根拠にせず、コードと CI 設定を読んで実装と乖離していないか確認する。
- バグ修正・リファクタを始める前にユーザーの承認を取る。

## 規約

- 基本的にコードコメントは Why not だけを書き、実装の言い換えは書かない。
- コンポーネントは 1 ファイルに 1 つだけ export し、ファイル名とコンポーネント名をそろえる
- 画面の文言は「モニター」と書き、カタカナ語の語末 -er / -or / -ar は長音「ー」を付ける（サーバー、ユーザー、ポインター）
- UI は Chakra UI の部品とトークンを使い、スタイルのベタ書きは基本しない
- `useEffect` は、接続・タイマー・DOM など React の外との同期だけに使う。値の計算や状態の更新は、描画中やイベントハンドラーで行う
- 実装はシンプルさを優先する。Issue は「困る頻度」と「足すコードの量・難しさ」で本当に対応するかを判断し、見合わなければ理由を書いて見送る（not planned でクローズ）
- コミットメッセージ、PR のタイトルと説明は日本語で書く。PR で Issue を直すときは、本文に「Closes #番号」を書く
