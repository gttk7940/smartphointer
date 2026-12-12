import type { FC } from 'react'
import { Badge, Flex, Heading, HStack, IconButton, Menu, Portal } from '@chakra-ui/react'

export type AppHeaderMenuItem = {
  value: string
  label: string
  onSelect: () => void
}

type AppHeaderProps = {
  isConnected: boolean
  menuItems: AppHeaderMenuItem[]
}

export const AppHeader: FC<AppHeaderProps> = ({ isConnected, menuItems }) => {
  return (
    <Flex as="header" w="full" align="center" justify="space-between">
      <Heading as="h1" size="lg">
        smartphointer
      </Heading>
      <HStack>
        <Badge colorPalette={isConnected ? 'green' : 'gray'}>
          {isConnected ? '接続済み' : '未接続'}
        </Badge>
        <Menu.Root>
          <Menu.Trigger asChild>
            <IconButton aria-label="メニュー" variant="outline" rounded="full">
              ⋮
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content>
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
    </Flex>
  )
}
