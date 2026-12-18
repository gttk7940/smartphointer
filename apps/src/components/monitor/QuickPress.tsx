import type { FC } from 'react'
import { Box, Center, List } from '@chakra-ui/react'
import { useQuickPress } from '../../hooks/useQuickPress'
import { QuickPressBoard } from './QuickPressBoard'
import { CountColorSamples } from './QuickPressCount'
import { Scoreboard } from './Scoreboard'
import { GameIntroDialog } from './GameIntroDialog'
import { GameOverDialog } from './GameOverDialog'

type QuickPressProps = {
  onExit: () => void
}

export const QuickPress: FC<QuickPressProps> = ({ onExit }) => {
  const { phase, score, cells, now, start, hit } = useQuickPress()

  return (
    <Box position="absolute" inset="0">
      <Center h="full" pt={12}>
        <QuickPressBoard cells={cells} now={now} onHit={hit} />
      </Center>
      <Scoreboard score={score} />
      <GameIntroDialog open={phase === 'intro'} title="5 × 5 早押し" onStart={start}>
        <List.Root color="fg.muted" ps={5} mb={5}>
          <List.Item>マスに数字が出たら、0 になる前にクリックして消してください。</List.Item>
          <List.Item>数字は 5 から減っていき、0 になったらゲームオーバーです。</List.Item>
          <List.Item>数字が出る間隔は、だんだん短くなります。</List.Item>
        </List.Root>
        <CountColorSamples />
      </GameIntroDialog>
      <GameOverDialog open={phase === 'over'} onRetry={start} onBackToMenu={onExit} />
    </Box>
  )
}
