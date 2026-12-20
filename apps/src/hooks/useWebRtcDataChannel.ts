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
  isSignalingClosed: boolean
}

const buildSignalingUrl = (signalingUrl: string, roomId: string) =>
  `${signalingUrl}?room=${encodeURIComponent(roomId)}`

export const useWebRtcDataChannel = ({
  roomId,
  isInitiator,
  signalingUrl,
  onMessage,
}: UseWebRtcDataChannelOptions): UseWebRtcDataChannelResult => {
  const [isConnected, setIsConnected] = useState(false)
  // 切断後に Monitor が同じ roomId で次の接続を待てるよう、effect を張り直すための番号
  const [session, setSession] = useState(0)
  // 切れたときの session を覚えておく。真偽値にすると、やり直したときに false へ戻す処理が要るため
  const [closedSession, setClosedSession] = useState<number | null>(null)
  const channelRef = useRef<RTCDataChannel | null>(null)
  // onMessage を effect の依存に入れると、呼び出し側が関数を作り直すたびに接続が張り直されるため、Effect Event 経由で呼ぶ
  const handleMessage = useEffectEvent((data: string) => onMessage?.(data))

  const send = useCallback((data: string) => {
    const channel = channelRef.current
    if (channel?.readyState === 'open') {
      channel.send(data)
    }
  }, [])

  const disconnect = () => {
    channelRef.current?.close()
  }

  useEffect(() => {
    if (!roomId) {
      return
    }

    let offerStarted = false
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

    // 相手と通信できなくなったときの後始末。PC は接続をやり直して次のスマホを待つ
    const handleClose = () => {
      setIsConnected(false)
      if (isInitiator) setSession((value) => value + 1)
    }

    const setupDataChannel = (channel: RTCDataChannel) => {
      channelRef.current = channel

      channel.onopen = () => {
        setIsConnected(true)
        // P2P が確立したらシグナリングは不要なので閉じる。自分で閉じるときは、切れたとは扱わない
        ws.onclose = null
        ws.close()
      }

      channel.onclose = handleClose

      channel.onmessage = (event) => {
        handleMessage(String(event.data))
      }
    }

    // 相手のスリープや電波切れでは、データチャネルの close が届くまで 1 分以上かかることがある。
    // ICE が failed になった時点で後始末をする（通信が途絶えたあとは、データチャネルを閉じても close が来ないため直接呼ぶ）
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') handleClose()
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
      if (!pc.remoteDescription) {
        pendingCandidates.push(candidate)
        return
      }
      // candidate が 1 つ失敗しても、ほかの candidate で接続できることがあるため、例外にせずログだけにする
      try {
        await pc.addIceCandidate(candidate)
      } catch (error) {
        console.error(error)
      }
    }

    const flushPendingCandidates = async () => {
      const candidates = pendingCandidates
      pendingCandidates = []
      for (const candidate of candidates) {
        await addIceCandidate(candidate)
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

    // Cloud Run はつないだままの WebSocket をタイムアウト（既定 5 分）で切り、相手が来てもつながらなくなる。
    // つなぎ直すとタブを開いている間ずっとサーバー代がかかるため、つなぎ直さずに画面で再読み込みを促す
    ws.onclose = () => setClosedSession(session)

    ws.onmessage = async (event) => {
      await handleSignal(JSON.parse(String(event.data)) as SignalingMessage)
    }

    return () => {
      // 張り直しのための close で onclose が動くと、張り直しが繰り返されるため外しておく
      if (channelRef.current) channelRef.current.onclose = null
      channelRef.current?.close()
      pc.close()
      ws.onclose = null
      ws.close()
      channelRef.current = null
    }
  }, [isInitiator, roomId, signalingUrl, session])

  return { send, disconnect, isConnected, isSignalingClosed: closedSession === session }
}
