export const gridSize = 5

// マスに出た数字は 5 から 1 秒ごとに 1 ずつ減り、0 になるとゲームオーバー
const initialCount = 5

export const countAt = (appearedAt: number, now: number) =>
  Math.max(initialCount - Math.floor((now - appearedAt) / 1000), 0)

// 数字が出る間隔は時間がたつほど短くなる。30 秒で半分になる
export const appearIntervalAt = (elapsed: number) => 1500 / (1 + elapsed / 30000)

export const isGameOver = (cells: (number | null)[], now: number) =>
  cells.some((appearedAt) => appearedAt !== null && countAt(appearedAt, now) === 0)

export const pickEmptyCell = (cells: (number | null)[], random: number): number | undefined => {
  const emptyCells = cells.flatMap((appearedAt, cellIndex) => (appearedAt === null ? [cellIndex] : []))
  return emptyCells[Math.floor(random * emptyCells.length)]
}
