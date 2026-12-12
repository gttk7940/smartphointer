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
  return (
    <Dialog.Root
      role="alertdialog"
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
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">キャンセル</Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="red" onClick={onConfirm}>
                接続を切る
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
