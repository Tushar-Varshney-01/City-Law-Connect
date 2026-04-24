import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'

export default function EmergencyButton() {
  return (
    <Link
      to="/emergency"
      className="group fixed bottom-6 right-6 z-50 flex items-center space-x-2 rounded-full bg-red-600 p-4 text-white shadow-lg shadow-red-500/40 transition hover:bg-red-700"
    >
      <span className="absolute -top-12 right-0 hidden whitespace-nowrap rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-lg group-hover:block">
        Immediate Legal Help
      </span>
      <span className="pointer-events-none absolute inset-0 rounded-full bg-red-500/50 opacity-70 blur-xl animate-pulse-soft" />
      <AlertCircle size={24} className="relative" />
      <span className="relative hidden sm:inline font-bold">Emergency</span>
    </Link>
  )
}


