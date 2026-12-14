import { useState } from 'react'
import type { FC } from 'react'
import { Button, Center, HStack, Image } from '@chakra-ui/react'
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
        <HStack gap="0" align="end">
          <Image src={fruitKinds.watermelon.image} alt="" boxSize={16} />
          <Image src={fruitKinds.peach.image} alt="" boxSize={12} ms={-6} />
          <Image src={fruitKinds.strawberry.image} alt="" boxSize={10} ms={-5} />
        </HStack>
        フルーツシューティング
      </Button>
    </Center>
  )
}
