import type { FC } from 'react'
import { HStack, Text } from '@chakra-ui/react'

type QuickPressScoreboardProps = {
  score: number
}

export const QuickPressScoreboard: FC<QuickPressScoreboardProps> = ({ score }) => {
  return (
    <HStack
      position="absolute"
      top={20}
      right={8}
      align="baseline"
      gap={3}
      px={5}
      py={2}
      bg="bg"
      borderWidth="2px"
      borderColor="fg"
      rounded="2xl"
      // 後ろにあるマスもクリックできるように、クリックを下へ通す
      pointerEvents="none"
    >
      <Text fontSize="sm" fontWeight="bold" letterSpacing="widest" color="fg.muted">
        SCORE
      </Text>
      <Text fontSize="5xl" fontWeight="bold" lineHeight="1">
        {score}
      </Text>
    </HStack>
  )
}
