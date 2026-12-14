import type { FC } from 'react'
import { Box, Image } from '@chakra-ui/react'
import type { PointerPosition } from '../../domain/pointer'
import { toScreenRatio } from '../../domain/pointer'
import pointer from '../../assets/pointer.svg'
import pointerPressed from '../../assets/pointer-pressed.svg'

type PointerLayerProps = {
  position: PointerPosition
  isPressed: boolean
}

export const PointerLayer: FC<PointerLayerProps> = ({ position, isPressed }) => {
  const ratio = toScreenRatio(position)

  return (
    // ヘッダーの上にもポインターを描くために前面へ重ねる。クリックはヘッダーへ通す
    <Box position="fixed" inset="0" pointerEvents="none">
      <Image
        src={isPressed ? pointerPressed : pointer}
        alt=""
        // 押したときの画像は外側に波紋がある分だけ大きく、中心の円の大きさは通常時とほぼ同じになる
        w={isPressed ? '24' : '14'}
        position="absolute"
        left={`${ratio.x * 100}%`}
        top={`${ratio.y * 100}%`}
        transform="translate(-50%, -50%)"
      />
    </Box>
  )
}
