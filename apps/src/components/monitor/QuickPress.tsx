import type { FC } from 'react'
import { Box, Button, Center, HStack, List, SimpleGrid, Text } from '@chakra-ui/react'
import { useQuickPress } from '../../hooks/useQuickPress'
import { countAt, gridSize } from '../../domain/quickPress'
import { ScoreBoard } from './ScoreBoard'
import { GameIntroDialog } from './GameIntroDialog'
import { GameOverDialog } from './GameOverDialog'

type QuickPressProps = {
  onExit: () => void
}

// 0 に近づくほど赤くして、急ぐべきマスを目立たせる。添字が数字に対応する
const countColors = ['red.600', 'orange.600', 'yellow.600', 'yellow.500', 'green.500', 'green.600']

export const QuickPress: FC<QuickPressProps> = ({ onExit }) => {
  const { phase, score, cells, now, start, hit } = useQuickPress()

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
                // 0 が出るのはゲームオーバーになったときだけなので、原因のマスとして外側の輪で目立たせる
                outline={count === 0 ? '3px solid' : undefined}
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
        {/* 5 から 0 の順に並べたいので、添字の順の countColors を逆向きに並べる */}
        <HStack mt={5} py={5} gap={3} justify="center" flexDirection="row-reverse" bg="bg.subtle" rounded="xl">
          {countColors.map((color, count) => (
            <Center
              key={count}
              boxSize={14}
              rounded="xl"
              bg={color}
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
