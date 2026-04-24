import { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { Calendar, Clock, Video, Phone, MapPin, CreditCard, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { createAppointment, createPayment, getLawyerById } from '../lib/localData'
import { getLawyerByIdRemote } from '../lib/lawyers'

export default function BookingPage() {
  const { lawyerId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [remoteLawyer, setRemoteLawyer] = useState<any | null>(null)
  const [lawyerLoading, setLawyerLoading] = useState(false)
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    consultationType: 'video',
    caseDescription: '',
    duration: '60',
  })
  const [loading, setLoading] = useState(false)
  const [isPaid, setIsPaid] = useState(false)

  const stateLawyer = (location.state as { lawyer?: any } | null)?.lawyer

  useEffect(() => {
    let isMounted = true

    const loadLawyer = async () => {
      if (!lawyerId || stateLawyer) return

      setLawyerLoading(true)
      const data = await getLawyerByIdRemote(lawyerId)
      if (isMounted) {
        setRemoteLawyer(data)
        setLawyerLoading(false)
      }
    }

    loadLawyer()

    return () => {
      isMounted = false
    }
  }, [lawyerId, stateLawyer])

  useEffect(() => {
    if (!lawyerId) return
    const paidKey = `clc_paid_${lawyerId}`
    const saved = localStorage.getItem(paidKey)
    if (saved === 'true') {
      setIsPaid(true)
    }
  }, [lawyerId])

  const lawyerBase = getLawyerById(lawyerId || 'lawyer_1')
  const activeLawyer = stateLawyer || remoteLawyer || lawyerBase
  const lawyer = useMemo(
    () => ({
      id: lawyerId || 'lawyer_1',
      name: activeLawyer?.display_name ?? activeLawyer?.name ?? 'Lawyer',
      city: activeLawyer?.city ?? activeLawyer?.location ?? 'Unknown city',
      specialization: activeLawyer?.specializations?.[0] ?? activeLawyer?.specialization?.[0] ?? 'Legal Services',
      experience: activeLawyer?.years_experience ?? activeLawyer?.experience ?? 0,
      price: `$${activeLawyer?.consultation_fee ?? activeLawyer?.feePerHour ?? activeLawyer?.consultationFeePerHour ?? 0}/hr`,
      feePerHour: activeLawyer?.consultation_fee ?? activeLawyer?.feePerHour ?? activeLawyer?.consultationFeePerHour ?? 0,
    }),
    [activeLawyer, lawyerId]
  )

  const isMissingLawyer = !activeLawyer && !lawyerLoading

  const [client, setClient] = useState({
    name: '',
    email: '',
    provider: 'stripe' as 'stripe' | 'razorpay',
    currency: 'USD' as 'USD' | 'INR',
  })

  const availableDates = [
    '2024-01-20',
    '2024-01-21',
    '2024-01-22',
    '2024-01-23',
    '2024-01-24',
  ]

  const availableTimes = [
    '09:00',
    '10:00',
    '11:00',
    '14:00',
    '15:00',
    '16:00',
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isPaid) {
      toast.error('Please complete payment before selecting consultation type')
      return
    }
    
    if (!formData.date || !formData.time) {
      toast.error('Please select a date and time')
      return
    }

    setLoading(true)
    try {
      if (!client.name || !client.email) {
        toast.error('Please enter your name and email')
        return
      }

      const total = lawyer.feePerHour * (parseInt(formData.duration) / 60)

      const appt = createAppointment({
        lawyerId: lawyer.id,
        clientName: client.name,
        clientEmail: client.email,
        date: formData.date,
        time: formData.time,
        durationMinutes: parseInt(formData.duration),
        consultationType: formData.consultationType as any,
        caseDescription: formData.caseDescription,
        status: 'confirmed',
      })

      // Payment integration (offline simulation)
      createPayment({
        appointmentId: appt.id,
        lawyerId: lawyer.id,
        amount: total,
        currency: client.currency,
        provider: client.provider,
        status: 'paid',
      })

      toast.success(`Appointment booked and paid via ${client.provider.toUpperCase()} (simulated).`)
      navigate('/cases')
    } finally {
      setLoading(false)
    }
  }

  const handlePayNow = async () => {
    if (!lawyerId) return
    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      setIsPaid(true)
      localStorage.setItem(`clc_paid_${lawyerId}`, 'true')
      toast.success('Payment successful! You can now choose consultation type.')
    } finally {
      setLoading(false)
    }
  }

  const handleConsultationSelect = (type: 'video' | 'phone' | 'in-person') => {
    setFormData((prev) => ({ ...prev, consultationType: type }))
  }

  if (isMissingLawyer) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card text-center">
          <h1 className="text-2xl font-bold text-primary mb-2">Lawyer not found</h1>
          <p className="text-secondary mb-6">
            We could not load this lawyer. Please return to the directory and try again.
          </p>
          <Link to="/lawyers" className="btn-primary">
            Browse Lawyers
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to={`/lawyers/${lawyerId}`} className="text-accent hover:text-accent-dark mb-4 inline-block">
        ← Back to Lawyer Profile
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Book Consultation</h1>
        <p className="text-secondary">
          Schedule a consultation with {lawyer.name}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Lawyer Info Card */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Lawyer Information</h2>
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold shadow-md shadow-primary/30">
              {lawyer.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h3 className="font-bold text-lg">{lawyer.name}</h3>
              <p className="text-secondary">{lawyer.specialization}</p>
              <div className="flex items-center gap-2 text-sm text-secondary">
                <MapPin size={14} />
                <span>{lawyer.city}</span>
                {lawyer.experience > 0 && (
                  <span>• {lawyer.experience}+ yrs</span>
                )}
              </div>
              <p className="text-primary font-bold">{lawyer.price}</p>
              {lawyerLoading && (
                <p className="text-xs text-secondary mt-1">Loading full lawyer profile...</p>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Your Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Full Name</label>
              <input
                className="input-field"
                value={client.name}
                onChange={(e) => setClient({ ...client, name: e.target.value })}
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Email</label>
              <input
                className="input-field"
                value={client.email}
                onChange={(e) => setClient({ ...client, email: e.target.value })}
                placeholder="you@example.com"
                type="email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Payment Provider</label>
              <select
                className="input-field"
                value={client.provider}
                onChange={(e) => setClient({ ...client, provider: e.target.value as any })}
              >
                <option value="stripe">Stripe</option>
                <option value="razorpay">Razorpay</option>
              </select>
              <p className="text-xs text-secondary mt-1">Offline mode: payment is simulated and recorded locally.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Currency</label>
              <select
                className="input-field"
                value={client.currency}
                onChange={(e) => setClient({ ...client, currency: e.target.value as any })}
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <CreditCard className="mr-2" size={22} />
            Payment
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePayNow}
              disabled={isPaid || loading}
              className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPaid ? 'Payment Completed' : 'Pay Now'}
            </button>
            {!isPaid && (
              <p className="text-sm text-secondary">Complete payment to unlock consultation types.</p>
            )}
            {isPaid && (
              <p className="text-sm text-emerald-600 font-medium">
                Payment successful! You can now choose consultation type.
              </p>
            )}
          </div>
        </div>

        {/* Date Selection */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Calendar className="mr-2" size={24} />
            Select Date
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {availableDates.map((date) => (
              <button
                key={date}
                type="button"
                onClick={() => setFormData({ ...formData, date })}
                className={`p-4 rounded-2xl border text-center transition-all ${
                  formData.date === date
                    ? 'border-primary bg-primary text-white shadow-md'
                    : 'border-border/60 bg-white/80 hover:border-primary/40'
                }`}
              >
                <div className="text-sm">{new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className="font-bold">{new Date(date).getDate()}</div>
                <div className="text-xs">{new Date(date).toLocaleDateString('en-US', { month: 'short' })}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        {formData.date && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <Clock className="mr-2" size={24} />
              Select Time
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {availableTimes.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => setFormData({ ...formData, time })}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    formData.time === time
                      ? 'border-primary bg-primary text-white shadow-md'
                      : 'border-border/60 bg-white/80 hover:border-primary/40'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Consultation Type */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Consultation Type</h2>
          {!isPaid && (
            <div className="mb-4 flex items-center gap-2 text-sm text-secondary">
              <Lock size={16} />
              Complete payment to unlock consultation types.
            </div>
          )}
          <p className="mb-4 text-sm text-secondary">
            Selected: <span className="font-semibold text-primary">{formData.consultationType}</span>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => handleConsultationSelect('video')}
              className={`p-4 rounded-2xl border text-center transition-all ${
                formData.consultationType === 'video'
                  ? 'border-primary bg-primary text-white shadow-md'
                  : 'border-border/60 bg-white/80 hover:border-primary/40'
              } ${!isPaid ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-disabled={!isPaid}
            >
              <Video className="mx-auto mb-2" size={32} />
              <div className="font-bold">Video Call</div>
              {!isPaid && <div className="mt-2 text-xs text-secondary">Complete payment to unlock</div>}
            </button>
            <button
              type="button"
              onClick={() => handleConsultationSelect('phone')}
              className={`p-4 rounded-2xl border text-center transition-all ${
                formData.consultationType === 'phone'
                  ? 'border-primary bg-primary text-white shadow-md'
                  : 'border-border/60 bg-white/80 hover:border-primary/40'
              } ${!isPaid ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-disabled={!isPaid}
            >
              <Phone className="mx-auto mb-2" size={32} />
              <div className="font-bold">Phone Call</div>
              {!isPaid && <div className="mt-2 text-xs text-secondary">Complete payment to unlock</div>}
            </button>
            <button
              type="button"
              onClick={() => handleConsultationSelect('in-person')}
              className={`p-4 rounded-2xl border text-center transition-all ${
                formData.consultationType === 'in-person'
                  ? 'border-primary bg-primary text-white shadow-md'
                  : 'border-border/60 bg-white/80 hover:border-primary/40'
              } ${!isPaid ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-disabled={!isPaid}
            >
              <MapPin className="mx-auto mb-2" size={32} />
              <div className="font-bold">In-Person</div>
              {!isPaid && <div className="mt-2 text-xs text-secondary">Complete payment to unlock</div>}
            </button>
          </div>
        </div>

        {/* Duration */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Duration</h2>
          <select
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            className="input-field"
          >
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
            <option value="120">2 hours</option>
          </select>
        </div>

        {/* Case Description */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Case Description</h2>
          <textarea
            value={formData.caseDescription}
            onChange={(e) => setFormData({ ...formData, caseDescription: e.target.value })}
            placeholder="Please describe your legal issue or what you'd like to discuss..."
            rows={6}
            className="input-field"
          />
        </div>

        {/* Payment Summary */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <CreditCard className="mr-2" size={24} />
            Payment Summary
          </h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-secondary">Consultation Fee ({formData.duration} min)</span>
              <span className="font-bold">${lawyer.feePerHour * (parseInt(formData.duration) / 60)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border/60">
              <span className="text-lg font-bold">Total</span>
              <span className="text-lg font-bold text-primary">${lawyer.feePerHour * (parseInt(formData.duration) / 60)}</span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex space-x-4">
          <Link to={`/lawyers/${lawyerId}`} className="btn-outline flex-1 text-center">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1"
          >
            {loading ? 'Processing...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  )
}


