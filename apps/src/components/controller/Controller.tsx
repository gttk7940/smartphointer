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
import { SensorPermissionScreen } from './SensorPermissionScreen'
import { CalibrationScreen } from './CalibrationScreen'
import { ReadyScreen } from './ReadyScreen'

export const Controller: FC = () => {
  const roomId = useRoomId()
  const { orientation, isPermitted, handleRequestDeviceOrientationPermission } =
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

  const renderScreen = () => {
    if (!roomId) return <NoRoomScreen />
    if (!isPermitted) {
      return (
        <SensorPermissionScreen onRequestPermission={handleRequestDeviceOrientationPermission} />
      )
    }
    switch (step) {
      case 'topLeft':
        return <CalibrationScreen corner="topLeft" onConfirm={confirmTopLeft} />
      case 'bottomRight':
        return <CalibrationScreen corner="bottomRight" onConfirm={confirmBottomRight} />
      case 'done':
        return <ReadyScreen onRecalibrate={startCalibration} />
    }
  }

  return (
    <VStack minH="100vh" p={5} gap={5}>
      <AppHeader isConnected={isConnected} />
      {renderScreen()}
    </VStack>
  )
}
