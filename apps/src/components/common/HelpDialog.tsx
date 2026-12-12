import type { FC } from 'react'
import { Button, Dialog, List, Portal, Text } from '@chakra-ui/react'

export type HelpStep = {
  title: string
  description: string
}

type HelpDialogProps = {
  open: boolean
  onClose: () => void
  steps: HelpStep[]
}

export const HelpDialog: FC<HelpDialogProps> = ({ open, onClose, steps }) => {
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
        <Dialog.Positioner>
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
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
