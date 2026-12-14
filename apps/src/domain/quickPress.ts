export const gridSize = 5

// マスに出た数字は 5 から 1 秒ごとに 1 ずつ減り、0 になるとゲームオーバー
export const startCount = 5
const countStep = 1000

// 数字の色。0 に近づくほど赤くして、急ぐべきマスを目立たせる
export const countColors = ['red.600', 'orange.600', 'yellow.600', 'yellow.500', 'green.500', 'green.600']

export const countAt = (appearedAt: number, now: number) =>
  Math.max(startCount - Math.floor((now - appearedAt) / countStep), 0)

// 数字が出る間隔は時間がたつほど短くなる。30 秒で半分になる
export const appearIntervalAt = (elapsed: number) => 1500 / (1 + elapsed / 30000)
