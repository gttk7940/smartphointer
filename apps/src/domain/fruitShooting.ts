import watermelon from '../assets/fruit-shooting/watermelon.svg'
import peach from '../assets/fruit-shooting/peach.svg'
import strawberry from '../assets/fruit-shooting/strawberry.svg'

// 位置と大きさは、画面の左上を (0, 0)、右下を (1, 1) とした割合で表す

export type FruitKind = 'watermelon' | 'peach' | 'strawberry'

export const fruitKinds: Record<
  FruitKind,
  { name: string; points: number; size: number; image: string }
> = {
  // size は手前まで来たときの直径（画面の高さに対する割合）。小さいフルーツほど当てにくいので点数を高くする
  watermelon: { name: 'すいか', points: 10, size: 0.3, image: watermelon },
  peach: { name: 'もも', points: 20, size: 0.22, image: peach },
  strawberry: { name: 'いちご', points: 30, size: 0.16, image: strawberry },
}

const kinds = Object.keys(fruitKinds) as FruitKind[]

export type Fruit = {
  kind: FruitKind
  // 1 フレームに発射するのは最大 1 個なので、発射時刻をそのままフルーツの id として使う
  launchedAt: number
  duration: number
  landingX: number
  // 放物線の高さを決める制御点。画面の外（マイナス）まで使うので、実際の頂点はこれより低くなる
  controlY: number
}

export type FruitShape = Pick<Fruit, 'kind' | 'landingX' | 'controlY'>

export const cannonMuzzle = { x: 0.5, y: 0.68 }
// 画面の下端より先を落下地点にして、フルーツが手前の自分にぶつかってくるように見せる
const landingY = 1.15

export const randomFruitShape = (): FruitShape => ({
  kind: kinds[Math.floor(Math.random() * kinds.length)],
  landingX: 0.15 + Math.random() * 0.7,
  controlY: -0.5 + Math.random() * 0.3,
})

// 時間がたつほど速くなる。40 秒で 2 倍の速さになる
const speedAt = (elapsed: number) => 1 + elapsed / 40000

export const flightDurationAt = (elapsed: number) => 4000 / speedAt(elapsed)

export const launchIntervalAt = (elapsed: number) => 1600 / speedAt(elapsed)

export const flightProgress = (fruit: Fruit, now: number) => (now - fruit.launchedAt) / fruit.duration

export const fruitPlacement = (fruit: Fruit, now: number) => {
  const t = Math.min(Math.max(flightProgress(fruit, now), 0), 1)
  // 2 次ベジェ曲線で、大砲から打ち上がって手前に落ちてくる放物線にする
  const y = (1 - t) ** 2 * cannonMuzzle.y + 2 * (1 - t) * t * fruit.controlY + t ** 2 * landingY
  return {
    x: cannonMuzzle.x + (fruit.landingX - cannonMuzzle.x) * t,
    y,
    // 遠くのものほど小さく見えるように、手前に来るにつれて大きくする
    size: fruitKinds[fruit.kind].size * (0.15 + 0.85 * t ** 2),
  }
}
