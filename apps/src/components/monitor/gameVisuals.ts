import type { FruitKind } from '../../domain/fruitShooting'
import watermelon from '../../assets/fruit-shooting/watermelon.svg'
import peach from '../../assets/fruit-shooting/peach.svg'
import strawberry from '../../assets/fruit-shooting/strawberry.svg'

export const fruitImages: Record<FruitKind, string> = { watermelon, peach, strawberry }

// 0 に近づくほど赤くして、急ぐべきマスを目立たせる。添字が数字に対応する
export const countColors = ['red.600', 'orange.600', 'yellow.600', 'yellow.500', 'green.500', 'green.600']
