import type { FC } from 'react'
import { Card, Center, QrCode, Text, VStack } from '@chakra-ui/react'

type QrCodeGuideProps = {
  controllerUrl: string | null
}

export const QrCodeGuide: FC<QrCodeGuideProps> = ({ controllerUrl }) => {
  if (!controllerUrl) {
    return <Text>接続用 QR コードを準備中です。</Text>
  }

  return (
    <Center h="full">
      <Card.Root>
        <Card.Body alignItems="center" gap={8} px={16} py={12}>
          <QrCode.Root value={controllerUrl} size="2xl">
            <QrCode.Frame>
              <QrCode.Pattern />
            </QrCode.Frame>
          </QrCode.Root>
          <VStack gap={2}>
            <Text fontSize="xl" fontWeight="bold">
              スマホのカメラで QR コードを読み取ってください
            </Text>
            <Text textAlign="center" color="fg.muted">
              スマホがレーザーポインターになるアプリです。
              <br />
              詳しい使い方は右上の三点リーダーから。
            </Text>
          </VStack>
        </Card.Body>
      </Card.Root>
    </Center>
  )
}
