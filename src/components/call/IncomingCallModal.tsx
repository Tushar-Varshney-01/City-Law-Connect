import { Phone, X } from 'lucide-react'

type IncomingCallModalProps = {
  open: boolean
  callerLabel?: string
  onAccept: () => void
  onReject: () => void
}

export default function IncomingCallModal({ open, callerLabel, onAccept, onReject }: IncomingCallModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Phone className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm text-secondary">Incoming Call</div>
              <div className="text-lg font-semibold text-foreground">{callerLabel ?? 'Client'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onReject}
            className="rounded-full p-2 text-secondary transition hover:bg-slate-100"
            aria-label="Dismiss"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-secondary">Connect securely to assist this client.</p>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onReject}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-secondary transition hover:border-red-200 hover:text-red-600"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="flex-1 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md shadow-primary/30 transition hover:bg-primary-dark"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
