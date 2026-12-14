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
    <Flex direction="column" flex="1" w="full">
      <Heading as="h2" size="md">
        センサーの許可
      </Heading>
      <VStack flex="1" justify="center" gap={7}>
        <Image src={phoneMotion} alt="" w="44" />
        <Text textAlign="center" fontSize="lg" fontWeight="bold">
          下のボタンを押して
          <br />
          センサーの使用を許可してください
        </Text>
      </VStack>
      <Button size="xl" w="full" colorPalette="red" onClick={onRequestPermission}>
        センサーの使用を許可
      </Button>
    </Flex>
  )
}
