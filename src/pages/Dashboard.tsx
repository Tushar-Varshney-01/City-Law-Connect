import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  MessageSquare,
  Users,
  FileText,
  AlertCircle,
  TrendingUp,
  Sparkles,
  Clock3,
  ShieldCheck,
  Scale
} from 'lucide-react'

type NewsItem = {
  id: number
  title: string
  date: string
  category: string
  url: string
}

export default function Dashboard() {
  const { user } = useAuth()

  const API_KEY = import.meta.env.VITE_NEWS_API_KEY

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch(
          `https://newsapi.org/v2/everything?q=legal OR law OR court OR "Supreme Court India"&language=en&sortBy=publishedAt&apiKey=${API_KEY}`
        )

        if (!res.ok) {
          throw new Error('Failed to fetch news')
        }

        const data = await res.json()

        const formatted: NewsItem[] = (data.articles || [])
          .slice(0, 6)
          .map((item: any, index: number) => ({
            id: index,
            title: item.title || 'No Title',
            date: item.publishedAt
              ? item.publishedAt.split('T')[0]
              : 'N/A',
            category: item.source?.name || 'General',
            url: item.url || '#'
          }))

        setLegalNews(formatted)
      } catch (error) {
        console.error('Error fetching news:', error)
      }
    }

    fetchNews()
  }, [API_KEY])

  // Mock data - in real app, this would come from Supabase
  const recentChats = [
    { id: 1, topic: 'Employment Law', date: '2024-01-15', preview: 'Questions about workplace discrimination...' },
    { id: 2, topic: 'Contract Review', date: '2024-01-14', preview: 'Need help reviewing a rental agreement...' },
  ]

  const recommendedLawyers = [
    { id: 1, name: 'Sarah Johnson', specialization: 'Family Law', rating: 4.9, location: 'New York, NY' },
    { id: 2, name: 'Michael Chen', specialization: 'Criminal Law', rating: 4.8, location: 'New York, NY' },
    { id: 3, name: 'Emily Rodriguez', specialization: 'Employment Law', rating: 4.9, location: 'New York, NY' },
  ]

  const [legalNews, setLegalNews] = useState<NewsItem[]>([])

  return (
    <div className="relative">
      <div className="absolute inset-x-0 -top-16 -z-10 h-72 bg-gradient-to-r from-primary/15 via-accent/10 to-emerald-400/10 blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 mb-10">
          <div className="rounded-2xl border border-primary/10 bg-white/90 p-8 shadow-xl shadow-primary/10 backdrop-blur">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-secondary mb-3">
              <Sparkles className="w-4 h-4 text-accent" />
              Personal Legal Command Center
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-primary mb-4">
              Welcome back{user?.user_metadata?.name ? `, ${user.user_metadata.name}` : ''}.
            </h1>
            <p className="text-secondary text-lg max-w-2xl">
              Track active matters, explore trusted experts, and get instant guidance with a dashboard built for clarity and momentum.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/chat" className="btn-accent">
                Start Consultation
              </Link>
              <Link to="/lawyers" className="btn-outline">
                Browse Lawyers
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-sm text-secondary">
                  <Clock3 className="w-4 h-4 text-accent" />
                  Avg. Response
                </div>
                <div className="text-2xl font-bold text-primary mt-2">12 min</div>
                <div className="text-xs text-secondary">AI + lawyer routing</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-sm text-secondary">
                  <ShieldCheck className="w-4 h-4 text-accent" />
                  Privacy Score
                </div>
                <div className="text-2xl font-bold text-primary mt-2">98%</div>
                <div className="text-xs text-secondary">Encrypted & verified</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-sm text-secondary">
                  <Scale className="w-4 h-4 text-accent" />
                  Matters Active
                </div>
                <div className="text-2xl font-bold text-primary mt-2">3</div>
                <div className="text-xs text-secondary">Across 2 categories</div>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-2xl border border-accent/20 bg-gradient-to-br from-white via-white to-amber-50 p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-secondary">Urgent Access</p>
                  <h2 className="text-2xl font-bold text-primary">Emergency Response</h2>
                </div>
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <p className="text-sm text-secondary mb-5">
                Immediate guidance for time-sensitive legal situations, with priority routing.
              </p>
              <Link to="/emergency" className="inline-flex items-center gap-2 font-semibold text-red-600 hover:text-red-700">
                Get emergency help
              </Link>
            </div>

            <div className="rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-secondary">Next Steps</p>
                  <h2 className="text-2xl font-bold text-primary">Case Snapshot</h2>
                </div>
                <FileText className="w-6 h-6 text-accent" />
              </div>
              <div className="space-y-3 text-sm text-secondary">
                <div className="flex items-center justify-between">
                  <span>Document review pending</span>
                  <span className="font-semibold text-primary">2 files</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Appointments booked</span>
                  <span className="font-semibold text-primary">1 this week</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Notifications</span>
                  <span className="font-semibold text-primary">5 new</span>
                </div>
              </div>
              <Link to="/cases" className="mt-5 inline-flex items-center gap-2 font-semibold text-accent hover:text-accent-dark">
                View case hub
              </Link>
            </div>
          </div>
        </div>

        {/* Action Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <Link to="/chat" className="group rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
              <MessageSquare className="w-8 h-8 text-accent" />
              <span className="text-xs uppercase tracking-[0.2em] text-secondary">AI</span>
            </div>
            <h3 className="font-bold mt-4">New Consultation</h3>
            <p className="text-sm text-secondary">Chat with your legal co-pilot</p>
            <div className="mt-4 text-sm font-semibold text-accent group-hover:text-accent-dark">Launch now →</div>
          </Link>

          <Link to="/lawyers" className="group rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
              <Users className="w-8 h-8 text-accent" />
              <span className="text-xs uppercase tracking-[0.2em] text-secondary">Directory</span>
            </div>
            <h3 className="font-bold mt-4">Find Lawyer</h3>
            <p className="text-sm text-secondary">Search trusted specialists</p>
            <div className="mt-4 text-sm font-semibold text-accent group-hover:text-accent-dark">Explore →</div>
          </Link>

          <Link to="/emergency" className="group rounded-2xl border border-red-200 bg-gradient-to-br from-white to-red-50 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <span className="text-xs uppercase tracking-[0.2em] text-red-500">Priority</span>
            </div>
            <h3 className="font-bold mt-4">Emergency Help</h3>
            <p className="text-sm text-secondary">Urgent legal assistance</p>
            <div className="mt-4 text-sm font-semibold text-red-600">Request help →</div>
          </Link>

          <Link to="/cases" className="group rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
              <FileText className="w-8 h-8 text-accent" />
              <span className="text-xs uppercase tracking-[0.2em] text-secondary">Hub</span>
            </div>
            <h3 className="font-bold mt-4">My Cases</h3>
            <p className="text-sm text-secondary">Track every case</p>
            <div className="mt-4 text-sm font-semibold text-accent group-hover:text-accent-dark">Open hub →</div>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8">
          {/* Recent Chats */}
          <div className="rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-lg">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-secondary">Session Log</p>
                <h2 className="text-2xl font-bold text-primary">Recent Consultations</h2>
              </div>
              <Link to="/chat" className="text-accent hover:text-accent-dark text-sm font-semibold">
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentChats.length > 0 ? (
                recentChats.map((chat) => (
                  <Link
                    key={chat.id}
                    to="/chat"
                    className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-primary/20 hover:bg-white"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold">{chat.topic}</h3>
                      <span className="text-sm text-secondary">{chat.date}</span>
                    </div>
                    <p className="text-sm text-secondary">{chat.preview}</p>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8 text-secondary">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No recent consultations</p>
                  <Link to="/chat" className="text-accent hover:text-accent-dark mt-2 inline-block">
                    Start a new consultation
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Recommended Lawyers */}
          <div className="rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-lg">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-secondary">Suggested Talent</p>
                <h2 className="text-2xl font-bold text-primary">Recommended Lawyers</h2>
              </div>
              <Link to="/lawyers" className="text-accent hover:text-accent-dark text-sm font-semibold">
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recommendedLawyers.map((lawyer) => (
                <Link
                  key={lawyer.id}
                  to={`/lawyers/${lawyer.id}`}
                  className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-primary/20 hover:bg-white"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold">{lawyer.name}</h3>
                      <p className="text-sm text-secondary">{lawyer.specialization}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <span className="text-accent">★</span>
                        <span className="font-bold">{lawyer.rating}</span>
                      </div>
                      <p className="text-xs text-secondary">{lawyer.location}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Legal News */}
          <div className="lg:col-span-2 rounded-2xl border border-primary/10 bg-white/90 p-6 shadow-lg">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-secondary">Live Feed</p>
                <h2 className="text-2xl font-bold text-primary">Legal News & Updates</h2>
              </div>
              <Link to="/resources" className="text-accent hover:text-accent-dark text-sm font-semibold">
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {legalNews.map((news: NewsItem) => (
                <div key={news.id}>
                  <a
                    href={news.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-primary/20 hover:bg-white"
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-accent" />
                      <span className="text-xs text-secondary">{news.category}</span>
                    </div>
                    <h3 className="font-bold mb-1">{news.title}</h3>
                    <p className="text-sm text-secondary">{news.date}</p>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


