import { useEffect } from 'react'
import type { FC } from 'react'
import { VStack } from '@chakra-ui/react'
import { useDeviceOrientation } from '../../hooks/useDeviceOrientation'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import type { ControllerMessage } from '../../domain/controllerMessage'
import { usePointer } from '../../hooks/usePointer'
import { AppHeader } from '../common/AppHeader'
import { SensorPermissionGuide } from './SensorPermissionGuide'
import { CalibrationGuide } from './CalibrationGuide'
import { Clicker } from './Clicker'
import { NotConnectedGuide } from './NotConnectedGuide'

export const Controller: FC = () => {
  const roomId = useRoomId()
  const { orientation, isPermitted, handleRequestDeviceOrientationPermission } =
    useDeviceOrientation()
  const { position, step, startCalibration, confirmTopLeft, confirmBottomRight } =
    usePointer(orientation)
  const { send, disconnect, isConnected } = useWebRtcDataChannel({
    roomId,
    isInitiator: false,
    signalingUrl: getSignalingUrl(),
  })

  useEffect(() => {
    if (!isConnected || !position) return
    send(JSON.stringify({ type: 'pointer', payload: position } satisfies ControllerMessage))
  }, [isConnected, position, send])

  const sendPress = (isPressed: boolean) => {
    send(JSON.stringify({ type: 'press', payload: { isPressed } } satisfies ControllerMessage))
  }

  const sendPressCancel = () => {
    send(JSON.stringify({ type: 'pressCancel' } satisfies ControllerMessage))
  }

  // センサーの許可前は位置調整の画面に進めないため、やり直しの項目も出さない
  const canRecalibrate = isConnected && isPermitted

  const renderScreen = () => {
    if (!isConnected) return <NotConnectedGuide />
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
        return <Clicker onPressChange={sendPress} onPressCancel={sendPressCancel} />
    }
  }

  return (
    // iOS Safari の 100vh はツールバーが隠れたときの高さになり、表示中は下端のボタンがはみ出すため dvh を使う
    <VStack minH="100dvh" p={5} gap={5} bg="bg.subtle">
      <AppHeader
        isConnected={isConnected}
        onRecalibrate={canRecalibrate ? startCalibration : undefined}
        onDisconnect={isConnected ? disconnect : undefined}
      />
      {renderScreen()}
    </VStack>
  )
}
