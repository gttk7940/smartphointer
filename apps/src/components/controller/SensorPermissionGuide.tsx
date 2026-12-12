import type { FC } from 'react'
import { Button, Flex, Heading, Image, Text, VStack } from '@chakra-ui/react'
import phoneMotion from '../../assets/phone-motion.svg'

type SensorPermissionGuideProps = {
  onRequestPermission: () => void
}

export const SensorPermissionGuide: FC<SensorPermissionGuideProps> = ({
  onRequestPermission,
}) => {
  return (
    <Flex direction="column" flex="1" minH="0" w="full">
      <Heading as="h2" size="md">
        センサの許可
      </Heading>
      <VStack flex="1" minH="0" justify="center" gap={7}>
        <Image src={phoneMotion} alt="" minH="0" objectFit="contain" />
        <Text textAlign="center" fontSize="lg" fontWeight="bold">
          下のボタンを押して
          <br />
          センサの使用を許可してください
        </Text>
      </VStack>
      <Button size="xl" w="full" colorPalette="red" onClick={onRequestPermission}>
        センサの使用を許可
      </Button>
    </Flex>
  )
}
