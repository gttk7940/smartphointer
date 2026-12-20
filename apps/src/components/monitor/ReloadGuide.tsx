import type { FC } from 'react'
import { Button, Card, Center, Text, VStack } from '@chakra-ui/react'
import { LuRefreshCw } from 'react-icons/lu'

export const ReloadGuide: FC = () => {
  return (
    <Center h="full">
      <Card.Root>
        <Card.Body alignItems="center" gap={8} px={16} py={12}>
          <VStack gap={2}>
            <Text fontSize="xl" fontWeight="bold">
              接続の待ち時間が過ぎました
            </Text>
            <Text textAlign="center" color="fg.muted">
              再読み込みすると、新しい QR コードが表示されます。
            </Text>
          </VStack>
          <Button colorPalette="red" size="lg" onClick={() => window.location.reload()}>
            <LuRefreshCw />
            再読み込み
          </Button>
        </Card.Body>
      </Card.Root>
    </Center>
  )
}
