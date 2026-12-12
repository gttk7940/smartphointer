import { useEffect } from 'react'
import type { FC } from 'react'
import { VStack } from '@chakra-ui/react'
import { useDeviceOrientation } from '../../hooks/useDeviceOrientation'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { usePointer } from '../../hooks/usePointer'
import { AppHeader } from '../common/AppHeader'
import { QrScanGuide } from './QrScanGuide'
import { SensorPermissionGuide } from './SensorPermissionGuide'
import { CalibrationGuide } from './CalibrationGuide'
import { Clicker } from './Clicker'

export const Controller: FC = () => {
  const roomId = useRoomId()
  const { orientation, isPermitted, handleRequestDeviceOrientationPermission } =
    useDeviceOrientation()
  const { position, step, confirmTopLeft, confirmBottomRight } =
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
    if (!roomId) return <QrScanGuide />
    if (!isPermitted) {
      return (
        <SensorPermissionGuide onRequestPermission={handleRequestDeviceOrientationPermission} />
      )
    }
    switch (step) {
      case 'topLeft':
        return <CalibrationGuide corner="topLeft" onConfirm={confirmTopLeft} />
      case 'bottomRight':
        return <CalibrationGuide corner="bottomRight" onConfirm={confirmBottomRight} />
      case 'done':
        return <Clicker />
    }
  }

  return (
    <VStack minH="100vh" p={5} gap={5}>
      <AppHeader isConnected={isConnected} />
      {renderScreen()}
    </VStack>
  )
}
