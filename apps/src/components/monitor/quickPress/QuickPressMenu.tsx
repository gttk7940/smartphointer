import { useState } from 'react'
import type { FC } from 'react'
import { Box, Button, Center, HStack } from '@chakra-ui/react'
import { QuickPress } from './QuickPress'
import { countColors } from '../../../domain/quickPress'

export const QuickPressMenu: FC = () => {
  // 接続が切れるとこの画面ごと消えるので、次に接続したときはホームから始まる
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
          {[5, 2, 0].map((count) => (
            <Box key={count} w={9} h={12} rounded="lg" bg={countColors[count]} borderWidth="2px" borderColor="fg" />
          ))}
        </HStack>
        5 × 5 早押し
      </Button>
    </Center>
  )
}
