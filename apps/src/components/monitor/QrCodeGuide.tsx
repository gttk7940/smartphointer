import type { FC } from 'react'
import { QrCode, Text, VStack } from '@chakra-ui/react'

type QrCodeGuideProps = {
  controllerUrl: string | null
}

export const QrCodeGuide: FC<QrCodeGuideProps> = ({ controllerUrl }) => {
  if (!controllerUrl) {
    return <Text>接続用 QR コードを準備中です。</Text>
  }

  return (
    <VStack>
      <Text>スマホのカメラで以下の接続用 QR コードを読み取ってください。</Text>
      <QrCode.Root value={controllerUrl} size="2xl">
        <QrCode.Frame>
          <QrCode.Pattern />
        </QrCode.Frame>
      </QrCode.Root>
    </VStack>
  )
}
