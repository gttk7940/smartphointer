// 開発サーバー（npm run dev）では、手元のシグナリングサーバーを使う
export const getSignalingUrl = (): string =>
  import.meta.env.DEV ? 'ws://localhost:8080' : import.meta.env.VITE_SIGNALING_URL
