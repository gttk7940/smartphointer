import { useEffect, useReducer } from 'react'
import type { Fruit, FruitShape } from '../domain/fruitShooting'
import {
  flightDurationAt,
  flightProgress,
  fruitKinds,
  launchIntervalAt,
  randomFruitShape,
} from '../domain/fruitShooting'

type Phase = 'intro' | 'playing' | 'over'

type State = {
  phase: Phase
  score: number
  fruits: Fruit[]
  now: number
  startedAt: number
  nextLaunchAt: number
}

type Action =
  | { type: 'start'; now: number }
  // 乱数を使うとリデューサーが同じ入力で同じ結果を返さなくなるため、フルーツの形は外で決めて渡す
  | { type: 'tick'; now: number; shape: FruitShape }
  | { type: 'hit'; launchedAt: number }

const initialState: State = {
  phase: 'intro',
  score: 0,
  fruits: [],
  now: 0,
  startedAt: 0,
  nextLaunchAt: 0,
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'start':
      return {
        ...initialState,
        phase: 'playing',
        now: action.now,
        startedAt: action.now,
        nextLaunchAt: action.now,
      }
    case 'tick': {
      if (state.phase !== 'playing') return state
      const { now, shape } = action
      if (state.fruits.some((fruit) => flightProgress(fruit, now) >= 1)) {
        return { ...state, phase: 'over', now }
      }
      if (now < state.nextLaunchAt) return { ...state, now }
      const elapsed = now - state.startedAt
      return {
        ...state,
        now,
        // 先に発射したフルーツほど手前にいるので、新しいものを先頭に入れ、あとから描かれる古いものを前面に重ねる
        fruits: [
          { ...shape, launchedAt: now, duration: flightDurationAt(elapsed) },
          ...state.fruits,
        ],
        nextLaunchAt: now + launchIntervalAt(elapsed),
      }
    }
    case 'hit': {
      const fruit = state.fruits.find(({ launchedAt }) => launchedAt === action.launchedAt)
      if (state.phase !== 'playing' || !fruit) return state
      return {
        ...state,
        score: state.score + fruitKinds[fruit.kind].points,
        fruits: state.fruits.filter(({ launchedAt }) => launchedAt !== action.launchedAt),
      }
    }
  }
}

export const useFruitShooting = () => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (state.phase !== 'playing') return
    let frameId = requestAnimationFrame(function tick(now) {
      dispatch({ type: 'tick', now, shape: randomFruitShape() })
      frameId = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frameId)
  }, [state.phase])

  return {
    phase: state.phase,
    score: state.score,
    fruits: state.fruits,
    now: state.now,
    start: () => dispatch({ type: 'start', now: performance.now() }),
    hit: (launchedAt: number) => dispatch({ type: 'hit', launchedAt }),
  }
}
