import type { FC } from 'react'
import { Box, Button, Dialog, Portal, Text } from '@chakra-ui/react'

type GameOverDialogProps = {
  open: boolean
  score: number
  onRetry: () => void
  onBackToMenu: () => void
}

export const GameOverDialog: FC<GameOverDialogProps> = ({ open, score, onRetry, onBackToMenu }) => {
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
            <Dialog.Body>
              <Text color="fg.muted">フルーツがぶつかりました。</Text>
              <Box mt={5} py={4} bg="bg.subtle" rounded="xl">
                <Text fontSize="sm" fontWeight="bold" letterSpacing="widest" color="fg.muted">
                  SCORE
                </Text>
                <Text fontSize="6xl" fontWeight="bold" lineHeight="1.1">
                  {score}
                </Text>
              </Box>
            </Dialog.Body>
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
