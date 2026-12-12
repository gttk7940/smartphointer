import type { FC } from 'react'
import { Badge, Text, VStack } from '@chakra-ui/react'
import { LuCheck } from 'react-icons/lu'

export const Clicker: FC = () => {
  return (
    <VStack flex="1" justify="center" gap={10}>
      <Badge colorPalette="green" size="lg" rounded="full">
        <LuCheck />
        位置の調整が完了しました
      </Badge>
      <Text textAlign="center" color="fg.muted">
        スマホを動かすとポインターが動きます
      </Text>
    </VStack>
  )
}
