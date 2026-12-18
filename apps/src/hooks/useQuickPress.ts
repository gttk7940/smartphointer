import { useEffect, useState } from 'react'
import { advanceInterval, appearIntervalAt, countdownDuration, gridSize, pickEmptyCell } from '../domain/quickPress'

type Game = {
  phase: 'intro' | 'playing' | 'over'
  score: number
  // 各マスの数字が 0 になるまでの残りミリ秒。数字が出ていないマスは null
  cells: (number | null)[]
  elapsed: number
  untilNextAppear: number
}

const initialGame: Game = {
  phase: 'intro',
  score: 0,
  cells: Array<null>(gridSize * gridSize).fill(null),
  elapsed: 0,
  untilNextAppear: 0,
}

const advance = (game: Game, random: number): Game => {
  const cells = game.cells.map((remaining) => (remaining === null ? null : remaining - advanceInterval))
  if (cells.some((remaining) => remaining !== null && remaining <= 0)) return { ...game, phase: 'over', cells }
  const elapsed = game.elapsed + advanceInterval
  const untilNextAppear = game.untilNextAppear - advanceInterval
  if (untilNextAppear > 0) return { ...game, cells, elapsed, untilNextAppear }
  const cellIndex = pickEmptyCell(cells, random)
  // 空いているマスがないときは、空くまで次の数字を出さない
  if (cellIndex === undefined) return { ...game, cells, elapsed, untilNextAppear }
  return {
    ...game,
    cells: cells.with(cellIndex, countdownDuration),
    elapsed,
    untilNextAppear: appearIntervalAt(elapsed),
  }
}

export const useQuickPress = () => {
  const [game, setGame] = useState(initialGame)

  useEffect(() => {
    if (game.phase !== 'playing') return
    const id = setInterval(() => {
      // 更新する関数は純粋にする必要があるため、乱数はその外で作って渡す
      const random = Math.random()
      setGame((prev) => advance(prev, random))
    }, advanceInterval)
    return () => clearInterval(id)
  }, [game.phase])

  const start = () => setGame({ ...initialGame, phase: 'playing' })

  const hit = (cellIndex: number) =>
    setGame((prev) =>
      prev.phase !== 'playing' || prev.cells[cellIndex] === null
        ? prev
        : { ...prev, score: prev.score + 1, cells: prev.cells.with(cellIndex, null) },
    )

  return { ...game, start, hit }
}
