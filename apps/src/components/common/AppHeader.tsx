import { useState } from 'react'
import type { FC } from 'react'
import { Badge, Circle, Flex, Heading, HStack, IconButton, Menu, Portal } from '@chakra-ui/react'
import { LuEllipsisVertical } from 'react-icons/lu'
import { HowToUseDialog } from './HowToUseDialog'

export type AppHeaderMenuItem = {
  value: string
  label: string
  onSelect: () => void
}

type AppHeaderProps = {
  isConnected: boolean
  menuItems?: AppHeaderMenuItem[]
}

export const AppHeader: FC<AppHeaderProps> = ({ isConnected, menuItems = [] }) => {
  const [isHowToUseOpen, setIsHowToUseOpen] = useState(false)

  return (
    <Flex as="header" w="full" align="center" justify="space-between">
      <HStack>
        <Circle size={3.5} bg="red.solid" />
        <Heading as="h1" size="lg">
          smartphointer
        </Heading>
      </HStack>
      <HStack>
        <Badge colorPalette={isConnected ? 'green' : 'gray'}>
          {isConnected ? '接続済み' : '未接続'}
        </Badge>
        <Menu.Root>
          <Menu.Trigger asChild>
            <IconButton aria-label="メニュー" variant="outline" rounded="full">
              <LuEllipsisVertical />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content>
                <Menu.Item value="how-to-use" onSelect={() => setIsHowToUseOpen(true)}>
                  使い方
                </Menu.Item>
                {menuItems.map((item) => (
                  <Menu.Item key={item.value} value={item.value} onSelect={item.onSelect}>
                    {item.label}
                  </Menu.Item>
                ))}
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </HStack>
      <HowToUseDialog open={isHowToUseOpen} onClose={() => setIsHowToUseOpen(false)} />
    </Flex>
  )
}
