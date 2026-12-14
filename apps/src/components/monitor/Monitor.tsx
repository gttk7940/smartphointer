import { useCallback, useMemo, useRef, useState } from 'react'
import type { FC } from 'react'
import { Box } from '@chakra-ui/react'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { AppHeader } from '../common/AppHeader'
import { PointerLayer } from './PointerLayer'
import { QrCodeGuide } from './QrCodeGuide'
import type { PointerPosition } from '../../domain/pointer'
import { defaultPointerPosition, toScreenRatio } from '../../domain/pointer'

type ControllerMessage =
  | { type: 'pointer'; payload: PointerPosition }
  | { type: 'click'; payload: { isPressed: boolean } }

// ボタンを離したときに、ポインターの下にある要素（ヘッダーのメニューなど）をクリックする
const clickAt = (position: PointerPosition) => {
  const ratio = toScreenRatio(position)
  const clientX = ratio.x * window.innerWidth
  const clientY = ratio.y * window.innerHeight
  // ボタンの中のアイコン（SVG）が返ることもあり、SVG 要素には click() がないため、イベントを送って親へ伝える
  document
    .elementFromPoint(clientX, clientY)
    ?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }))
}

export const Monitor: FC = () => {
  const roomId = useRoomId({ generateIfMissing: true })
  const [position, setPosition] = useState<PointerPosition>(defaultPointerPosition)
  const [isPressed, setIsPressed] = useState(false)
  // メッセージを受け取る関数を作り直すと接続が張り直されるため、最新の位置は ref から読む
  const positionRef = useRef(position)
  const isPressedRef = useRef(false)

  const controllerUrl = useMemo(() => {
    if (!roomId) return null
    const url = new URL(window.location.href)
    url.searchParams.set('room', roomId)
    return url.toString()
  }, [roomId])

  const handleMessage = useCallback((raw: string) => {
    try {
      const message = JSON.parse(raw) as ControllerMessage
      if (message.type === 'pointer') {
        positionRef.current = message.payload
        setPosition(message.payload)
      }
      if (message.type === 'click') {
        const wasPressed = isPressedRef.current
        isPressedRef.current = message.payload.isPressed
        setIsPressed(message.payload.isPressed)
        // スマホでは指を離すと pointerup と pointerleave の両方が届くため、押していたときだけクリックする
        if (wasPressed && !message.payload.isPressed) clickAt(positionRef.current)
      }
    } catch (error) {
      console.error(error)
    }
  }, [])

  const { disconnect, isConnected } = useWebRtcDataChannel({
    roomId,
    isInitiator: true,
    signalingUrl: getSignalingUrl(),
    onMessage: handleMessage,
  })

  return (
    <Box position="relative" h="100dvh" bg="bg">
      <Box position="absolute" top="0" insetX="0" px={8} py={3}>
        <AppHeader
          isConnected={isConnected}
          onDisconnect={isConnected ? disconnect : undefined}
        />
      </Box>
      {isConnected ? (
        <PointerLayer position={position} isPressed={isPressed} />
      ) : (
        <QrCodeGuide controllerUrl={controllerUrl} />
      )}
    </Box>
  )
}
