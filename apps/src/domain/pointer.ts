// 画面の左上を (0, 0)、右下を (1, 1) とした位置。画面の大きさに左右されないよう、比率でやり取りする
export type PointerPosition = {
  x: number
  y: number
}

export const defaultPointerPosition: PointerPosition = {
  x: 0.5,
  y: 0.5,
}

export type Angles = {
  alpha: number
  beta: number
}

export type PointerCalibration = {
  topLeft: Angles
  bottomRight: Angles
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

// 角度差を (-180, 180] に正規化。alpha の 360→0 循環を吸収するために使う。
const wrapDelta = (delta: number) => (((delta % 360) + 540) % 360) - 180

const toRatio = (value: number, start: number, end: number) => {
  const span = wrapDelta(end - start)
  // 左上と右下が同じ向きだと範囲がなく割り算できないので、中央に置く
  if (span === 0) return 0.5
  return clamp(wrapDelta(value - start) / span, 0, 1)
}

export const toPointerPosition = (
  { alpha, beta }: Angles,
  calibration: PointerCalibration,
): PointerPosition => ({
  x: toRatio(alpha, calibration.topLeft.alpha, calibration.bottomRight.alpha),
  y: toRatio(beta, calibration.topLeft.beta, calibration.bottomRight.beta),
})
