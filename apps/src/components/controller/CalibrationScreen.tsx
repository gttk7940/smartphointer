import type { FC } from 'react'
import { Button, Heading, Text, VStack } from '@chakra-ui/react'

type CalibrationScreenProps = {
  corner: 'topLeft' | 'bottomRight'
  onConfirm: () => void
}

const contents = {
  topLeft: { progress: '1 / 2', cornerLabel: '左上端' },
  bottomRight: { progress: '2 / 2', cornerLabel: '右下端' },
}

export const CalibrationScreen: FC<CalibrationScreenProps> = ({ corner, onConfirm }) => {
  const { progress, cornerLabel } = contents[corner]

  return (
    <VStack flex="1" justify="center" gap={8}>
      <VStack gap={1}>
        <Heading as="h2" size="md">
          位置調整
        </Heading>
        <Text color="fg.muted">{progress}</Text>
      </VStack>
      <Text textAlign="center">
        スマホの上部を
        <br />
        モニターの{cornerLabel}に向けた状態で
        <br />
        下のボタンを押してください
      </Text>
      <Button size="xl" onClick={onConfirm}>
        {cornerLabel}を指しています
      </Button>
    </VStack>
  )
}
