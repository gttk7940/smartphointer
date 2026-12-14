import { useState } from 'react'
import type { FC } from 'react'
import { Box, Button, Center, Image } from '@chakra-ui/react'
import { FruitShooting } from './fruitShooting/FruitShooting'
import { fruitImages } from './fruitShooting/fruitImages'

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
        <Box position="relative" w={32} h={16}>
          <Image src={fruitImages.watermelon} alt="" position="absolute" left="0" top="0" boxSize={16} />
          <Image src={fruitImages.peach} alt="" position="absolute" left={10} top={2} boxSize={12} />
          <Image src={fruitImages.strawberry} alt="" position="absolute" left={20} top={3} boxSize={10} />
        </Box>
        フルーツシューティング
      </Button>
    </Center>
  )
}
