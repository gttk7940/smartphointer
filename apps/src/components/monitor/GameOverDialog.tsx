import type { FC, ReactNode } from 'react'
import { Button, Dialog, Portal } from '@chakra-ui/react'

type GameOverDialogProps = {
  open: boolean
  // ゲームによって、ぶつかった理由や最終スコアなどを表示する
  children?: ReactNode
  onRetry: () => void
  onBackToMenu: () => void
}

export const GameOverDialog: FC<GameOverDialogProps> = ({ open, children, onRetry, onBackToMenu }) => {
  return (
    // どちらかのボタンを選ぶまで閉じないよう、onOpenChange は受け取らない
    <Dialog.Root open={open} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px={6}>
          <Dialog.Content textAlign="center">
            <Dialog.Header justifyContent="center">
              <Dialog.Title fontSize="3xl" color="fg.error">
                ゲームオーバー
              </Dialog.Title>
            </Dialog.Header>
            {children && <Dialog.Body>{children}</Dialog.Body>}
            <Dialog.Footer flexDirection="column" alignItems="center">
              <Button colorPalette="red" size="xl" w={80} onClick={onRetry}>
                もう一度あそぶ
              </Button>
              <Button variant="outline" size="lg" w={80} onClick={onBackToMenu}>
                メニューにもどる
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
