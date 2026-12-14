import type { FC } from 'react'
import { Box, Button, Dialog, HStack, Image, Portal, Text } from '@chakra-ui/react'
import type { FruitKind } from '../../../domain/fruitShooting'
import { fruitKinds } from '../../../domain/fruitShooting'
import { fruitImages } from './fruitImages'

type IntroDialogProps = {
  open: boolean
  onStart: () => void
}

export const IntroDialog: FC<IntroDialogProps> = ({ open, onStart }) => {
  return (
    // スタートを押す以外に閉じる操作がないので、onOpenChange は受け取らず開いたままにする
    <Dialog.Root open={open} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px={6}>
          <Dialog.Content>
            <Dialog.Header justifyContent="center">
              <Dialog.Title fontSize="2xl">フルーツシューティング</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text color="fg.muted">
                向こうの大砲から、フルーツが飛んできます。ポインターを合わせてクリックし、ぶつかる前に撃ち落としてください。ぶつかるとゲームオーバーです。時間制限はなく、少しずつ速くなります。
              </Text>
              <Box mt={5} px={5} py={1} bg="bg.subtle" rounded="xl">
                {(Object.keys(fruitKinds) as FruitKind[]).map((kind) => (
                  <HStack key={kind} h={16} gap={4}>
                    <Image src={fruitImages[kind]} alt="" boxSize={12} />
                    <Text flex="1" fontWeight="bold">
                      {fruitKinds[kind].name}
                    </Text>
                    <Text fontSize="2xl" fontWeight="bold">
                      {fruitKinds[kind].points}
                      <Text as="span" fontSize="sm" ms={1}>
                        点
                      </Text>
                    </Text>
                  </HStack>
                ))}
              </Box>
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
