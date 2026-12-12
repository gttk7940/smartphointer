import { useCallback, useEffect, useRef, useState } from 'react'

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

// Initiator（Monitor）は切断後すぐ次の接続を待つため、disconnected になるのは Controller だけ
export type ConnectionStatus = 'waiting' | 'connected' | 'disconnected'

type UseWebRtcDataChannelResult = {
  send: (data: string) => void
  disconnect: () => void
  connectionStatus: ConnectionStatus
}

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
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('waiting')
  // 切断後に Monitor が同じ roomId で次の接続を待てるよう、effect を張り直すための番号
  const [session, setSession] = useState(0)
  const channelRef = useRef<RTCDataChannel | null>(null)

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
    // SDP が届く前の ICE candidate を一時保持する。
    let pendingCandidates: RTCIceCandidateInit[] = []

    const ws = new WebSocket(buildSignalingUrl(signalingUrl, roomId))
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }],
    })

    const closeSignaling = () => {
      if (ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
        return
      }
      ws.close()
    }

    const sendSignal = (message: SignalingMessage) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message))
      }
    }

    const sendReady = () => {
      sendSignal({ type: 'ready' })
    }

    const setupDataChannel = (channel: RTCDataChannel) => {
      channelRef.current = channel

      channel.onopen = () => {
        setConnectionStatus('connected')
        // P2P が確立したらシグナリングは不要なので閉じる。
        closeSignaling()
      }

      channel.onclose = () => {
        setConnectionStatus(isInitiator ? 'waiting' : 'disconnected')
        if (isInitiator) setSession((value) => value + 1)
      }

      channel.onerror = () => {
        setConnectionStatus('waiting')
      }

      channel.onmessage = (event) => {
        onMessage?.(String(event.data))
      }
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal({ type: 'candidate', payload: event.candidate.toJSON() })
      }
    }

    if (isInitiator) {
      setupDataChannel(pc.createDataChannel('signaling'))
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
          if (isInitiator) {
            await startOffer()
          }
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
      sendReady()
    }

    ws.onmessage = async (event) => {
      const message = parseMessage(event.data)
      if (!message) return
      await handleSignal(message)
    }

    return () => {
      // 張り直しのための close で onclose が動くと、張り直しが繰り返されるため外しておく
      if (channelRef.current) channelRef.current.onclose = null
      channelRef.current?.close()
      pc.close()
      ws.close()
      channelRef.current = null
    }
  }, [isInitiator, onMessage, roomId, signalingUrl, session])

  return {
    send,
    disconnect,
    connectionStatus: roomId ? connectionStatus : 'waiting',
  }
}
