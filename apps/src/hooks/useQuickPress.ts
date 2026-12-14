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
  // 0 になってゲームオーバーの原因になったマス
  overCell: number | null
}

type Action =
  | { type: 'start'; now: number }
  // 乱数を使うとリデューサーが同じ入力で同じ結果を返さなくなるため、乱数は外で作って渡す
  | { type: 'tick'; now: number; random: number }
  | { type: 'hit'; cell: number }

const emptyCells = Array<null>(gridSize * gridSize).fill(null)

const initialState: State = {
  phase: 'intro',
  score: 0,
  cells: emptyCells,
  now: 0,
  startedAt: 0,
  nextAppearAt: 0,
  overCell: null,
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
    case 'tick': {
      if (state.phase !== 'playing') return state
      const { now, random } = action
      const overCell = state.cells.findIndex(
        (appearedAt) => appearedAt !== null && countAt(appearedAt, now) === 0,
      )
      if (overCell !== -1) return { ...state, phase: 'over', now, overCell }
      if (now < state.nextAppearAt) return { ...state, now }
      const free = state.cells.flatMap((appearedAt, cell) => (appearedAt === null ? [cell] : []))
      // 空いているマスがないときは、空くまで次の数字を出さない
      if (free.length === 0) return { ...state, now }
      const cell = free[Math.floor(random * free.length)]
      return {
        ...state,
        now,
        cells: state.cells.map((appearedAt, index) => (index === cell ? now : appearedAt)),
        nextAppearAt: now + appearIntervalAt(now - state.startedAt),
      }
    }
    case 'hit':
      if (state.phase !== 'playing' || state.cells[action.cell] === null) return state
      return {
        ...state,
        score: state.score + 1,
        cells: state.cells.map((appearedAt, index) => (index === action.cell ? null : appearedAt)),
      }
  }
}

export const useQuickPress = () => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (state.phase !== 'playing') return
    let frameId = requestAnimationFrame(function tick(now) {
      dispatch({ type: 'tick', now, random: Math.random() })
      frameId = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frameId)
  }, [state.phase])

  return {
    phase: state.phase,
    score: state.score,
    cells: state.cells,
    now: state.now,
    overCell: state.overCell,
    start: () => dispatch({ type: 'start', now: performance.now() }),
    hit: (cell: number) => dispatch({ type: 'hit', cell }),
  }
}
