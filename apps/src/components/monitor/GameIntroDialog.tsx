import type { FC, ReactNode } from 'react'
import { Button, Dialog, Portal } from '@chakra-ui/react'

type GameIntroDialogProps = {
  open: boolean
  title: string
  children: ReactNode
  onStart: () => void
}

export const GameIntroDialog: FC<GameIntroDialogProps> = ({ open, title, children, onStart }) => {
  return (
    // スタートを押す以外に閉じる操作がないので、onOpenChange は受け取らず開いたままにする
    <Dialog.Root open={open} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px={6}>
          <Dialog.Content>
            <Dialog.Header justifyContent="center">
              <Dialog.Title fontSize="2xl">{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>{children}</Dialog.Body>
            <Dialog.Footer justifyContent="center">
              <Button colorPalette="red" size="xl" w={60} onClick={onStart}>
                スタート
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
