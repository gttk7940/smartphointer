import { useState } from 'react'
import type { FC } from 'react'
import { Box, Button, Center, Image } from '@chakra-ui/react'
import { FruitShooting } from './fruitShooting/FruitShooting'
import { fruitKinds } from '../../domain/fruitShooting'

export const GameMenu: FC = () => {
  // 接続が切れるとこの画面ごと消えるので、次に接続したときはメニューから始まる
  const [isPlaying, setIsPlaying] = useState(false)

  if (isPlaying) {
    return <FruitShooting onExit={() => setIsPlaying(false)} />
  }

  return (
    <Center h="full">
      <Button
        variant="outline"
        h={32}
        ps={8}
        pe={10}
        gap={6}
        rounded="3xl"
        borderWidth="2px"
        borderColor="fg"
        fontSize="3xl"
        fontWeight="bold"
        onClick={() => setIsPlaying(true)}
      >
        <Box position="relative" w={28} h={16}>
          <Image src={fruitKinds.watermelon.image} alt="" position="absolute" left="0" top="0" boxSize={16} />
          <Image src={fruitKinds.peach.image} alt="" position="absolute" left={10} top={2} boxSize={12} />
          <Image src={fruitKinds.strawberry.image} alt="" position="absolute" left={16} top={3} boxSize={10} />
        </Box>
        フルーツシューティング
      </Button>
    </Center>
  )
}
