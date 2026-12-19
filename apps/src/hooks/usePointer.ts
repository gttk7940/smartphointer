import { useState } from 'react'
import { type Angles, type PointerPosition, toPointerPosition } from '../domain/pointer'

export type CalibrationStep = 'topLeft' | 'bottomRight' | 'done'

export const usePointer = (angles: Angles | null) => {
  const [topLeft, setTopLeft] = useState<Angles | null>(null)
  const [bottomRight, setBottomRight] = useState<Angles | null>(null)

  const step: CalibrationStep = topLeft === null ? 'topLeft' : bottomRight === null ? 'bottomRight' : 'done'
  const position: PointerPosition | null =
    angles !== null && topLeft !== null && bottomRight !== null
      ? toPointerPosition(angles, { topLeft, bottomRight })
      : null

  const startCalibration = () => {
    setTopLeft(null)
    setBottomRight(null)
  }

  const confirmTopLeft = () => {
    if (angles !== null) setTopLeft(angles)
  }

  const confirmBottomRight = () => {
    if (angles !== null) setBottomRight(angles)
  }

  return {
    position,
    step,
    startCalibration,
    confirmTopLeft,
    confirmBottomRight,
  }
}
