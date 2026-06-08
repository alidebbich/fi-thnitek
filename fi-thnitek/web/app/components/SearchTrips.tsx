'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import TripCard from './TripCard'

const CITIES = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir',
  'Mahdia', 'Gabes', 'Gafsa', 'Kairouan', 'Hammamet', 'Djerba',
  'Beja', 'Jendouba', 'Siliana', 'Zaghouan', 'Ben Arous', 'Ariana',
  'Manouba', 'Medenine', 'Tataouine', 'Kebili', 'Tozeur', 'Kasserine',
  'Sidi Bouzid', 'Kef',
]

interface SearchParams {
  from_city: string
  to_city: string
  date: string
  seats: number
}

export default function SearchTrips() {
  const today = new Date().toISOString().split('T')[0]
  const [params, setParams] = useState<SearchParams>({
    from_city: '',
    to_city: '',
    date: today,
    seats: 1,
  })
  const [submitted, setSubmitted] = useState(false)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['trips', params],
    queryFn: () =>
      api
        .get('/api/trips/search', {
          params: {
            from_city: params.from_city,
            to_city: params.to_city,
            date: params.date,
            seats: params.seats,
          },
        })
        .then((r) => r.data.trips as any[]),
    enabled: submitted && !!params.from_city && !!params.to_city && !!params.date,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div>
      {/* Search form card */}
      <form
        onSubmit={handleSearch}
        className="bg-[#222429] border border-[rgba(222,126,81,0.2)] rounded-2xl p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* From */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest text-[#8A8E99]">From</label>
          <select
            required
            value={params.from_city}
            onChange={(e) => setParams((p) => ({ ...p, from_city: e.target.value }))}
            className="bg-[#18191C] text-[#F7F8F8] border border-[rgba(222,126,81,0.2)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#DE7E51]"
          >
            <option value="">Select city</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* To */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest text-[#8A8E99]">To</label>
          <select
            required
            value={params.to_city}
            onChange={(e) => setParams((p) => ({ ...p, to_city: e.target.value }))}
            className="bg-[#18191C] text-[#F7F8F8] border border-[rgba(222,126,81,0.2)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#DE7E51]"
          >
            <option value="">Select city</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest text-[#8A8E99]">Date</label>
          <input
            type="date"
            required
            value={params.date}
            min={today}
            onChange={(e) => setParams((p) => ({ ...p, date: e.target.value }))}
            className="bg-[#18191C] text-[#F7F8F8] border border-[rgba(222,126,81,0.2)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#DE7E51]"
          />
        </div>

        {/* Seats + button */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest text-[#8A8E99]">Seats</label>
          <div className="flex gap-2">
            <select
              value={params.seats}
              onChange={(e) => setParams((p) => ({ ...p, seats: Number(e.target.value) }))}
              className="bg-[#18191C] text-[#F7F8F8] border border-[rgba(222,126,81,0.2)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#DE7E51] flex-1"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-[#DE7E51] hover:bg-[#EAA57D] text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-colors flex-shrink-0"
            >
              Search
            </button>
          </div>
        </div>
      </form>

      {/* Results */}
      {submitted && (
        <div>
          {isLoading && (
            <div className="text-center py-20 text-[#8A8E99] text-sm">
              <span className="animate-pulse">Searching for trips...</span>
            </div>
          )}

          {isError && (
            <div className="text-center py-20 text-[#DE7E51] text-sm">
              Could not reach the server. Make sure the backend is running.
            </div>
          )}

          {data && data.length === 0 && (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🚗</p>
              <p className="text-[#8A8E99]">No trips found for this route and date.</p>
            </div>
          )}

          {data && data.length > 0 && (
            <div>
              <p className="text-sm text-[#8A8E99] mb-4">
                {data.length} trip{data.length !== 1 ? 's' : ''} found
              </p>
              <div className="flex flex-col gap-4">
                {data.map((trip: any) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
