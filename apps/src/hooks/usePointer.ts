import { useState } from 'react'
import type { DeviceOrientationData } from '../domain/deviceOrientation'
import { type Angles, type PointerPosition, toPointerPosition } from '../domain/pointer'

export type CalibrationStep = 'topLeft' | 'bottomRight' | 'done'

const toAngles = (orientation: DeviceOrientationData | null): Angles | null => {
  if (orientation === null || orientation.alpha === null || orientation.beta === null) return null
  return { alpha: orientation.alpha, beta: orientation.beta }
}

export const usePointer = (orientation: DeviceOrientationData | null) => {
  const [topLeft, setTopLeft] = useState<Angles | null>(null)
  const [bottomRight, setBottomRight] = useState<Angles | null>(null)

  const angles = toAngles(orientation)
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
