import type { FC } from 'react'
import { Box, SimpleGrid } from '@chakra-ui/react'
import { countAt, gridSize } from '../../domain/quickPress'
import { CountButton } from './QuickPressCount'

type QuickPressBoardProps = {
  cells: (number | null)[]
  now: number
  onHit: (cellIndex: number) => void
}

export const QuickPressBoard: FC<QuickPressBoardProps> = ({ cells, now, onHit }) => (
  <SimpleGrid columns={gridSize} gap={3.5}>
    {cells.map((appearedAt, cellIndex) =>
      appearedAt === null ? (
        <Box key={cellIndex} boxSize={24} rounded="2xl" bg="bg.subtle" borderWidth="2px" borderColor="border" />
      ) : (
        <CountButton key={cellIndex} count={countAt(appearedAt, now)} onClick={() => onHit(cellIndex)} />
      ),
    )}
  </SimpleGrid>
)
