import type { FC } from 'react'
import { Text, VStack } from '@chakra-ui/react'

export const ReadyScreen: FC = () => {
  return (
    <VStack flex="1" justify="center">
      <Text textAlign="center">
        位置の調整が完了しました
        <br />
        スマホを動かすとポインターが動きます
      </Text>
    </VStack>
  )
}
