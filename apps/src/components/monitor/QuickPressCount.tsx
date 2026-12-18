import type { FC } from 'react'
import { Button, Center, HStack, Text } from '@chakra-ui/react'

// 0 に近づくほど赤くして、急ぐべきマスを目立たせる。添字が数字に対応する
const countColors = ['red.600', 'orange.600', 'yellow.600', 'yellow.500', 'green.500', 'green.600']

type CountButtonProps = {
  count: number
  onClick: () => void
}

export const CountButton: FC<CountButtonProps> = ({ count, onClick }) => (
  <Button
    boxSize={24}
    rounded="2xl"
    bg={countColors[count]}
    color="white"
    fontSize="5xl"
    fontWeight="bold"
    borderWidth="3px"
    borderColor="fg"
    // 0 が出るのはゲームオーバーになったときだけなので、原因のマスとして外側の輪で目立たせる
    outline={count === 0 ? '3px solid' : undefined}
    outlineColor="red.500/50"
    outlineOffset="4px"
    onClick={onClick}
  >
    {count}
  </Button>
)

export const CountColorSamples: FC = () => (
  // 5 から 0 の順に並べたいので、添字の順の countColors を逆向きに並べる
  <HStack py={5} gap={3} justify="center" flexDirection="row-reverse" bg="bg.subtle" rounded="xl">
    {countColors.map((color, count) => (
      <Center key={count} boxSize={14} rounded="xl" bg={color} borderWidth="2px" borderColor="fg">
        <Text color="white" fontSize="2xl" fontWeight="bold">
          {count}
        </Text>
      </Center>
    ))}
  </HStack>
)
