import type { FC } from 'react'
import { Heading, Image, Text, VStack } from '@chakra-ui/react'
import notConnected from '../../assets/not-connected.svg'

export const NotConnectedGuide: FC = () => {
  return (
    <VStack flex="1" justify="center" gap={8}>
      <Image src={notConnected} alt="" w="44" />
      <VStack gap={3}>
        <Heading as="h2" size="xl">
          接続されていません
        </Heading>
        <Text textAlign="center" color="fg.muted">
          接続するには、
          <br />
          モニターに表示された QR コードを
          <br />
          スマホのカメラで読み取ってください。
        </Text>
      </VStack>
    </VStack>
  )
}
