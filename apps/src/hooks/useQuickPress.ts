import { useEffect, useState } from 'react'
import { advanceInterval, appearIntervalAt, countdownDuration, gridSize, pickEmptyCell } from '../domain/quickPress'

type Game = {
  // intro: 説明ダイアログを表示中、playing: プレイ中、over: ゲームオーバー
  phase: 'intro' | 'playing' | 'over'
  score: number
  // 各マスの数字が 0 になるまでの残りミリ秒。数字が出ていないマスは null
  // 添字がマスの位置で、0 が左上、4 が右上、24 が右下
  cells: (number | null)[]
  // ゲームを始めてからの経過ミリ秒。数字が出る間隔を短くしていくのに使う
  elapsed: number
  // 次の数字が出るまでの残りミリ秒。0 以下になったら数字を出す
  untilNextAppear: number
}

const initialGame: Game = {
  phase: 'intro',
  score: 0,
  cells: Array<null>(gridSize * gridSize).fill(null),
  elapsed: 0,
  untilNextAppear: 0,
}

// advanceInterval（100 ミリ秒）ぶんゲームを進めた、新しい状態を返す。元の game は書き換えない
const advance = (game: Game, random: number): Game => {
  // 1. 数字が出ている全マスの残り時間を減らす
  const cells = game.cells.map((remaining) => (remaining === null ? null : remaining - advanceInterval))
  // 2. 0 になったマスがあればゲームオーバー
  if (cells.some((remaining) => remaining !== null && remaining <= 0)) return { ...game, phase: 'over', cells }
  // 3. 次の数字を出す時間になるまでは、時間だけ進める
  const elapsed = game.elapsed + advanceInterval
  const untilNextAppear = game.untilNextAppear - advanceInterval
  if (untilNextAppear > 0) return { ...game, cells, elapsed, untilNextAppear }
  // 4. 空きマスを 1 つ選んで数字を出し、次に出るまでの時間を決め直す
  const cellIndex = pickEmptyCell(cells, random)
  // 空いているマスがないときは、空くまで次の数字を出さない
  if (cellIndex === undefined) return { ...game, cells, elapsed, untilNextAppear }
  return {
    ...game,
    // with は、指定した番号の要素だけを置き換えた新しい配列を返す（元の配列は変えない）
    cells: cells.with(cellIndex, countdownDuration),
    elapsed,
    untilNextAppear: appearIntervalAt(elapsed),
  }
}

export const useQuickPress = () => {
  const [game, setGame] = useState(initialGame)

  // プレイ中だけ、100 ミリ秒ごとにゲームを進める
  // phase が変わると後片付け（clearInterval）が呼ばれるので、ゲームオーバーやメニューに戻ったときは止まる
  useEffect(() => {
    if (game.phase !== 'playing') return
    const id = setInterval(() => {
      // 更新する関数は純粋にする必要があるため、乱数はその外で作って渡す
      const random = Math.random()
      // setGame に関数を渡すと、その時点の最新の状態（prev）をもとに更新できる
      setGame((prev) => advance(prev, random))
    }, advanceInterval)
    return () => clearInterval(id)
  }, [game.phase])

  const start = () => setGame({ ...initialGame, phase: 'playing' })

  const hit = (cellIndex: number) =>
    setGame((prev) =>
      // ゲームオーバー後に「0」のマスを押したときや、同じマスを続けて押したときは、何も変えない
      prev.phase !== 'playing' || prev.cells[cellIndex] === null
        ? prev
        : { ...prev, score: prev.score + 1, cells: prev.cells.with(cellIndex, null) },
    )

  return { ...game, start, hit }
}
