import type { FC } from 'react'
import { Button, Center, Flex, Heading, Text } from '@chakra-ui/react'

type SensorPermissionGuideProps = {
  onRequestPermission: () => void
}

export const SensorPermissionGuide: FC<SensorPermissionGuideProps> = ({
  onRequestPermission,
}) => {
  return (
    <Flex direction="column" flex="1" w="full">
      <Heading as="h2" size="md">
        センサの許可
      </Heading>
      <Center flex="1">
        <Text textAlign="center" fontSize="lg" fontWeight="bold">
          下のボタンを押して
          <br />
          センサの使用を許可してください
        </Text>
      </Center>
      <Button size="xl" w="full" colorPalette="red" onClick={onRequestPermission}>
        センサの使用を許可
      </Button>
    </Flex>
  )
}
