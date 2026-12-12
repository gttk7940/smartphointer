import type { FC } from 'react'
import { Card, Center, QrCode, Text } from '@chakra-ui/react'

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
          <Text fontSize="xl" fontWeight="bold">
            スマホのカメラで以下の接続用 QR コードを読み取ってください。
          </Text>
          <QrCode.Root value={controllerUrl} size="2xl">
            <QrCode.Frame>
              <QrCode.Pattern />
            </QrCode.Frame>
          </QrCode.Root>
        </Card.Body>
      </Card.Root>
    </Center>
  )
}
