import type { FC } from 'react'
import { Button, Dialog, List, Portal } from '@chakra-ui/react'
import { CountColorSamples } from './QuickPressCount'

type QuickPressIntroDialogProps = {
  open: boolean
  onStart: () => void
}

export const QuickPressIntroDialog: FC<QuickPressIntroDialogProps> = ({ open, onStart }) => {
  return (
    // スタートを押す以外に閉じる操作がないので、onOpenChange は受け取らず開いたままにする
    <Dialog.Root open={open} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px={6}>
          <Dialog.Content>
            <Dialog.Header justifyContent="center">
              <Dialog.Title fontSize="2xl">5 × 5 早押し</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <List.Root color="fg.muted" ps={5} mb={5}>
                <List.Item>マスに数字が出たら、0 になる前にクリックして消してください。</List.Item>
                <List.Item>数字は 5 から減っていき、0 になったらゲームオーバーです。</List.Item>
                <List.Item>数字が出る間隔は、だんだん短くなります。</List.Item>
              </List.Root>
              <CountColorSamples />
            </Dialog.Body>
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
