import { useEffect } from 'react'
import type { FC } from 'react'
import { VStack } from '@chakra-ui/react'
import { useDeviceOrientation } from '../../hooks/useDeviceOrientation'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { usePointer } from '../../hooks/usePointer'
import { AppHeader } from '../common/AppHeader'
import { NoRoomScreen } from './NoRoomScreen'
import { ControlScreen } from './ControlScreen'

// スマホ側の親コンポーネント。状態を持ち、どの画面を表示するかを決める。
export const Controller: FC = () => {
  const roomId = useRoomId()
  const { orientation, handleRequestDeviceOrientationPermission } =
    useDeviceOrientation()
  const { position, step, startCalibration, confirmTopLeft, confirmBottomRight } =
    usePointer(orientation)
  const { send, isConnected } = useWebRtcDataChannel({
    roomId,
    isInitiator: false,
    signalingUrl: getSignalingUrl(),
  })

  useEffect(() => {
    if (!roomId || !isConnected || !position) return
    send(JSON.stringify({ type: 'pointer', payload: position }))
  }, [isConnected, position, roomId, send])

  return (
    <VStack minH="100vh" p={5} gap={5}>
      <AppHeader isConnected={isConnected} />
      {roomId ? (
        <ControlScreen
          step={step}
          onRequestPermission={handleRequestDeviceOrientationPermission}
          onStartCalibration={startCalibration}
          onConfirmTopLeft={confirmTopLeft}
          onConfirmBottomRight={confirmBottomRight}
        />
      ) : (
        <NoRoomScreen />
      )}
    </VStack>
  )
}
