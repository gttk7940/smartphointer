import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'

type SignalingMessage =
  | { type: 'ready' }
  | { type: 'offer'; payload: RTCSessionDescriptionInit }
  | { type: 'answer'; payload: RTCSessionDescriptionInit }
  | { type: 'candidate'; payload: RTCIceCandidateInit }

type UseWebRtcDataChannelOptions = {
  roomId: string | null
  isInitiator: boolean
  signalingUrl: string
  onMessage?: (data: string) => void
}

type UseWebRtcDataChannelResult = {
  send: (data: string) => void
  disconnect: () => void
  isConnected: boolean
}

// ICE の接続状態が disconnected になってから、切断とみなすまでの時間
// disconnected は電波の一時的な乱れでも起き、すぐに connected へ戻ることがあるため、少し待つ
const disconnectedGracePeriod = 5000

const buildSignalingUrl = (signalingUrl: string, roomId: string) =>
  `${signalingUrl}?room=${encodeURIComponent(roomId)}`

const parseMessage = (data: unknown): SignalingMessage | null => {
  try {
    return JSON.parse(String(data)) as SignalingMessage
  } catch (error) {
    console.error(error)
    return null
  }
}

export const useWebRtcDataChannel = ({
  roomId,
  isInitiator,
  signalingUrl,
  onMessage,
}: UseWebRtcDataChannelOptions): UseWebRtcDataChannelResult => {
  const [isConnected, setIsConnected] = useState(false)
  // 切断後に Monitor が同じ roomId で次の接続を待てるよう、effect を張り直すための番号
  const [session, setSession] = useState(0)
  const channelRef = useRef<RTCDataChannel | null>(null)
  // onMessage を effect の依存に入れると、呼び出し側が関数を作り直すたびに接続が張り直されるため、Effect Event 経由で呼ぶ
  const handleMessage = useEffectEvent((data: string) => onMessage?.(data))

  const send = useCallback((data: string) => {
    const channel = channelRef.current
    if (channel?.readyState === 'open') {
      channel.send(data)
    }
  }, [])

  const disconnect = useCallback(() => {
    channelRef.current?.close()
  }, [])

  useEffect(() => {
    if (!roomId) {
      return
    }

    let offerStarted = false
    let isClosed = false
    let disconnectedTimer: ReturnType<typeof setTimeout> | undefined
    // SDP が届く前の ICE candidate を一時保持する。
    let pendingCandidates: RTCIceCandidateInit[] = []

    const ws = new WebSocket(buildSignalingUrl(signalingUrl, roomId))
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }],
    })

    const sendSignal = (message: SignalingMessage) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message))
      }
    }

    // 相手と通信できなくなったときの後始末。データチャネルの close と ICE の失敗の両方から呼ばれるので、1 回だけ動かす
    const handleClose = () => {
      if (isClosed) return
      isClosed = true
      channelRef.current?.close()
      setIsConnected(false)
      if (isInitiator) setSession((value) => value + 1)
    }

    const setupDataChannel = (channel: RTCDataChannel) => {
      channelRef.current = channel

      channel.onopen = () => {
        setIsConnected(true)
        // P2P が確立したらシグナリングは不要なので閉じる。
        ws.close()
      }

      channel.onclose = handleClose

      channel.onmessage = (event) => {
        handleMessage(String(event.data))
      }
    }

    // 相手のスリープや電波切れでは、データチャネルの close が届くまで数十秒かかることがある。
    // その間ポインターが止まったまま「接続済み」になるのを避けるため、ICE の接続状態でも切断を検知する
    pc.onconnectionstatechange = () => {
      clearTimeout(disconnectedTimer)
      if (pc.connectionState === 'failed') handleClose()
      if (pc.connectionState === 'disconnected') {
        disconnectedTimer = setTimeout(handleClose, disconnectedGracePeriod)
      }
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal({ type: 'candidate', payload: event.candidate.toJSON() })
      }
    }

    if (isInitiator) {
      setupDataChannel(pc.createDataChannel('controller'))
    } else {
      pc.ondatachannel = (event) => {
        setupDataChannel(event.channel)
      }
    }

    const addIceCandidate = async (candidate: RTCIceCandidateInit) => {
      if (pc.remoteDescription) {
        await pc.addIceCandidate(candidate)
        return
      }
      pendingCandidates.push(candidate)
    }

    const flushPendingCandidates = async () => {
      if (pendingCandidates.length === 0) return
      const candidates = pendingCandidates
      pendingCandidates = []
      for (const candidate of candidates) {
        try {
          await pc.addIceCandidate(candidate)
        } catch (error) {
          console.error(error)
        }
      }
    }

    const startOffer = async () => {
      if (offerStarted) return
      offerStarted = true
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      sendSignal({ type: 'offer', payload: offer })
    }

    const handleSignal = async (message: SignalingMessage) => {
      switch (message.type) {
        case 'ready':
          if (!isInitiator) {
            // PC があとから部屋に入ると、スマホが先に送った ready は PC に届かないため、受け取ったら送り返す
            sendSignal({ type: 'ready' })
            return
          }
          // offer を作ったあとに ready が来るのは、接続の途中で前のスマホが抜けて別のスマホが来たとき。
          // 前のスマホとの RTCPeerConnection は使えないので、作り直して待ち直す
          if (offerStarted) {
            setSession((value) => value + 1)
            return
          }
          await startOffer()
          return
        case 'offer': {
          if (isInitiator) return
          await pc.setRemoteDescription(message.payload)
          await flushPendingCandidates()
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          sendSignal({ type: 'answer', payload: answer })
          return
        }
        case 'answer':
          if (!isInitiator) return
          await pc.setRemoteDescription(message.payload)
          await flushPendingCandidates()
          return
        case 'candidate':
          await addIceCandidate(message.payload)
      }
    }

    ws.onopen = () => {
      sendSignal({ type: 'ready' })
    }

    ws.onmessage = async (event) => {
      const message = parseMessage(event.data)
      if (!message) return
      await handleSignal(message)
    }

    return () => {
      // 張り直しのための close で onclose が動くと、張り直しが繰り返されるため外しておく
      if (channelRef.current) channelRef.current.onclose = null
      clearTimeout(disconnectedTimer)
      channelRef.current?.close()
      pc.close()
      ws.close()
      channelRef.current = null
    }
  }, [isInitiator, roomId, signalingUrl, session])

  return { send, disconnect, isConnected }
}
