import type { FC } from 'react'
import { Heading, Image, Text, VStack } from '@chakra-ui/react'
import disconnected from '../../assets/disconnected.svg'

export const DisconnectedGuide: FC = () => {
  return (
    <VStack flex="1" justify="center" gap={8}>
      <Image src={disconnected} alt="" w="44" />
      <VStack gap={3}>
        <Heading as="h2" size="xl">
          接続が切れました
        </Heading>
        <Text textAlign="center" color="fg.muted">
          このタブを閉じてください。
          <br />
          もう一度使うときは、
          <br />
          モニターに表示された QR コードを
          <br />
          スマホのカメラで読み取ってください。
        </Text>
      </VStack>
    </VStack>
  )
}
