import type { FC } from 'react'
import { Button, Text, VStack } from '@chakra-ui/react'

type ReadyScreenProps = {
  onRecalibrate: () => void
}

export const ReadyScreen: FC<ReadyScreenProps> = ({ onRecalibrate }) => {
  return (
    <VStack flex="1" justify="center" gap={8}>
      <Text textAlign="center">
        位置の調整が完了しました
        <br />
        スマホを動かすとポインターが動きます
      </Text>
      {/* デザイン案ではメニューに置く操作だが、メニューを作るまではやり直す手段がなくなるため画面に置く */}
      <Button variant="outline" onClick={onRecalibrate}>
        位置の調整をやり直す
      </Button>
    </VStack>
  )
}
