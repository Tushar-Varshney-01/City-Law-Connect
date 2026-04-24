import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, Star, Clock, DollarSign, Calendar, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { createCallSession, subscribeCallSession, updateCallSessionStatus } from '../lib/calls'
import { useAgoraVoiceCall } from '../lib/voiceCall'
import OngoingCallPanel from '../components/call/OngoingCallPanel'
import { getLawyerById, getReviewsForLawyer } from '../lib/localData'

export default function LawyerProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const [callSessionId, setCallSessionId] = useState<string | null>(null)
  const [callStatus, setCallStatus] = useState<'ringing' | 'ongoing' | 'ended' | null>(null)
  const { join, leave, toggleMute, muted, elapsedSeconds, connecting } = useAgoraVoiceCall()

  const lawyerBase = getLawyerById(id || 'lawyer_1')
  const reviewsData = getReviewsForLawyer(id || 'lawyer_1')
  const rating =
    reviewsData.length ? reviewsData.reduce((s, r) => s + r.rating, 0) / reviewsData.length : 0

  const lawyer = {
    id: id || 'lawyer_1',
    name: lawyerBase?.name ?? 'Lawyer',
    specialization: lawyerBase?.specialization ?? [],
    rating: Number(rating.toFixed(1)),
    reviews: reviewsData.length,
    location: lawyerBase?.location ?? '',
    address: '123 Legal Street, Suite 400, New York, NY 10001',
    price: `$${lawyerBase?.consultationFeePerHour ?? 0}/hr`,
    availability: 'Available this week',
    experience: '10+ years',
    education: 'J.D.',
    bio: 'This lawyer profile is running in offline mode. You can extend this data in `src/lib/localData.ts`.',
    languages: ['English'],
    consultationTypes: ['Video Call', 'Phone Call', 'In-Person'],
    successRate: lawyerBase?.successRate ?? 0,
  }

  const reviews = reviewsData.map((r) => ({
    id: r.id,
    name: r.reviewerName,
    rating: r.rating,
    date: r.createdAt.split('T')[0],
    comment: r.comment,
  }))

  const isCallActive = callStatus === 'ringing' || callStatus === 'ongoing' || connecting

  useEffect(() => {
    if (!callSessionId) return

    const unsubscribe = subscribeCallSession(callSessionId, (session) => {
      setCallStatus(session.status)
      if (session.status === 'ongoing') {
        join({ channelName: session.channel_name, token: null, uid: user?.id })
      }
      if (session.status === 'ended') {
        leave()
        setCallSessionId(null)
      }
    })

    return unsubscribe
  }, [callSessionId, join, leave, user?.id])

  const initiateCall = async () => {
    if (!user?.id) {
      toast.error('Please sign in to start a call.')
      return
    }
    if (isCallActive) return

    try {
      const session = await createCallSession(user.id, lawyer.id)
      setCallSessionId(session.id)
      setCallStatus(session.status)
    } catch (error: any) {
      toast.error(error?.message || 'Failed to start call')
    }
  }

  const endCall = async () => {
    if (!callSessionId) return
    try {
      await updateCallSessionStatus(callSessionId, 'ended')
    } finally {
      leave()
      setCallStatus('ended')
      setCallSessionId(null)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/lawyers" className="text-accent hover:text-accent-dark mb-4 inline-block">
        ← Back to Lawyer Directory
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Header */}
          <div className="card">
            <div className="flex items-start space-x-6 mb-6">
              <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {lawyer.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{lawyer.name}</h1>
                <div className="flex items-center space-x-2 mb-4">
                  <Star className="w-5 h-5 text-accent fill-current" />
                  <span className="text-xl font-bold">{lawyer.rating}</span>
                  <span className="text-secondary">({lawyer.reviews} reviews)</span>
                </div>
                <div className="text-sm text-secondary mb-4">
                  Success rate: <span className="font-bold text-primary">{lawyer.successRate}%</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {lawyer.specialization.map((spec) => (
                    <span
                      key={spec}
                      className="pill"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
                <div className="flex items-center text-secondary mb-2">
                  <MapPin size={18} className="mr-2" />
                  {lawyer.location}
                </div>
                <div className="flex items-center text-secondary">
                  <Clock size={18} className="mr-2" />
                  {lawyer.availability}
                </div>
              </div>
            </div>

            <div className="border-t border-border/60 pt-6">
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-secondary mb-4">{lawyer.bio}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-secondary">Experience:</span>
                  <p className="font-bold">{lawyer.experience}</p>
                </div>
                <div>
                  <span className="text-sm text-secondary">Education:</span>
                  <p className="font-bold">{lawyer.education}</p>
                </div>
                <div>
                  <span className="text-sm text-secondary">Languages:</span>
                  <p className="font-bold">{lawyer.languages.join(', ')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Client Reviews</h2>
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-border/60 pb-6 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold">{review.name}</h3>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'text-accent fill-current' : 'text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-secondary">{review.date}</span>
                  </div>
                  <p className="text-secondary">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Booking Card */}
          <div className="card sticky top-4">
            <div className="text-center mb-6">
              <div className="text-3xl font-bold text-primary mb-2">{lawyer.price}</div>
              <p className="text-sm text-secondary">per hour</p>
            </div>

            <Link
              to={`/book/${lawyer.id}`}
              className="w-full btn-primary mb-4 text-center block"
            >
              Book Consultation
            </Link>

            <button
              type="button"
              onClick={initiateCall}
              disabled={isCallActive}
              className="w-full btn-outline mb-4"
            >
              {isCallActive ? 'Call in progress' : 'Call Lawyer'}
            </button>

            {callStatus && callStatus !== 'ended' && (
              <OngoingCallPanel
                status={callStatus === 'ringing' ? 'ringing' : 'ongoing'}
                connecting={connecting}
                elapsedSeconds={elapsedSeconds}
                muted={muted}
                onToggleMute={toggleMute}
                onEnd={endCall}
              />
            )}

            <div className="space-y-4 mb-6">
              <div className="flex items-center text-secondary">
                <Calendar size={18} className="mr-3" />
                <span>Available this week</span>
              </div>
              <div className="flex items-center text-secondary">
                <MessageSquare size={18} className="mr-3" />
                <span>Response time: Within 24 hours</span>
              </div>
              <div className="flex items-center text-secondary">
                <DollarSign size={18} className="mr-3" />
                <span>Free initial consultation</span>
              </div>
            </div>

            <div className="border-t border-border/60 pt-4">
              <h3 className="font-bold mb-2">Consultation Types</h3>
              <ul className="space-y-2 text-sm text-secondary">
                {lawyer.consultationTypes.map((type) => (
                  <li key={type} className="flex items-center">
                    <span className="w-2 h-2 bg-accent rounded-full mr-2"></span>
                    {type}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border/60 pt-4 mt-4">
              <h3 className="font-bold mb-2">Secure Contact</h3>
              <div className="space-y-2 text-sm text-secondary">
                <div className="flex items-start">
                  <MapPin size={16} className="mr-2 mt-1" />
                  <span>{lawyer.address}</span>
                </div>
                <div>All calls happen securely inside CityLaw Connect.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


