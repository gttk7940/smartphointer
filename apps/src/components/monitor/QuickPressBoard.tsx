import type { FC } from 'react'
import { Box, Button, SimpleGrid } from '@chakra-ui/react'
import { countOf, gridSize } from '../../domain/quickPress'

// 0 に近づくほど赤くして、急ぐべきマスを目立たせる。添字が数字に対応する
const countColors = ['red.600', 'orange.600', 'yellow.600', 'yellow.500', 'green.500', 'green.600']

type QuickPressBoardProps = {
  cells: (number | null)[]
  onHit: (cellIndex: number) => void
}

export const QuickPressBoard: FC<QuickPressBoardProps> = ({ cells, onHit }) => (
  <SimpleGrid columns={gridSize} gap={3.5}>
    {cells.map((remaining, cellIndex) => {
      if (remaining === null) {
        return <Box key={cellIndex} boxSize={24} rounded="2xl" bg="bg.subtle" borderWidth="2px" borderColor="border" />
      }
      const count = countOf(remaining)
      return (
        <Button
          key={cellIndex}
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
          onClick={() => onHit(cellIndex)}
        >
          {count}
        </Button>
      )
    })}
  </SimpleGrid>
)
