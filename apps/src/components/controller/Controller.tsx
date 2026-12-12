import { useEffect, useState } from 'react'
import type { FC } from 'react'
import { VStack } from '@chakra-ui/react'
import { useDeviceOrientation } from '../../hooks/useDeviceOrientation'
import { useWebRtcDataChannel } from '../../hooks/useWebRtcDataChannel'
import { useRoomId } from '../../hooks/useRoomId'
import { getSignalingUrl } from '../../domain/signaling'
import { usePointer } from '../../hooks/usePointer'
import { AppHeader } from '../common/AppHeader'
import { HelpDialog, type HelpStep } from '../common/HelpDialog'
import { QrScanGuide } from './QrScanGuide'
import { SensorPermissionGuide } from './SensorPermissionGuide'
import { CalibrationGuide } from './CalibrationGuide'
import { Clicker } from './Clicker'

const helpSteps: HelpStep[] = [
  {
    title: 'センサの使用を許可する',
    description: '「センサの使用を許可」ボタンを押します。',
  },
  {
    title: '位置を調整する',
    description: 'スマホの上部をモニターの左上端、右下端に向けて、それぞれボタンを押します。',
  },
  {
    title: 'ポインターを動かす',
    description: 'スマホを動かすとポインターが動きます。',
  },
]

export const Controller: FC = () => {
  const [isHelpOpen, setIsHelpOpen] = useState(false)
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

  // センサの許可前は位置調整の画面に進めないため、やり直しの項目も出さない
  const canRecalibrate = roomId !== null && isPermitted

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
      <AppHeader
        isConnected={isConnected}
        menuItems={[
          { value: 'help', label: '使い方', onSelect: () => setIsHelpOpen(true) },
          ...(canRecalibrate
            ? [{ value: 'recalibrate', label: '位置の調整をやり直す', onSelect: startCalibration }]
            : []),
        ]}
      />
      <HelpDialog open={isHelpOpen} onClose={() => setIsHelpOpen(false)} steps={helpSteps} />
      {renderScreen()}
    </VStack>
  )
}
