import { useRef } from 'react'
import type { FC } from 'react'
import { Button, Dialog, Portal, Text } from '@chakra-ui/react'

type DisconnectDialogProps = {
  open: boolean
  description: string
  onConfirm: () => void
  onClose: () => void
}

export const DisconnectDialog: FC<DisconnectDialogProps> = ({
  open,
  description,
  onConfirm,
  onClose,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <Dialog.Root
      role="alertdialog"
      // 開いた直後に Enter を押しただけで切断されないよう、キャンセルにフォーカスを置く
      initialFocusEl={() => cancelRef.current}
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
              <Dialog.Title>確認</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text color="fg.muted">{description}</Text>
            </Dialog.Body>
            <Dialog.Footer flexDirection="column" alignItems="stretch">
              <Button colorPalette="red" onClick={onConfirm}>
                接続を切る
              </Button>
              <Dialog.ActionTrigger asChild>
                <Button ref={cancelRef} variant="outline">
                  キャンセル
                </Button>
              </Dialog.ActionTrigger>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
