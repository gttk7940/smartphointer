import type { FC } from 'react'
import { Button, Center, VStack } from '@chakra-ui/react'
import type { CalibrationStep } from '../../hooks/usePointer'

type ControlScreenProps = {
  step: CalibrationStep
  onRequestPermission: () => void
  onStartCalibration: () => void
  onConfirmTopLeft: () => void
  onConfirmBottomRight: () => void
}

// センサの許可と位置の調整を行う画面。
export const ControlScreen: FC<ControlScreenProps> = ({
  step,
  onRequestPermission,
  onStartCalibration,
  onConfirmTopLeft,
  onConfirmBottomRight,
}) => {
  const action = {
    idle: { label: '位置を調整', onClick: onStartCalibration },
    topLeft: { label: '左上端を指しています', onClick: onConfirmTopLeft },
    bottomRight: { label: '右下端を指しています', onClick: onConfirmBottomRight },
  }[step]

  return (
    <VStack flex="1" w="full">
      <Button onClick={onRequestPermission}>センサの使用を許可</Button>
      <Center flex="1">
        <Button w="75vw" h="75vw" fontSize="xl" onClick={action.onClick}>
          {action.label}
        </Button>
      </Center>
    </VStack>
  )
}
