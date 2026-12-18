import type { FC } from 'react'
import { Badge, Button, Text, VStack } from '@chakra-ui/react'
import { LuCheck } from 'react-icons/lu'

type ClickerProps = {
  onPressChange: (isPressed: boolean) => void
  onPressCancel: () => void
}

export const Clicker: FC<ClickerProps> = ({ onPressChange, onPressCancel }) => {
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
        onPointerDown={() => onPressChange(true)}
        onPointerUp={() => onPressChange(false)}
        onPointerCancel={onPressCancel}
      >
        クリック
      </Button>
      <Text textAlign="center" color="fg.muted">
        スマホを動かしてポインターを合わせ、
        <br />
        ボタンを押すとクリックします。
      </Text>
    </VStack>
  )
}
