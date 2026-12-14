import { useEffect, useReducer } from 'react'
import { appearIntervalAt, countAt, gridSize } from '../domain/quickPress'

type Phase = 'intro' | 'playing' | 'over'

type State = {
  phase: Phase
  score: number
  // 各マスに数字が出た時刻。数字が出ていないマスは null
  cells: (number | null)[]
  now: number
  startedAt: number
  nextAppearAt: number
}

type Action =
  | { type: 'start'; now: number }
  // 乱数を使うとリデューサーが同じ入力で同じ結果を返さなくなるため、乱数は外で作って渡す
  | { type: 'advance'; now: number; random: number }
  | { type: 'hit'; cellIndex: number }

const initialState: State = {
  phase: 'intro',
  score: 0,
  cells: Array<null>(gridSize * gridSize).fill(null),
  now: 0,
  startedAt: 0,
  nextAppearAt: 0,
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'start':
      return {
        ...initialState,
        phase: 'playing',
        now: action.now,
        startedAt: action.now,
        nextAppearAt: action.now,
      }
    case 'advance': {
      if (state.phase !== 'playing') return state
      const { now, random } = action
      if (state.cells.some((appearedAt) => appearedAt !== null && countAt(appearedAt, now) === 0)) {
        return { ...state, phase: 'over', now }
      }
      if (now < state.nextAppearAt) return { ...state, now }
      const emptyCells = state.cells.flatMap((appearedAt, cellIndex) =>
        appearedAt === null ? [cellIndex] : [],
      )
      // 空いているマスがないときは、空くまで次の数字を出さない
      if (emptyCells.length === 0) return { ...state, now }
      const target = emptyCells[Math.floor(random * emptyCells.length)]
      return {
        ...state,
        now,
        cells: state.cells.map((appearedAt, cellIndex) => (cellIndex === target ? now : appearedAt)),
        nextAppearAt: now + appearIntervalAt(now - state.startedAt),
      }
    }
    case 'hit':
      if (state.phase !== 'playing' || state.cells[action.cellIndex] === null) return state
      return {
        ...state,
        score: state.score + 1,
        cells: state.cells.map((appearedAt, cellIndex) => (cellIndex === action.cellIndex ? null : appearedAt)),
      }
  }
}

export const useQuickPress = () => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (state.phase !== 'playing') return
    let frameId = requestAnimationFrame(function advance(now) {
      dispatch({ type: 'advance', now, random: Math.random() })
      frameId = requestAnimationFrame(advance)
    })
    return () => cancelAnimationFrame(frameId)
  }, [state.phase])

  return {
    phase: state.phase,
    score: state.score,
    cells: state.cells,
    now: state.now,
    start: () => dispatch({ type: 'start', now: performance.now() }),
    hit: (cellIndex: number) => dispatch({ type: 'hit', cellIndex }),
  }
}
