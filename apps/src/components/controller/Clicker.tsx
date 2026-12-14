import type { FC } from 'react'
import { Badge, Button, Text, VStack } from '@chakra-ui/react'
import { LuCheck } from 'react-icons/lu'

type ClickerProps = {
  onPressChange: (isPressed: boolean) => void
}

export const Clicker: FC<ClickerProps> = ({ onPressChange }) => {
  return (
    <VStack flex="1" justify="center" gap={10}>
      <Badge colorPalette="green" size="lg" rounded="full">
        <LuCheck />
        位置の調整が完了しました
      </Badge>
      <Button
        colorPalette="red"
        boxSize="60"
        rounded="4xl"
        fontSize="3xl"
        // 長押ししたときに、文字の選択や拡大などスマホ標準の動きが割り込まないようにする
        userSelect="none"
        touchAction="manipulation"
        onPointerDown={() => onPressChange(true)}
        onPointerUp={() => onPressChange(false)}
        // 押したまま指がボタンの外に出たときも、押しっぱなしにならないよう離したことにする
        onPointerLeave={() => onPressChange(false)}
        onPointerCancel={() => onPressChange(false)}
      >
        クリック
      </Button>
      <Text textAlign="center" color="fg.muted">
        スマホを動かしてポインターを合わせ、
        <br />
        ボタンを押すとクリックになります。
      </Text>
    </VStack>
  )
}
