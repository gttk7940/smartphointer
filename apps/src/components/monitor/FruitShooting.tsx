import type { FC } from 'react'
import { Box, HStack, Image, Text } from '@chakra-ui/react'
import { useFruitShooting } from '../../hooks/useFruitShooting'
import type { FruitKind } from '../../domain/fruitShooting'
import { fruitKinds, fruitPlacement } from '../../domain/fruitShooting'
import { Scoreboard } from './Scoreboard'
import { GameIntroDialog } from './GameIntroDialog'
import { GameOverDialog } from './GameOverDialog'
import ground from '../../assets/fruit-shooting/ground.svg'
import cannon from '../../assets/fruit-shooting/cannon.svg'
import watermelon from '../../assets/fruit-shooting/watermelon.svg'
import peach from '../../assets/fruit-shooting/peach.svg'
import strawberry from '../../assets/fruit-shooting/strawberry.svg'

const fruitImages: Record<FruitKind, string> = { watermelon, peach, strawberry }

type FruitShootingProps = {
  onExit: () => void
}

export const FruitShooting: FC<FruitShootingProps> = ({ onExit }) => {
  const { phase, score, fruits, now, start, hit } = useFruitShooting()

  return (
    <Box position="absolute" inset="0" overflow="hidden">
      <Image src={ground} alt="" position="absolute" bottom="0" w="full" h="25%" />
      <Image src={cannon} alt="大砲" position="absolute" left="50%" top="62%" h="14%" transform="translateX(-50%)" />
      {fruits.map((fruit) => {
        const { x, y, size } = fruitPlacement(fruit, now)
        return (
          <Image
            key={fruit.launchedAt}
            src={fruitImages[fruit.kind]}
            alt={fruitKinds[fruit.kind].name}
            position="absolute"
            left={`${x * 100}%`}
            top={`${y * 100}%`}
            boxSize={`${size * 100}vh`}
            maxW="none"
            transform="translate(-50%, -50%)"
            draggable={false}
            onClick={() => hit(fruit.launchedAt)}
          />
        )
      })}
      <Scoreboard score={score} />
      <GameIntroDialog open={phase === 'intro'} title="フルーツシューティング" onStart={start}>
        <Text color="fg.muted">
          向こうの大砲から、フルーツが飛んできます。ポインターを合わせてクリックし、ぶつかる前に撃ち落としてください。ぶつかるとゲームオーバーです。時間制限はなく、少しずつ速くなります。
        </Text>
        <Box mt={5} px={5} py={1} bg="bg.subtle" rounded="xl">
          {(Object.keys(fruitKinds) as FruitKind[]).map((kind) => (
            <HStack key={kind} h={16} gap={4}>
              <Image src={fruitImages[kind]} alt="" boxSize={12} />
              <Text flex="1" fontWeight="bold">
                {fruitKinds[kind].name}
              </Text>
              <Text fontSize="2xl" fontWeight="bold">
                {fruitKinds[kind].points}
                <Text as="span" fontSize="sm" ms={1}>
                  点
                </Text>
              </Text>
            </HStack>
          ))}
        </Box>
      </GameIntroDialog>
      <GameOverDialog open={phase === 'over'} onRetry={start} onBackToMenu={onExit}>
        <Text color="fg.muted">フルーツがぶつかりました。</Text>
        <Box mt={5} py={4} bg="bg.subtle" rounded="xl">
          <Text fontSize="sm" fontWeight="bold" letterSpacing="widest" color="fg.muted">
            SCORE
          </Text>
          <Text fontSize="6xl" fontWeight="bold" lineHeight="1.1">
            {score}
          </Text>
        </Box>
      </GameOverDialog>
    </Box>
  )
}
