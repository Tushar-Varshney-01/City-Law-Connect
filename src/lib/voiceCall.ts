import { useEffect, useRef, useState } from 'react'
import AgoraRTC, { IAgoraRTCClient, ILocalAudioTrack } from 'agora-rtc-sdk-ng'

const AGORA_APP_ID = import.meta.env.VITE_AGORA_APP_ID || 'ac8fff6b2c224e87990ce6c0590c3762'

type JoinOptions = {
  channelName: string
  token?: string | null
  uid?: string | number | null
}

export function useAgoraVoiceCall() {
  const clientRef = useRef<IAgoraRTCClient | null>(null)
  const localTrackRef = useRef<ILocalAudioTrack | null>(null)
  const timerRef = useRef<number | null>(null)
  const [joined, setJoined] = useState(false)
  const [muted, setMuted] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [connecting, setConnecting] = useState(false)

  const ensureClient = () => {
    if (!clientRef.current) {
      clientRef.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' })
      clientRef.current.on('user-published', async (user, mediaType) => {
        if (!clientRef.current) return
        await clientRef.current.subscribe(user, mediaType)
        if (mediaType === 'audio') {
          user.audioTrack?.play()
        }
      })
    }
    return clientRef.current
  }

  const join = async ({ channelName, token = null, uid = null }: JoinOptions) => {
    if (joined || connecting) return
    setConnecting(true)
    const client = ensureClient()
    await client.join(AGORA_APP_ID, channelName, token, uid ?? undefined)
    localTrackRef.current = await AgoraRTC.createMicrophoneAudioTrack()
    await client.publish([localTrackRef.current])
    setJoined(true)
    setMuted(false)
    setElapsedSeconds(0)
    if (timerRef.current) window.clearInterval(timerRef.current)
    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
    setConnecting(false)
  }

  const leave = async () => {
    const client = clientRef.current
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    setElapsedSeconds(0)
    if (localTrackRef.current) {
      localTrackRef.current.stop()
      localTrackRef.current.close()
      localTrackRef.current = null
    }
    if (client) {
      await client.leave()
    }
    setJoined(false)
    setMuted(false)
    setConnecting(false)
  }

  const toggleMute = async () => {
    if (!localTrackRef.current) return
    const nextMuted = !muted
    await localTrackRef.current.setEnabled(!nextMuted)
    setMuted(nextMuted)
  }

  useEffect(() => {
    return () => {
      leave()
    }
  }, [])

  return {
    joined,
    muted,
    connecting,
    elapsedSeconds,
    join,
    leave,
    toggleMute,
  }
}
