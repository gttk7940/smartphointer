import type { FC } from 'react'
import { Box, Center } from '@chakra-ui/react'
import { useQuickPress } from '../../../hooks/useQuickPress'
import { QuickPressBoard } from './QuickPressBoard'
import { QuickPressScoreboard } from './QuickPressScoreboard'
import { QuickPressIntroDialog } from './QuickPressIntroDialog'
import { QuickPressGameOverDialog } from './QuickPressGameOverDialog'

type QuickPressProps = {
  onExit: () => void
}

export const QuickPress: FC<QuickPressProps> = ({ onExit }) => {
  const { phase, score, cells, start, hit } = useQuickPress()

  return (
    <Box position="absolute" inset="0">
      <Center h="full" pt={12}>
        <QuickPressBoard cells={cells} onHit={hit} />
      </Center>
      <QuickPressScoreboard score={score} />
      <QuickPressIntroDialog open={phase === 'intro'} onStart={start} onBackToHome={onExit} />
      <QuickPressGameOverDialog open={phase === 'over'} onRetry={start} onBackToHome={onExit} />
    </Box>
  )
}
