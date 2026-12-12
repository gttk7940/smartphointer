import type { FC } from 'react'
import { Button, Text, VStack } from '@chakra-ui/react'

type SensorPermissionScreenProps = {
  onRequestPermission: () => void
}

export const SensorPermissionScreen: FC<SensorPermissionScreenProps> = ({
  onRequestPermission,
}) => {
  return (
    <VStack flex="1" justify="center" gap={8}>
      <Text textAlign="center">
        下のボタンを押して
        <br />
        センサの使用を許可してください
      </Text>
      <Button size="xl" onClick={onRequestPermission}>
        センサの使用を許可
      </Button>
    </VStack>
  )
}
