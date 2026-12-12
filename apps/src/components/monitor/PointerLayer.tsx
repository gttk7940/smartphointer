import type { FC } from 'react'
import { Box, Image } from '@chakra-ui/react'
import type { PointerPosition } from '../../domain/pointer'
import { pointerRange } from '../../domain/pointer'
import pointer from '../../assets/pointer.svg'

type PointerLayerProps = {
  position: PointerPosition
}

const toPercent = (value: number) => {
  const ratio = Math.max(-pointerRange, Math.min(pointerRange, value)) / pointerRange
  return ((ratio + 1) / 2) * 100
}

export const PointerLayer: FC<PointerLayerProps> = ({ position }) => {
  return (
    // ヘッダーの上にもポインターを描くために前面へ重ねる。クリックはヘッダーへ通す
    <Box position="fixed" inset="0" pointerEvents="none">
      <Image
        src={pointer}
        alt=""
        w="14"
        position="absolute"
        left={`${toPercent(position.x)}%`}
        top={`${100 - toPercent(position.y)}%`}
        transform="translate(-50%, -50%)"
      />
    </Box>
  )
}
