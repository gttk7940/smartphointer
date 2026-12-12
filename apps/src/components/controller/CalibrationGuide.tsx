import type { FC } from 'react'
import { Box, Button, Center, Flex, Heading, HStack, Text } from '@chakra-ui/react'

type CalibrationGuideProps = {
  corner: 'topLeft' | 'bottomRight'
  onConfirm: () => void
}

const totalSteps = 2

const contents = {
  topLeft: { currentStep: 1, cornerLabel: '左上端' },
  bottomRight: { currentStep: 2, cornerLabel: '右下端' },
}

export const CalibrationGuide: FC<CalibrationGuideProps> = ({ corner, onConfirm }) => {
  const { currentStep, cornerLabel } = contents[corner]

  return (
    <Flex direction="column" flex="1" w="full">
      <Flex justify="space-between" align="center">
        <Heading as="h2" size="md">
          位置調整
        </Heading>
        <HStack gap={1.5}>
          <Text textStyle="sm" fontWeight="bold">
            {currentStep} / {totalSteps}
          </Text>
          {Array.from({ length: totalSteps }, (_, i) => (
            <Box
              key={i}
              w={7}
              h={1.5}
              rounded="full"
              bg={i < currentStep ? 'fg' : 'border'}
            />
          ))}
        </HStack>
      </Flex>
      <Center flex="1">
        <Text textAlign="center" fontSize="xl" fontWeight="bold">
          スマホの上部を
          <br />
          モニターの{cornerLabel}に向けた状態で
          <br />
          下のボタンを押してください
        </Text>
      </Center>
      <Button size="xl" w="full" onClick={onConfirm}>
        モニターの{cornerLabel}を指しています
      </Button>
    </Flex>
  )
}
