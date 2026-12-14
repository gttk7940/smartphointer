import type { FC } from 'react'
import { Box, Button, Center, HStack, List, SimpleGrid, Text } from '@chakra-ui/react'
import { useQuickPress } from '../../hooks/useQuickPress'
import { countAt, countColors, gridSize, startCount } from '../../domain/quickPress'
import { ScoreBoard } from './ScoreBoard'
import { GameIntroDialog } from './GameIntroDialog'
import { GameOverDialog } from './GameOverDialog'

type QuickPressProps = {
  onExit: () => void
}

const counts = Array.from({ length: startCount + 1 }, (_, index) => startCount - index)

export const QuickPress: FC<QuickPressProps> = ({ onExit }) => {
  const { phase, score, cells, now, overCell, start, hit } = useQuickPress()

  return (
    <Box position="absolute" inset="0">
      <Center h="full" pt={12}>
        <SimpleGrid columns={gridSize} gap={3.5}>
          {cells.map((appearedAt, cell) => {
            if (appearedAt === null) {
              return (
                <Box key={cell} boxSize={24} rounded="2xl" bg="bg.subtle" borderWidth="2px" borderColor="border" />
              )
            }
            const count = countAt(appearedAt, now)
            return (
              <Button
                key={cell}
                boxSize={24}
                rounded="2xl"
                bg={countColors[count]}
                color="white"
                fontSize="5xl"
                fontWeight="bold"
                borderWidth="3px"
                borderColor="fg"
                // ゲームオーバーの原因になったマスを、外側の輪で目立たせる
                outline={cell === overCell ? '3px solid' : undefined}
                outlineColor="red.500/50"
                outlineOffset="4px"
                onClick={() => hit(cell)}
              >
                {count}
              </Button>
            )
          })}
        </SimpleGrid>
      </Center>
      <ScoreBoard score={score} />
      <GameIntroDialog open={phase === 'intro'} title="5 × 5 早押し" onStart={start}>
        <List.Root color="fg.muted" ps={5}>
          <List.Item>マスに数字が出たら、0 になる前にクリックして消してください。</List.Item>
          <List.Item>数字は 5 から減っていき、0 になったらゲームオーバーです。</List.Item>
          <List.Item>数字が出る間隔は、だんだん短くなります。</List.Item>
        </List.Root>
        <HStack mt={5} py={5} gap={3} justify="center" bg="bg.subtle" rounded="xl">
          {counts.map((count) => (
            <Center
              key={count}
              boxSize={14}
              rounded="xl"
              bg={countColors[count]}
              borderWidth="2px"
              borderColor="fg"
            >
              <Text color="white" fontSize="2xl" fontWeight="bold">
                {count}
              </Text>
            </Center>
          ))}
        </HStack>
      </GameIntroDialog>
      <GameOverDialog open={phase === 'over'} onRetry={start} onBackToMenu={onExit} />
    </Box>
  )
}
