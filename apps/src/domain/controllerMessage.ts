import type { PointerPosition } from './pointer'

// スマホからモニターへデータチャネルで送るメッセージ。送る側と受け取る側で形が食い違わないよう、型を 1 か所に置く
export type ControllerMessage =
  | { type: 'pointer'; payload: PointerPosition }
  | { type: 'press'; payload: { isPressed: boolean } }
  // OS のジェスチャーなどで押下が取り消されたとき。離したときと違い、クリックはしない
  | { type: 'pressCancel' }
