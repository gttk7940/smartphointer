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
import { DisconnectedGuide } from './DisconnectedGuide'

export const Controller: FC = () => {
  const roomId = useRoomId()
  const { orientation, isPermitted, handleRequestDeviceOrientationPermission } =
    useDeviceOrientation()
  const { position, step, startCalibration, confirmTopLeft, confirmBottomRight } =
    usePointer(orientation)
  const { send, disconnect, isConnected, isDisconnected } = useWebRtcDataChannel({
    roomId,
    isInitiator: false,
    signalingUrl: getSignalingUrl(),
  })

  useEffect(() => {
    if (!roomId || !isConnected || !position) return
    send(JSON.stringify({ type: 'pointer', payload: position }))
  }, [isConnected, position, roomId, send])

  // センサの許可前は位置調整の画面に進めないため、やり直しの項目も出さない
  const canRecalibrate = roomId !== null && isPermitted && !isDisconnected

  const renderScreen = () => {
    if (!roomId) return <QrScanGuide />
    if (isDisconnected) return <DisconnectedGuide />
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
    // iOS Safari の 100vh はツールバーが隠れたときの高さになり、表示中は下端のボタンがはみ出すため dvh を使う
    <VStack minH="100dvh" p={5} gap={5} bg="bg.subtle">
      <AppHeader
        isConnected={isConnected}
        menuItems={
          canRecalibrate
            ? [{ value: 'recalibrate', label: '位置の調整をやり直す', onSelect: startCalibration }]
            : []
        }
        disconnect={
          isConnected
            ? {
                description:
                  '接続を切ってよろしいですか？もう一度使うときは、モニターに表示された QR コードをスマホのカメラで読み取ってください。',
                onConfirm: disconnect,
              }
            : undefined
        }
      />
      {renderScreen()}
    </VStack>
  )
}
