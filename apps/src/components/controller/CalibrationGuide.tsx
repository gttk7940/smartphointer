import type { FC } from 'react'
import { Button, Flex, Heading, HStack, Image, Progress, Text, VStack } from '@chakra-ui/react'
import pointingTopLeft from '../../assets/pointing-top-left.svg'
import pointingBottomRight from '../../assets/pointing-bottom-right.svg'

type CalibrationGuideProps = {
  corner: 'topLeft' | 'bottomRight'
  onConfirm: () => void
}

const totalSteps = 2

const contents = {
  topLeft: { currentStep: 1, cornerLabel: '左上端', illustration: pointingTopLeft },
  bottomRight: { currentStep: 2, cornerLabel: '右下端', illustration: pointingBottomRight },
}

export const CalibrationGuide: FC<CalibrationGuideProps> = ({ corner, onConfirm }) => {
  const { currentStep, cornerLabel, illustration } = contents[corner]

  return (
    <Flex direction="column" flex="1" minH="0" w="full">
      <Flex justify="space-between" align="center">
        <Heading as="h2" size="md">
          位置調整
        </Heading>
        <HStack>
          <Text textStyle="sm" fontWeight="bold">
            {currentStep} / {totalSteps}
          </Text>
          <Progress.Root value={currentStep} max={totalSteps} w={16} colorPalette="red">
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
        </HStack>
      </Flex>
      <VStack flex="1" minH="0" justify="center" gap={8}>
        <Image src={illustration} alt="" minH="0" objectFit="contain" />
        <Text textAlign="center" fontSize="xl" fontWeight="bold">
          スマホの上部を
          <br />
          モニターの{cornerLabel}に向けた状態で
          <br />
          下のボタンを押してください
        </Text>
      </VStack>
      <Button size="xl" w="full" colorPalette="red" onClick={onConfirm}>
        モニターの{cornerLabel}を指しています
      </Button>
    </Flex>
  )
}
