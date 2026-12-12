import { useCallback, useMemo, useState } from 'react'
import type { FC } from 'react'
import { Box } from '@chakra-ui/react'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { AppHeader } from '../common/AppHeader'
import { PointerLayer } from './PointerLayer'
import { QrCodeGuide } from './QrCodeGuide'
import type { PointerPosition } from '../../domain/pointer'
import { defaultPointerPosition } from '../../domain/pointer'

export const Monitor: FC = () => {
  const roomId = useRoomId({ generateIfMissing: true })
  const [position, setPosition] = useState<PointerPosition>(defaultPointerPosition)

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

  const { disconnect, connectionStatus } = useWebRtcDataChannel({
    roomId,
    isInitiator: true,
    signalingUrl: getSignalingUrl(),
    onMessage: handleMessage,
  })
  const isConnected = connectionStatus === 'connected'

  return (
    <Box position="relative" h="100dvh" bg="bg">
      <Box position="absolute" top="0" insetX="0" px={8} py={3}>
        <AppHeader
          isConnected={isConnected}
          onDisconnect={isConnected ? disconnect : undefined}
        />
      </Box>
      {isConnected ? (
        <PointerLayer position={position} />
      ) : (
        <QrCodeGuide controllerUrl={controllerUrl} />
      )}
    </Box>
  )
}
