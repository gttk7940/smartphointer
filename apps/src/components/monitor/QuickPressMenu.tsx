import { useState } from 'react'
import type { FC } from 'react'
import { Box, Button, Center, HStack } from '@chakra-ui/react'
import { QuickPress } from './QuickPress'

export const QuickPressMenu: FC = () => {
  // 接続が切れるとこの画面ごと消えるので、次に接続したときはメニューから始まる
  const [isPlaying, setIsPlaying] = useState(false)

  if (isPlaying) return <QuickPress onExit={() => setIsPlaying(false)} />

  return (
    <Center h="full">
      <Button
        variant="outline"
        w="xl"
        h={32}
        ps={8}
        pe={10}
        gap={6}
        justifyContent="flex-start"
        rounded="3xl"
        borderWidth="2px"
        borderColor="fg"
        fontSize="3xl"
        fontWeight="bold"
        onClick={() => setIsPlaying(true)}
      >
        <HStack gap={1}>
          {['green.600', 'yellow.600', 'red.600'].map((color) => (
            <Box key={color} w={9} h={12} rounded="lg" bg={color} borderWidth="2px" borderColor="fg" />
          ))}
        </HStack>
        5 × 5 早押し
      </Button>
    </Center>
  )
}
