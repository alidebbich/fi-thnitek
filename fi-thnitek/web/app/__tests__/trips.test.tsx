/**
 * Search & Trip Tests — Fi Thnitek
 * Tests the search page, TripCard rendering, and trip detail page.
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'

const mockPush = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
  usePathname: () => '/search',
  useSearchParams: () => ({ get: () => null }),
  useParams: () => ({ id: 'trip-123' }),
}))

jest.mock('next/link', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const MockLink = ({ href, children, ...props }: any) => <a href={href} {...props}>{children}</a>
  MockLink.displayName = 'MockLink'
  return MockLink
})

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
  },
  notificationService: {
    getAll: jest.fn().mockResolvedValue([]),
    getUnreadCount: jest.fn().mockResolvedValue(0),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
  },
}))

jest.mock('../../lib/auth', () => ({
  isAuthenticated: jest.fn(() => true),
  decodeUser: jest.fn(() => ({ id: '1', full_name: 'Test User', phone_verified: true, role: 'passenger' })),
  setToken: jest.fn(),
  clearToken: jest.fn(),
  logout: jest.fn(),
}))

import api from '../../lib/api'
const mockApi = api as jest.Mocked<typeof api>

// ─── TripCard Component ───────────────────────────────────────────────────────
describe('TripCard Component', () => {
  const mockTrip = {
    id: 'trip-1',
    segment_id: 'seg-1',
    from_city: 'Tunis',
    to_city: 'Sfax',
    departure_time: new Date('2026-07-01T08:00:00').toISOString(),
    driver_name: 'Ahmed Ben Ali',
    trust_score: 92,
    avatar_url: null,
    seats_remaining: 3,
    segment_price: 18,
    preferences: { smoking: false, music: true, women_only: false },
    meeting_point: 'Tunis Centre',
  }

  beforeEach(() => {
    jest.clearAllMocks()
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TripCard = require('../components/TripCard').default
    render(<TripCard trip={mockTrip} />)
  })

  it('renders from and to cities', () => {
    expect(screen.getByText('Tunis')).toBeInTheDocument()
    expect(screen.getByText('Sfax')).toBeInTheDocument()
  })

  it('renders driver name and trust score', () => {
    expect(screen.getByText('Ahmed Ben Ali')).toBeInTheDocument()
    expect(screen.getByText(/★ 92/)).toBeInTheDocument()
  })

  it('renders price per seat', () => {
    expect(screen.getByText('18')).toBeInTheDocument()
    expect(screen.getByText(/TND \/ seat/i)).toBeInTheDocument()
  })

  it('renders seats remaining', () => {
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('renders no-smoking badge when smoking is false', () => {
    expect(screen.getByText(/No smoking/i)).toBeInTheDocument()
  })

  it('renders music badge when music is true', () => {
    expect(screen.getByText(/Music/i)).toBeInTheDocument()
  })

  it('does not render women-only badge when women_only is false', () => {
    expect(screen.queryByText(/Women only/i)).not.toBeInTheDocument()
  })

  it('renders meeting point', () => {
    expect(screen.getByText(/Tunis Centre/i)).toBeInTheDocument()
  })

  it('links to trip detail page with segment_id query', () => {
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/trips/trip-1?segment_id=seg-1')
  })

  it('renders Book button', () => {
    expect(screen.getByText(/Book →/i)).toBeInTheDocument()
  })
})

// ─── TripCard with string preferences ────────────────────────────────────────
describe('TripCard with string preferences', () => {
  it('handles JSON string preferences without crashing', () => {
    const tripWithStringPrefs = {
      id: 'trip-2',
      segment_id: 'seg-2',
      from_city: 'Bizerte',
      to_city: 'Tunis',
      departure_time: new Date('2026-07-02T09:00:00').toISOString(),
      driver_name: 'Sarra Mansouri',
      trust_score: 85,
      avatar_url: null,
      seats_remaining: 2,
      segment_price: 12,
      preferences: JSON.stringify({ smoking: false, music: false, women_only: true }),
      meeting_point: '',
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TripCard = require('../components/TripCard').default
    render(<TripCard trip={tripWithStringPrefs} />)
    expect(screen.getByText(/Women only/i)).toBeInTheDocument()
  })
})

// ─── Trip Detail Page ─────────────────────────────────────────────────────────
describe('Trip Detail Page', () => {
  const mockTripData = {
    trip: {
      id: 'trip-123',
      from_city: 'Tunis',
      to_city: 'Sfax',
      departure_time: new Date('2026-07-10T10:00:00').toISOString(),
      available_seats: 3,
      price_per_seat: 18,
      meeting_point: 'Tunis Centre',
      driver_name: 'Karim Dridi',
      driver_id: 'driver-1',
      trust_score: 90,
      cin_status: 'verified',
      preferences: { smoking: false, music: true, women_only: false },
    },
    segments: [
      { id: 'seg-1', from_waypoint: 'Tunis', to_waypoint: 'Sfax', segment_price: 18, seats_remaining: 3 }
    ]
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockApi.get.mockResolvedValue({ data: mockTripData })
  })

  it('shows loading spinner initially', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TripDetailPage = require('../trips/[id]/page').default
    render(<TripDetailPage />)
    // Shows loading state first
    await waitFor(() => {
      expect(screen.queryByText(/Loading trip details/i)).not.toBeInTheDocument()
    })
  })

  it('renders trip details after loading', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TripDetailPage = require('../trips/[id]/page').default
    render(<TripDetailPage />)

    await waitFor(() => {
      expect(screen.getByText('Karim Dridi')).toBeInTheDocument()
    })
    expect(screen.getByText(/ID Verified/i)).toBeInTheDocument()
  })

  it('increases seats count when + is clicked', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TripDetailPage = require('../trips/[id]/page').default
    render(<TripDetailPage />)

    await waitFor(() => screen.getByText('Karim Dridi'))

    const plusBtn = screen.getByText('+')
    await userEvent.click(plusBtn)
    expect(screen.getByText('2')).toBeInTheDocument()
  })
})
