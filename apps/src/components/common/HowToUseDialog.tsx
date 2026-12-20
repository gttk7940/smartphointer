import type { FC } from 'react'
import { Button, CloseButton, Dialog, List, Portal, Text } from '@chakra-ui/react'

const steps = [
  {
    title: 'モニターの QR コードを読み取る',
    description: 'スマホのカメラで読み取ると、スマホと接続します。',
  },
  {
    title: 'センサーの使用を許可する',
    description: 'スマホの画面にある「センサーの使用を許可」ボタンを押します。',
  },
  {
    title: '位置を調整する',
    description:
      '「位置調整」で、スマホをリモコンのように持ち、スマホの頭をモニターの左上端と右下端に向けながら、それぞれボタンを押します。',
  },
  {
    title: 'ポインターを動かす',
    description: 'スマホを動かすとポインターが動きます。「クリック」ボタンを押すと、クリックになります。',
  },
]

type HowToUseDialogProps = {
  open: boolean
  onClose: () => void
}

export const HowToUseDialog: FC<HowToUseDialogProps> = ({ open, onClose }) => {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open) onClose()
      }}
      placement="center"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px={6}>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>使い方</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <List.Root as="ol" gap={4}>
                {steps.map((step) => (
                  <List.Item key={step.title}>
                    <Text fontWeight="bold">{step.title}</Text>
                    <Text color="fg.muted">{step.description}</Text>
                  </List.Item>
                ))}
              </List.Root>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button>閉じる</Button>
              </Dialog.ActionTrigger>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton aria-label="閉じる" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
