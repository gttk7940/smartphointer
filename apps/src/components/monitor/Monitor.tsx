import { useCallback, useMemo, useState } from 'react'
import type { FC } from 'react'
import { VStack } from '@chakra-ui/react'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { AppHeader } from '../common/AppHeader'
import { HelpDialog, type HelpStep } from '../common/HelpDialog'
import { PointerCanvas } from './PointerCanvas'
import { QrCodeGuide } from './QrCodeGuide'
import type { PointerPosition } from '../../domain/pointer'
import { defaultPointerPosition } from '../../domain/pointer'

const helpSteps: HelpStep[] = [
  {
    title: 'モニターの QR コードを読み取る',
    description: 'スマホのカメラで読み取ると、スマホと接続します。',
  },
  {
    title: 'センサの使用を許可する',
    description: 'スマホの画面にある「センサの使用を許可」ボタンを押します。',
  },
  {
    title: '位置を調整する',
    description: 'スマホの上部をモニターの左上端、右下端に向けながら、それぞれボタンを押します。',
  },
  {
    title: 'ポインターを動かす',
    description: 'スマホを動かすとポインターが動きます。',
  },
]

export const Monitor: FC = () => {
  const roomId = useRoomId({ generateIfMissing: true })
  const [position, setPosition] = useState<PointerPosition>(defaultPointerPosition)
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  const controllerUrl = useMemo(() => {
    if (!roomId) return null
    const url = new URL(window.location.href)
    url.searchParams.set('room', roomId)
    return url.toString()
  }, [roomId])

  const handleMessage = useCallback((raw: string) => {
    try {
      const message = JSON.parse(raw) as {
        type?: string
        payload?: PointerPosition
      }
      if (message.type === 'pointer' && message.payload) {
        setPosition(message.payload)
      }
    } catch (error) {
      console.error(error)
    }
  }, [])

  const { isConnected } = useWebRtcDataChannel({
    roomId,
    isInitiator: true,
    signalingUrl: getSignalingUrl(),
    onMessage: handleMessage,
  })

  return (
    <VStack p={5} gap={5}>
      <AppHeader
        isConnected={isConnected}
        menuItems={[{ value: 'help', label: '使い方', onSelect: () => setIsHelpOpen(true) }]}
      />
      <HelpDialog open={isHelpOpen} onClose={() => setIsHelpOpen(false)} steps={helpSteps} />
      {isConnected ? (
        <PointerCanvas position={position} />
      ) : (
        <QrCodeGuide controllerUrl={controllerUrl} />
      )}
    </VStack>
  )
}
