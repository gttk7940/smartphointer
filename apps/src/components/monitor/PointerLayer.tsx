import type { FC } from 'react'
import { Box, Image } from '@chakra-ui/react'
import type { PointerPosition } from '../../domain/pointer'
import { toScreenRatio } from '../../domain/pointer'
import pointer from '../../assets/pointer.svg'
import pointerPressed from '../../assets/pointer-pressed.svg'

type PointerLayerProps = {
  position: PointerPosition
  isPressed: boolean
  clickCount: number
}

export const PointerLayer: FC<PointerLayerProps> = ({ position, isPressed, clickCount }) => {
  const ratio = toScreenRatio(position)

  return (
    // ヘッダーやダイアログ、メニューの上にもポインターを描くために最前面へ重ねる。クリックは下の要素へ通す
    <Box position="fixed" inset="0" zIndex="max" pointerEvents="none">
      <Box
        position="absolute"
        left={`${ratio.x * 100}%`}
        top={`${ratio.y * 100}%`}
        transform="translate(-50%, -50%)"
      >
        {/* 画像を差し替えると見た目が急に変わるため、2 枚を重ねて透明度でなめらかに切り替える */}
        <Image
          src={pointer}
          alt=""
          w="14"
          opacity={isPressed ? 0 : 1}
          transitionProperty="opacity"
          transitionDuration="fast"
        />
        <Image
          src={pointerPressed}
          alt=""
          // 外側に波紋がある分だけ大きくし、中心の円の大きさを通常時とそろえる
          w="16"
          // 親の幅（通常時の画像の幅）に合わせて縮められないようにする
          maxW="none"
          position="absolute"
          left="50%"
          top="50%"
          transform="translate(-50%, -50%)"
          opacity={isPressed ? 1 : 0}
          transitionProperty="opacity"
          transitionDuration="fast"
        />
        {clickCount > 0 && (
          <Box
            // key が変わると要素が作り直されるため、クリックのたびにアニメーションが最初から再生される
            key={clickCount}
            position="absolute"
            inset="0"
            rounded="full"
            borderWidth="2px"
            borderColor="red.solid"
            animationName="ping"
            animationDuration="slowest"
            animationTimingFunction="ease-out"
            animationFillMode="forwards"
          />
        )}
      </Box>
    </Box>
  )
}
