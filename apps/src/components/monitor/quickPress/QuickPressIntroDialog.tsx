import type { FC } from 'react'
import { Button, Center, Dialog, HStack, List, Portal, Text } from '@chakra-ui/react'
import { countColors } from '../../../domain/quickPress'

type QuickPressIntroDialogProps = {
  open: boolean
  onStart: () => void
  onBackToHome: () => void
}

export const QuickPressIntroDialog: FC<QuickPressIntroDialogProps> = ({ open, onStart, onBackToHome }) => {
  return (
    // どちらかのボタンを選ぶまで閉じないよう、onOpenChange は受け取らない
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
              {/* 5 から 0 の順に並べたいので、添字の順の countColors を逆向きに並べる */}
              <HStack py={5} gap={3} justify="center" flexDirection="row-reverse" bg="bg.subtle" rounded="xl">
                {countColors.map((color, count) => (
                  <Center key={count} boxSize={14} rounded="xl" bg={color} borderWidth="2px" borderColor="fg">
                    <Text color="white" fontSize="2xl" fontWeight="bold">
                      {count}
                    </Text>
                  </Center>
                ))}
              </HStack>
            </Dialog.Body>
            <Dialog.Footer flexDirection="column" alignItems="center">
              <Button colorPalette="red" size="xl" w={60} onClick={onStart}>
                スタート
              </Button>
              <Button variant="outline" size="lg" w={60} onClick={onBackToHome}>
                ホームにもどる
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
