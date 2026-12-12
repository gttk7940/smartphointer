import { useState } from 'react'
import type { FC } from 'react'
import { Badge, Circle, Flex, Heading, HStack, IconButton, Menu, Portal } from '@chakra-ui/react'
import { LuEllipsisVertical } from 'react-icons/lu'
import { HowToUseDialog } from './HowToUseDialog'
import { DisconnectDialog } from './DisconnectDialog'

export type AppHeaderMenuItem = {
  value: string
  label: string
  onSelect: () => void
}

type AppHeaderProps = {
  isConnected: boolean
  menuItems?: AppHeaderMenuItem[]
  // 確認ダイアログの説明文は PC とスマホで違うため、呼び出し側から渡す
  disconnect?: {
    description: string
    onConfirm: () => void
  }
}

export const AppHeader: FC<AppHeaderProps> = ({ isConnected, menuItems = [], disconnect }) => {
  const [isHowToUseOpen, setIsHowToUseOpen] = useState(false)
  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false)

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
                {disconnect && (
                  <Menu.Item
                    value="disconnect"
                    color="fg.error"
                    onSelect={() => setIsDisconnectOpen(true)}
                  >
                    接続を切る
                  </Menu.Item>
                )}
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </HStack>
      <HowToUseDialog open={isHowToUseOpen} onClose={() => setIsHowToUseOpen(false)} />
      {disconnect && (
        <DisconnectDialog
          open={isDisconnectOpen}
          description={disconnect.description}
          onConfirm={() => {
            setIsDisconnectOpen(false)
            disconnect.onConfirm()
          }}
          onClose={() => setIsDisconnectOpen(false)}
        />
      )}
    </Flex>
  )
}
