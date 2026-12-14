import type { FC } from 'react'
import { Box, HStack, Image, Text } from '@chakra-ui/react'
import { useFruitShooting } from '../../../hooks/useFruitShooting'
import { flightProgress, fruitKinds, fruitPlacement } from '../../../domain/fruitShooting'
import { fruitImages } from './fruitImages'
import { IntroDialog } from './IntroDialog'
import { GameOverDialog } from './GameOverDialog'
import ground from '../../../assets/fruit-shooting/ground.svg'
import cannon from '../../../assets/fruit-shooting/cannon.svg'

type FruitShootingProps = {
  onExit: () => void
}

export const FruitShooting: FC<FruitShootingProps> = ({ onExit }) => {
  const { phase, score, fruits, now, start, hit } = useFruitShooting()
  // 手前（飛んでいる時間が長い）フルーツほど前面に重ねる
  const fruitsFarToNear = [...fruits].sort((a, b) => flightProgress(a, now) - flightProgress(b, now))

  return (
    <Box position="absolute" inset="0" overflow="hidden">
      <Image src={ground} alt="" position="absolute" bottom="0" w="full" h="25%" />
      <Image src={cannon} alt="大砲" position="absolute" left="50%" top="62%" h="14%" transform="translateX(-50%)" />
      {fruitsFarToNear.map((fruit) => {
        const { x, y, size } = fruitPlacement(fruit, now)
        return (
          <Image
            key={fruit.id}
            src={fruitImages[fruit.kind]}
            alt={fruitKinds[fruit.kind].name}
            position="absolute"
            left={`${x * 100}%`}
            top={`${y * 100}%`}
            boxSize={`${size * 100}vh`}
            maxW="none"
            transform="translate(-50%, -50%)"
            draggable={false}
            onClick={() => hit(fruit.id)}
          />
        )
      })}
      <HStack
        position="absolute"
        top={20}
        right={8}
        align="baseline"
        gap={3}
        px={5}
        py={2}
        bg="bg"
        borderWidth="2px"
        borderColor="fg"
        rounded="2xl"
      >
        <Text fontSize="sm" fontWeight="bold" letterSpacing="widest" color="fg.muted">
          SCORE
        </Text>
        <Text fontSize="5xl" fontWeight="bold" lineHeight="1">
          {score}
        </Text>
      </HStack>
      <IntroDialog open={phase === 'intro'} onStart={start} />
      <GameOverDialog open={phase === 'over'} score={score} onRetry={start} onBackToMenu={onExit} />
    </Box>
  )
}
