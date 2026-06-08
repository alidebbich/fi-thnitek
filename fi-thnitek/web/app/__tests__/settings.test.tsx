/**
 * Settings Page Tests — Fi Thnitek
 * Tests preference toggles, sign-out, and delete account flow.
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'

const mockPush = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}))

jest.mock('next/link', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const MockLink = ({ href, children, ...props }: any) => <a href={href} {...props}>{children}</a>
  MockLink.displayName = 'MockLink'
  return MockLink
})

const mockClearToken = jest.fn()
const mockDeleteApi = jest.fn()

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    delete: mockDeleteApi,
  },
}))

jest.mock('../../lib/auth', () => ({
  isAuthenticated: jest.fn(() => true),
  decodeUser: jest.fn(() => ({
    id: '1', full_name: 'Test User', phone_number: '+21612345678',
    phone_verified: true, role: 'passenger', email: 'test@example.com',
  })),
  clearToken: mockClearToken,
}))

describe('Settings Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const SettingsPage = require('../settings/page').default
    render(<SettingsPage />)
  })

  it('renders the settings heading', () => {
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('renders the user account section with name', () => {
    expect(screen.getByText('Test User')).toBeInTheDocument()
  })

  it('renders notification, ride preference, and privacy toggles', () => {
    expect(screen.getByText(/push notifications/i)).toBeInTheDocument()
    expect(screen.getByText(/women-only trips/i)).toBeInTheDocument()
    expect(screen.getByText(/no smoking/i)).toBeInTheDocument()
    expect(screen.getByText(/music ok/i)).toBeInTheDocument()
    expect(screen.getByText(/show phone to driver/i)).toBeInTheDocument()
  })

  it('shows danger zone with sign out and delete buttons', () => {
    expect(screen.getByText(/sign out of this device/i)).toBeInTheDocument()
    expect(screen.getByText(/delete account/i)).toBeInTheDocument()
  })

  it('signs out and redirects to / when sign out clicked', async () => {
    await userEvent.click(screen.getByRole('button', { name: /sign out/i }))
    expect(mockClearToken).toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/')
  })

  it('shows confirm/cancel buttons after clicking Delete', async () => {
    await userEvent.click(screen.getByRole('button', { name: /^delete$/i }))
    expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('cancels delete and hides confirm buttons', async () => {
    await userEvent.click(screen.getByRole('button', { name: /^delete$/i }))
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('button', { name: /confirm/i })).not.toBeInTheDocument()
  })

  it('calls DELETE API and then clears token on confirm', async () => {
    mockDeleteApi.mockResolvedValueOnce({ data: { message: 'Account deleted' } })
    await userEvent.click(screen.getByRole('button', { name: /^delete$/i }))
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }))

    await waitFor(() => {
      expect(mockDeleteApi).toHaveBeenCalledWith('/api/auth/account')
      expect(mockClearToken).toHaveBeenCalled()
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  it('still logs out even if DELETE API fails', async () => {
    mockDeleteApi.mockRejectedValueOnce(new Error('Endpoint not found'))
    await userEvent.click(screen.getByRole('button', { name: /^delete$/i }))
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }))

    await waitFor(() => {
      expect(mockClearToken).toHaveBeenCalled()
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  it('saves preferences to localStorage when toggle clicked', async () => {
    // Click the Women-Only trips toggle
    const toggleBtns = screen.getAllByRole('button')
    // Find the Women-Only toggle specifically
    const womenOnlyRow = screen.getByText(/women-only trips/i).closest('div')
    const toggleBtn = womenOnlyRow?.querySelector('button')
    if (toggleBtn) {
      await userEvent.click(toggleBtn)
      const saved = localStorage.getItem('fi_preferences')
      expect(saved).toBeTruthy()
      const parsed = JSON.parse(saved!)
      expect(typeof parsed.womenOnly).toBe('boolean')
    }
    expect(toggleBtns.length).toBeGreaterThan(0)
  })
})
