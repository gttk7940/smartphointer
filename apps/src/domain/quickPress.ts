export const gridSize = 5

// マスに出た数字は 5 から 1 秒ごとに 1 ずつ減り、0 になるとゲームオーバー
const startCount = 5

export const countAt = (appearedAt: number, now: number) =>
  Math.max(startCount - Math.floor((now - appearedAt) / 1000), 0)

// 数字が出る間隔は時間がたつほど短くなる。30 秒で半分になる
export const appearIntervalAt = (elapsed: number) => 1500 / (1 + elapsed / 30000)
