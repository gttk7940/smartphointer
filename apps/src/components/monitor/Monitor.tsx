import { useState } from 'react'
import type { FC } from 'react'
import { Box } from '@chakra-ui/react'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useOrCreateRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { AppHeader } from '../common/AppHeader'
import { QuickPressMenu } from './quickPress/QuickPressMenu'
import { PointerLayer } from './PointerLayer'
import { QrCodeGuide } from './QrCodeGuide'
import { ReloadGuide } from './ReloadGuide'
import type { PointerPosition } from '../../domain/pointer'
import { defaultPointerPosition } from '../../domain/pointer'
import type { ControllerMessage } from '../../domain/controllerMessage'
import clickSound from '../../assets/click.mp3'

const clickAudio = new Audio(clickSound)

const playClickSound = () => {
  // 連打しても毎回頭から鳴らす。再生中に play() を呼んでも、頭に戻らないため
  clickAudio.currentTime = 0
  // PC のページを一度も操作していないと再生を止められるが、音が鳴らないだけなので、失敗は握りつぶす
  clickAudio.play().catch(() => {})
}

// ボタンを離したときに、ポインターの下にある要素（ヘッダーのメニューなど）をクリックする
const clickAt = (position: PointerPosition) => {
  playClickSound()
  const clientX = position.x * window.innerWidth
  const clientY = position.y * window.innerHeight
  // ボタンの中のアイコン（SVG）が返ることもあり、SVG 要素には click() がないため、イベントを送って親へ伝える
  document
    .elementFromPoint(clientX, clientY)
    ?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }))
}

export const Monitor: FC = () => {
  const roomId = useOrCreateRoomId()
  const [position, setPosition] = useState<PointerPosition>(defaultPointerPosition)
  const [isPressed, setIsPressed] = useState(false)
  const [hoveredButton, setHoveredButton] = useState<HTMLButtonElement | null>(null)

  const controllerUrl = new URL(window.location.href)
  controllerUrl.searchParams.set('room', roomId)

  const handleMessage = (raw: string) => {
    const message = JSON.parse(raw) as ControllerMessage
    if (message.type === 'pointer') {
      setPosition(message.payload)
      // ポインターの位置でなくボタンを state にするのは、同じボタンの上で動くたびに data-hover を付け直すと、色の変化が毎回やり直しになって暗くならないため
      setHoveredButton(
        document
          .elementFromPoint(message.payload.x * window.innerWidth, message.payload.y * window.innerHeight)
          ?.closest('button') ?? null,
      )
    }
    if (message.type === 'press') {
      setIsPressed(message.payload.isPressed)
      if (!message.payload.isPressed) clickAt(position)
    }
  }

  const { disconnect, isConnected, isSignalingClosed } = useWebRtcDataChannel({
    roomId,
    isInitiator: true,
    signalingUrl: getSignalingUrl(),
    onMessage: handleMessage,
  })

  const renderScreen = () => {
    if (isConnected) return <QuickPressMenu />
    if (isSignalingClosed) return <ReloadGuide />
    return <QrCodeGuide controllerUrl={controllerUrl.toString()} />
  }

  return (
    <Box position="relative" h="100dvh" bg="bg">
      {renderScreen()}
      {/* ゲーム画面は全面に広がるため、ヘッダーをあとに置いて前面に出す */}
      <Box position="absolute" top="0" insetX="0" px={8} py={3}>
        {/* 確認ダイアログを開いたまま切断されると開いた状態が残り、次の接続で勝手に開くため、接続が変わるたびに作り直す */}
        <AppHeader
          key={isConnected ? 'connected' : 'disconnected'}
          isConnected={isConnected}
          onDisconnect={isConnected ? disconnect : undefined}
        />
      </Box>
      {isConnected && <PointerLayer position={position} isPressed={isPressed} hoveredButton={hoveredButton} />}
    </Box>
  )
}
