import { Mic, MicOff, PhoneOff } from 'lucide-react'

type OngoingCallPanelProps = {
  status: 'ringing' | 'ongoing'
  connecting?: boolean
  elapsedSeconds: number
  muted: boolean
  onToggleMute: () => void
  onEnd: () => void
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export default function OngoingCallPanel({
  status,
  connecting,
  elapsedSeconds,
  muted,
  onToggleMute,
  onEnd,
}: OngoingCallPanelProps) {
  const label = status === 'ringing' ? 'Connecting securely...' : 'Call in progress'

  return (
    <div className="rounded-2xl border border-border/60 bg-white/95 p-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-secondary">{label}</div>
          <div className="text-lg font-semibold text-foreground">
            {status === 'ongoing' ? formatDuration(elapsedSeconds) : '--:--'}
          </div>
        </div>
        {connecting && (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Joining...</span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMute}
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-secondary transition hover:border-primary/30 hover:text-primary"
        >
          {muted ? (
            <span className="inline-flex items-center gap-2"><MicOff className="h-4 w-4" /> Unmute</span>
          ) : (
            <span className="inline-flex items-center gap-2"><Mic className="h-4 w-4" /> Mute</span>
          )}
        </button>
        <button
          type="button"
          onClick={onEnd}
          className="flex-1 rounded-xl bg-red-500 px-3 py-2 text-sm font-semibold text-white shadow-md shadow-red-500/30 transition hover:bg-red-600"
        >
          <span className="inline-flex items-center gap-2"><PhoneOff className="h-4 w-4" /> End</span>
        </button>
      </div>
    </div>
  )
}
