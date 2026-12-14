import { useState } from 'react'
import type { FC, ReactNode } from 'react'
import { Box, Button, Center, HStack, Image, VStack } from '@chakra-ui/react'
import { FruitShooting } from './FruitShooting'
import { QuickPress } from './QuickPress'
import { fruitKinds } from '../../domain/fruitShooting'
import { countColors } from '../../domain/quickPress'

type Game = 'fruitShooting' | 'quickPress'

type GameButtonProps = {
  icon: ReactNode
  title: string
  onClick: () => void
}

const GameButton: FC<GameButtonProps> = ({ icon, title, onClick }) => (
  <Button
    variant="outline"
    w="xl"
    h={32}
    ps={8}
    pe={10}
    gap={6}
    justifyContent="flex-start"
    rounded="3xl"
    borderWidth="2px"
    borderColor="fg"
    fontSize="3xl"
    fontWeight="bold"
    onClick={onClick}
  >
    <HStack w={28} gap="0" align="end">
      {icon}
    </HStack>
    {title}
  </Button>
)

export const GameMenu: FC = () => {
  // 接続が切れるとこの画面ごと消えるので、次に接続したときはメニューから始まる
  const [game, setGame] = useState<Game | null>(null)
  const backToMenu = () => setGame(null)

  if (game === 'fruitShooting') return <FruitShooting onExit={backToMenu} />
  if (game === 'quickPress') return <QuickPress onExit={backToMenu} />

  return (
    <Center h="full">
      <VStack gap={8}>
        <GameButton
          title="フルーツシューティング"
          icon={
            <>
              <Image src={fruitKinds.watermelon.image} alt="" boxSize={16} />
              <Image src={fruitKinds.peach.image} alt="" boxSize={12} ms={-6} />
              <Image src={fruitKinds.strawberry.image} alt="" boxSize={10} ms={-5} />
            </>
          }
          onClick={() => setGame('fruitShooting')}
        />
        <GameButton
          title="5 × 5 早押し"
          icon={
            <HStack gap={1}>
              {[5, 2, 0].map((count) => (
                <Box key={count} w={9} h={12} rounded="lg" bg={countColors[count]} borderWidth="2px" borderColor="fg" />
              ))}
            </HStack>
          }
          onClick={() => setGame('quickPress')}
        />
      </VStack>
    </Center>
  )
}
