import type { FC } from 'react'
import { Badge, Flex, Heading } from '@chakra-ui/react'

type AppHeaderProps = {
  isConnected: boolean
}

// PC とスマホで共通のヘッダー。アプリ名と接続状態を表示する。
export const AppHeader: FC<AppHeaderProps> = ({ isConnected }) => {
  return (
    <Flex as="header" w="full" align="center" justify="space-between">
      <Heading as="h1" size="lg">
        smartphointer
      </Heading>
      <Badge colorPalette={isConnected ? 'green' : 'gray'}>
        {isConnected ? '接続済み' : '未接続'}
      </Badge>
    </Flex>
  )
}
