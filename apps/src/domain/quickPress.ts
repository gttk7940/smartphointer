export const gridSize = 5

export const advanceInterval = 100

// 数字は 5 から 1 秒ごとに 1 ずつ減り、0 になるとゲームオーバー
export const countdownDuration = 5000

export const countOf = (remaining: number) => Math.ceil(remaining / 1000)

// 数字が出る間隔は時間がたつほど短くなる。30 秒で半分になる
export const appearIntervalAt = (elapsed: number) => 1500 / (1 + elapsed / 30000)

export const pickEmptyCell = (cells: (number | null)[], random: number): number | undefined => {
  const emptyCells = cells.flatMap((remaining, cellIndex) => (remaining === null ? [cellIndex] : []))
  return emptyCells[Math.floor(random * emptyCells.length)]
}
