import type { FC } from 'react'
import { Text, VStack } from '@chakra-ui/react'

// URL に ?room が無いとき（QR を読み取らずに開いたとき）の案内画面。
export const NoRoomScreen: FC = () => {
  return (
    <VStack>
      <Text>モニターで表示された QR コードをカメラで読み取って接続してください。</Text>
      <Text>スマホのカメラアプリを起動して QR を読み取ります。</Text>
    </VStack>
  )
}
