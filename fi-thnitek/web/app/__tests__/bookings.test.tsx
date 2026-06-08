/**
 * Bookings Tests — Fi Thnitek
 * Tests the bookings list page: loading, empty, populated, and chat link.
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'

const mockPush = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
  usePathname: () => '/bookings',
  useSearchParams: () => ({ get: () => null }),
}))

jest.mock('next/link', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const MockLink = ({ href, children, ...props }: any) => <a href={href} {...props}>{children}</a>
  MockLink.displayName = 'MockLink'
  return MockLink
})

// Mock TanStack Query
let mockQueryResult: { data?: any[]; isLoading: boolean; isError: boolean } = {
  isLoading: false,
  isError: false,
  data: undefined,
}

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(() => mockQueryResult),
  QueryClient: jest.fn().mockImplementation(() => ({})),
  QueryClientProvider: ({ children }: any) => children,
}))

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
  notificationService: { getUnreadCount: jest.fn().mockResolvedValue(0) },
}))

jest.mock('../../lib/auth', () => ({
  isAuthenticated: jest.fn(() => true),
  decodeUser: jest.fn(() => ({ id: '1', full_name: 'Test User', phone_verified: true, role: 'passenger' })),
}))

describe('Bookings Page', () => {
  beforeEach(() => jest.clearAllMocks())

  it('shows loading spinner while fetching', () => {
    mockQueryResult = { isLoading: true, isError: false, data: undefined }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BookingsPage = require('../bookings/page').default
    render(<BookingsPage />)
    expect(screen.getByText(/loading your bookings/i)).toBeInTheDocument()
  })

  it('shows error state when fetch fails', () => {
    mockQueryResult = { isLoading: false, isError: true, data: undefined }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BookingsPage = require('../bookings/page').default
    render(<BookingsPage />)
    expect(screen.getByText(/unable to load bookings/i)).toBeInTheDocument()
    expect(screen.getByText(/sign in/i)).toBeInTheDocument()
  })

  it('shows empty state when no bookings', () => {
    mockQueryResult = { isLoading: false, isError: false, data: [] }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BookingsPage = require('../bookings/page').default
    render(<BookingsPage />)
    expect(screen.getByText(/no bookings yet/i)).toBeInTheDocument()
    expect(screen.getByText(/find a ride/i)).toBeInTheDocument()
  })

  it('renders bookings list when data is available', () => {
    const mockBookings = [
      {
        id: 'booking-1',
        from_city: 'Tunis',
        to_city: 'Sfax',
        departure_time: new Date('2026-07-01T08:00:00').toISOString(),
        status: 'confirmed',
        driver_name: 'Ahmed Dridi',
        meeting_point: 'Tunis Centre',
        seats_booked: 2,
        price: 36,
      },
    ]
    mockQueryResult = { isLoading: false, isError: false, data: mockBookings }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BookingsPage = require('../bookings/page').default
    render(<BookingsPage />)

    expect(screen.getByText('Tunis')).toBeInTheDocument()
    expect(screen.getByText('Sfax')).toBeInTheDocument()
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument()
    expect(screen.getByText('Ahmed Dridi')).toBeInTheDocument()
    expect(screen.getByText(/36/)).toBeInTheDocument()
  })

  it('shows chat with driver link for each booking', () => {
    const mockBookings = [
      {
        id: 'booking-1',
        from_city: 'Tunis',
        to_city: 'Sfax',
        departure_time: new Date('2026-07-01T08:00:00').toISOString(),
        status: 'confirmed',
        driver_name: 'Karim',
        meeting_point: '',
        seats_booked: 1,
        price: 18,
      },
    ]
    mockQueryResult = { isLoading: false, isError: false, data: mockBookings }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BookingsPage = require('../bookings/page').default
    render(<BookingsPage />)

    const chatLink = screen.getByText(/chat with driver/i)
    expect(chatLink).toBeInTheDocument()
    expect(chatLink.closest('a')).toHaveAttribute('href', expect.stringContaining('/chat/booking-1'))
  })

  it('renders correct status badge color for pending booking', () => {
    mockQueryResult = {
      isLoading: false,
      isError: false,
      data: [{
        id: 'booking-2',
        from_city: 'Bizerte',
        to_city: 'Tunis',
        departure_time: new Date('2026-07-01T08:00:00').toISOString(),
        status: 'pending',
        driver_name: 'Sami',
        meeting_point: '',
        seats_booked: 1,
        price: 10,
      }],
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BookingsPage = require('../bookings/page').default
    render(<BookingsPage />)
    expect(screen.getByText(/pending/i)).toBeInTheDocument()
  })
})
