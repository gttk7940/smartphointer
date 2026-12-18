import type { FC } from 'react'
import { Box, SimpleGrid } from '@chakra-ui/react'
import { countOf, gridSize } from '../../domain/quickPress'
import { CountButton } from './QuickPressCount'

type QuickPressBoardProps = {
  cells: (number | null)[]
  onHit: (cellIndex: number) => void
}

export const QuickPressBoard: FC<QuickPressBoardProps> = ({ cells, onHit }) => (
  <SimpleGrid columns={gridSize} gap={3.5}>
    {cells.map((remaining, cellIndex) =>
      remaining === null ? (
        <Box key={cellIndex} boxSize={24} rounded="2xl" bg="bg.subtle" borderWidth="2px" borderColor="border" />
      ) : (
        <CountButton key={cellIndex} count={countOf(remaining)} onClick={() => onHit(cellIndex)} />
      ),
    )}
  </SimpleGrid>
)
