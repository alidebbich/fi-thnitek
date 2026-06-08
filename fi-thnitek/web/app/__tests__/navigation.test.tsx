/**
 * Navigation & Navbar Tests — Fi Thnitek
 * Tests that all nav links exist and route to correct destinations.
 * Tests authenticated vs unauthenticated nav states.
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'

const mockPush = jest.fn()
const mockReplace = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  usePathname: () => '/',
}))

jest.mock('next/link', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const MockLink = ({ href, children, style, ...rest }: any) => (
    <a href={href} style={style} {...rest}>{children}</a>
  )
  MockLink.displayName = 'MockLink'
  return MockLink
})

const mockIsAuthenticated = jest.fn()
const mockDecodeUser = jest.fn()
const mockLogout = jest.fn()

jest.mock('../../lib/auth', () => ({
  isAuthenticated: mockIsAuthenticated,
  decodeUser: mockDecodeUser,
  logout: mockLogout,
  clearToken: jest.fn(),
}))

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  notificationService: {
    getUnreadCount: jest.fn().mockResolvedValue(0),
  },
}))

// eslint-disable-next-line @typescript-eslint/no-require-imports
const Navbar = require('../components/Navbar').default

describe('Navbar — Unauthenticated', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsAuthenticated.mockReturnValue(false)
    mockDecodeUser.mockReturnValue(null)
    render(<Navbar />)
  })

  it('shows Fi Thnitek brand name', () => {
    expect(screen.getByText(/Fi/)).toBeInTheDocument()
    expect(screen.getByText(/Thnitek/)).toBeInTheDocument()
  })

  it('shows public navigation links: Home, About, Safety', () => {
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('About')).toBeInTheDocument()
    expect(screen.getByText('Safety')).toBeInTheDocument()
  })

  it('shows Log In and Register buttons', () => {
    expect(screen.getByText('Log In')).toBeInTheDocument()
    expect(screen.getByText('Register')).toBeInTheDocument()
  })

  it('Log In links to /auth/login', () => {
    expect(screen.getByText('Log In').closest('a')).toHaveAttribute('href', '/auth/login')
  })

  it('Register links to /auth/register', () => {
    expect(screen.getByText('Register').closest('a')).toHaveAttribute('href', '/auth/register')
  })

  it('does not show protected links when unauthenticated', () => {
    expect(screen.queryByText('Search Trips')).not.toBeInTheDocument()
    expect(screen.queryByText('Post Trip')).not.toBeInTheDocument()
    expect(screen.queryByText('My Bookings')).not.toBeInTheDocument()
  })
})

describe('Navbar — Authenticated', () => {
  const mockUser = {
    id: '1', full_name: 'Ahmed Ben Ali', phone_verified: true,
    role: 'passenger', phone_number: '+21612345678', email: 'ahmed@example.com',
    avatar_url: null,
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockIsAuthenticated.mockReturnValue(true)
    mockDecodeUser.mockReturnValue(mockUser)
    render(<Navbar />)
  })

  it('shows protected navigation links', async () => {
    await waitFor(() => {
      expect(screen.getByText('Search Trips')).toBeInTheDocument()
      expect(screen.getByText('Post Trip')).toBeInTheDocument()
      expect(screen.getByText('My Bookings')).toBeInTheDocument()
    })
  })

  it('shows notification bell link to /notifications', async () => {
    await waitFor(() => {
      const notifLink = screen.getByTitle ? null : screen.queryByRole('link', { name: /notification/i })
      // Bell icon link is present
      const links = screen.getAllByRole('link')
      const notifLinkFound = links.find(l => l.getAttribute('href') === '/notifications')
      expect(notifLinkFound).toBeTruthy()
    })
  })

  it('shows messages link to /messages', async () => {
    await waitFor(() => {
      const links = screen.getAllByRole('link')
      const msgLink = links.find(l => l.getAttribute('href') === '/messages')
      expect(msgLink).toBeTruthy()
    })
  })

  it('shows user initials in avatar', async () => {
    await waitFor(() => {
      expect(screen.getByText('Ahmed Ben Ali')).toBeInTheDocument()
    })
  })

  it('opens dropdown on avatar click', async () => {
    await waitFor(() => screen.getByText('Ahmed Ben Ali'))
    const avatarBtn = screen.getByText('Ahmed Ben Ali').closest('button')!
    await userEvent.click(avatarBtn)

    expect(screen.getByText('My Profile')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
    expect(screen.getByText('Sign Out')).toBeInTheDocument()
  })

  it('My Profile links to /profile', async () => {
    await waitFor(() => screen.getByText('Ahmed Ben Ali'))
    await userEvent.click(screen.getByText('Ahmed Ben Ali').closest('button')!)
    expect(screen.getByText('My Profile').closest('a')).toHaveAttribute('href', '/profile')
  })

  it('Settings links to /settings', async () => {
    await waitFor(() => screen.getByText('Ahmed Ben Ali'))
    await userEvent.click(screen.getByText('Ahmed Ben Ali').closest('button')!)
    expect(screen.getByText('Settings').closest('a')).toHaveAttribute('href', '/settings')
  })

  it('calls logout and redirects to / on Sign Out', async () => {
    await waitFor(() => screen.getByText('Ahmed Ben Ali'))
    await userEvent.click(screen.getByText('Ahmed Ben Ali').closest('button')!)
    await userEvent.click(screen.getByText('Sign Out'))

    expect(mockLogout).toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/')
  })

  it('does not show admin link for non-admin users', () => {
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument()
  })
})

describe('Navbar — Admin User', () => {
  const adminUser = {
    id: '2', full_name: 'Admin User', phone_verified: true,
    role: 'admin', phone_number: '+21699999999', email: 'admin@example.com',
    avatar_url: null,
  }

  it('shows admin link for admin users', async () => {
    mockIsAuthenticated.mockReturnValue(true)
    mockDecodeUser.mockReturnValue(adminUser)
    render(<Navbar />)

    await waitFor(() => {
      expect(screen.getByText(/⚡ Admin/)).toBeInTheDocument()
    })
  })
})

describe('Navbar — Phone Verification Banner', () => {
  it('shows verification banner for unverified users', async () => {
    mockIsAuthenticated.mockReturnValue(true)
    mockDecodeUser.mockReturnValue({
      id: '3', full_name: 'New User', phone_verified: false,
      role: 'passenger', phone_number: '', email: 'new@example.com', avatar_url: null,
    })
    render(<Navbar />)

    await waitFor(() => {
      expect(screen.getByText(/verify your number/i)).toBeInTheDocument()
    })
  })
})
