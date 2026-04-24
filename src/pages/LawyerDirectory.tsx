import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Star, SlidersHorizontal, X, ShieldCheck, Sparkles, ChevronDown } from 'lucide-react'
import { getRankedLawyers } from '../lib/localData'

interface Lawyer {
  id: string
  name: string
  specialization: string[]
  rating: number
  reviews: number
  location: string
  price: string
  priceValue: number
  availability: string
  image: string
  rankingScore: number
  successRate: number
}

export default function LawyerDirectory() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialization, setSelectedSpecialization] = useState('all')
  const [sortBy, setSortBy] = useState('rating')

  const lawyers: Lawyer[] = useMemo(() => getRankedLawyers().map((l) => ({
    id: l.id,
    name: l.name,
    specialization: l.specialization,
    rating: l.avgRating,
    reviews: l.reviewsCount,
    location: l.location,
    price: `$${l.consultationFeePerHour}/hr`,
    priceValue: l.consultationFeePerHour,
    availability: 'Available this week',
    image: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(l.name)}`,
    rankingScore: l.rankingScore,
    successRate: l.successRate,
  })), [])

  const specializations = [
    'all',
    'Family Law',
    'Criminal Law',
    'Employment Law',
    'Real Estate',
    'Personal Injury',
    'Business Law',
  ]

  const filteredLawyers = lawyers
    .filter((lawyer) => {
      const matchesSearch = lawyer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lawyer.specialization.some((spec) => spec.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesSpecialization = selectedSpecialization === 'all' ||
        lawyer.specialization.includes(selectedSpecialization)
      return matchesSearch && matchesSpecialization
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating
        case 'rank':
          return b.rankingScore - a.rankingScore
        case 'success':
          return b.successRate - a.successRate
        case 'reviews':
          return b.reviews - a.reviews
        case 'price-low':
          return a.priceValue - b.priceValue
        case 'price-high':
          return b.priceValue - a.priceValue
        default:
          return 0
      }
    })

  const showSearchChip = searchQuery.trim().length > 0
  const showSpecChip = selectedSpecialization !== 'all'

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedSpecialization('all')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50 to-blue-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-secondary">CityLaw Connect</p>
          <h1 className="text-4xl font-bold text-primary mt-2">Find a Lawyer</h1>
          <p className="text-secondary mt-2">
            Search verified legal professionals by specialty, rating, and availability.
          </p>
        </div>

        <div className="sticky top-20 z-10 mb-8 rounded-2xl border border-primary/10 bg-white/80 p-5 shadow-lg shadow-primary/5 backdrop-blur">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-secondary mb-4">
            <SlidersHorizontal className="h-4 w-4" />
            Search & Filters
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr] gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={18} />
              <input
                type="text"
                placeholder="Search by name, specialization, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/90 py-3 pl-11 pr-4 text-sm text-gray-900 shadow-sm transition focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="relative">
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white/90 py-3 pl-4 pr-10 text-sm text-gray-900 shadow-sm transition focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec === 'all' ? 'All Specializations' : spec}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white/90 py-3 pl-4 pr-10 text-sm text-gray-900 shadow-sm transition focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="rank">Sort by Rank (Reviews + Success)</option>
                <option value="success">Sort by Success Rate</option>
                <option value="rating">Sort by Rating</option>
                <option value="reviews">Sort by Reviews</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
            </div>
          </div>

          {(showSearchChip || showSpecChip) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {showSearchChip && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary transition hover:border-primary/30"
                >
                  Search: “{searchQuery.trim()}”
                  <X size={14} />
                </button>
              )}
              {showSpecChip && (
                <button
                  onClick={() => setSelectedSpecialization('all')}
                  className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-medium text-accent transition hover:border-accent/40"
                >
                  {selectedSpecialization}
                  <X size={14} />
                </button>
              )}
              <button
                onClick={clearFilters}
                className="ml-auto text-xs font-semibold text-secondary transition hover:text-primary"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-5">
          <p className="text-secondary">
            Found {filteredLawyers.length} lawyer{filteredLawyers.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredLawyers.map((lawyer) => (
            <div
              key={lawyer.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-2xl"
            >
              <div className="absolute -right-14 -top-20 h-40 w-40 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 blur-2xl" />

              <div className="relative flex items-start gap-4">
                <img
                  src={lawyer.image}
                  alt={lawyer.name}
                  className="h-16 w-16 rounded-2xl border border-white object-cover shadow"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{lawyer.name}</h3>
                      <div className="mt-1 flex items-center gap-2 text-sm text-secondary">
                        <MapPin size={14} />
                        {lawyer.location}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs uppercase tracking-[0.2em] text-secondary">Rate</div>
                      <div className="text-2xl font-bold text-primary">{lawyer.price}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {lawyer.rating} · {lawyer.reviews} reviews
                    </div>
                    {lawyer.rating >= 4.7 && lawyer.reviews >= 10 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">
                        <Sparkles className="h-3.5 w-3.5" />
                        Top Rated
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="relative mt-5 flex flex-wrap gap-2">
                {lawyer.specialization.map((spec) => (
                  <span
                    key={spec}
                    className="rounded-full border border-primary/10 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              <div className="relative mt-5 flex flex-wrap items-center gap-4 text-xs text-secondary">
                <span>Availability: {lawyer.availability}</span>
                <span>Success rate: {lawyer.successRate}%</span>
                <span>Rank score: {lawyer.rankingScore}</span>
              </div>

              <div className="relative mt-6 flex items-center gap-3">
                <Link
                  to={`/lawyers/${lawyer.id}`}
                  className="flex-1 rounded-xl border border-primary/20 bg-white px-4 py-2 text-center text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-primary/5"
                >
                  View Profile
                </Link>
                <Link
                  to={`/book/${lawyer.id}`}
                  className="flex-1 rounded-xl bg-primary px-4 py-2 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark"
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filteredLawyers.length === 0 && (
          <div className="text-center py-16">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Search size={24} />
            </div>
            <p className="text-xl font-semibold text-gray-900">No lawyers found</p>
            <p className="text-secondary mt-2">Try a different keyword or broaden your specialization.</p>
            <button
              onClick={clearFilters}
              className="btn-outline mt-6"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}


