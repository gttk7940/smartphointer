import { useState } from 'react'
import type { FC } from 'react'
import { Badge, Circle, Flex, Heading, HStack, IconButton, Image, Menu, Portal } from '@chakra-ui/react'
import { LuEllipsisVertical } from 'react-icons/lu'
import { HowToUseDialog } from './HowToUseDialog'
import { DisconnectDialog } from './DisconnectDialog'
import appIcon from '../../assets/app-icon.svg'

type AppHeaderProps = {
  isConnected: boolean
  onRecalibrate?: () => void
  onDisconnect?: () => void
}

export const AppHeader: FC<AppHeaderProps> = ({ isConnected, onRecalibrate, onDisconnect }) => {
  const [isHowToUseOpen, setIsHowToUseOpen] = useState(false)
  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false)
  // 確認中に相手から切断されるとダイアログだけ消えて state が残り、次の接続で勝手に開くため、ここで閉じておく
  // effect で戻すと一瞬開いた状態が描画されるので、React の推奨どおり描画中に state を直す
  if (!onDisconnect && isDisconnectOpen) setIsDisconnectOpen(false)

  return (
    <Flex as="header" w="full" align="center" justify="space-between">
      <HStack>
        <Image src={appIcon} alt="" boxSize="7" />
        <Heading as="h1" size="lg">
          smartphointer
        </Heading>
      </HStack>
      <HStack>
        <Badge colorPalette={isConnected ? 'green' : 'gray'}>
          <Circle size="2" bg={isConnected ? 'green.solid' : 'fg.subtle'} />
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
                {onRecalibrate && (
                  <Menu.Item value="recalibrate" onSelect={onRecalibrate}>
                    位置の調整をやり直す
                  </Menu.Item>
                )}
                {onDisconnect && (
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
      {onDisconnect && (
        <DisconnectDialog
          open={isDisconnectOpen}
          onConfirm={() => {
            setIsDisconnectOpen(false)
            onDisconnect()
          }}
          onClose={() => setIsDisconnectOpen(false)}
        />
      )}
    </Flex>
  )
}
