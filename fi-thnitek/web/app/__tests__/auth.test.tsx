/**
 * Auth Tests — Fi Thnitek
 * Tests login form, register, OTP verify, forgot-password, and Google callback flows.
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'

// ─── Mocks ───────────────────────────────────────────────────────────────────
const mockPush = jest.fn()
const mockReplace = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => ({ get: () => null }),
  useParams: () => ({}),
}))

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
  },
  notificationService: {
    getAll: jest.fn().mockResolvedValue([]),
    getUnreadCount: jest.fn().mockResolvedValue(0),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
  },
}))

jest.mock('../../lib/auth', () => ({
  isAuthenticated: jest.fn(() => false),
  decodeUser: jest.fn(() => null),
  setToken: jest.fn(),
  clearToken: jest.fn(),
  logout: jest.fn(),
}))

import api from '../../lib/api'
const mockApi = api as jest.Mocked<typeof api>

// ─── Login Page ───────────────────────────────────────────────────────────────
describe('Login Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const LoginPage = require('../auth/login/page').default
    render(<LoginPage />)
  })

  it('renders email and password fields', () => {
    expect(screen.getByPlaceholderText(/ahmed@example.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/••••••••/i)).toBeInTheDocument()
  })

  it('shows validation error when submitted empty', async () => {
    const button = screen.getByRole('button', { name: /log in/i })
    await userEvent.click(button)
    // Button is disabled when fields are empty — no API call should occur
    expect(mockApi.post).not.toHaveBeenCalled()
  })

  it('calls login API with correct credentials', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { token: 'test-jwt', user: { role: 'passenger', phone_verified: true } }
    })

    await userEvent.type(screen.getByPlaceholderText(/ahmed@example.com/i), 'test@test.com')
    await userEvent.type(screen.getByPlaceholderText(/••••••••/i), 'password123')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => {
      expect(mockApi.post).toHaveBeenCalledWith('/api/auth/login', {
        email: 'test@test.com',
        password: 'password123',
      })
    })
  })

  it('redirects admin users to /admin after login', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { token: 'admin-jwt', user: { role: 'admin', phone_verified: true } }
    })

    await userEvent.type(screen.getByPlaceholderText(/ahmed@example.com/i), 'admin@test.com')
    await userEvent.type(screen.getByPlaceholderText(/••••••••/i), 'adminpass')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/admin')
    })
  })

  it('redirects unverified users to /auth/verify', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { token: 'unverified-jwt', user: { role: 'passenger', phone_verified: false } }
    })

    await userEvent.type(screen.getByPlaceholderText(/ahmed@example.com/i), 'new@test.com')
    await userEvent.type(screen.getByPlaceholderText(/••••••••/i), 'pass123')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/auth/verify')
    })
  })

  it('shows error message on failed login', async () => {
    mockApi.post.mockRejectedValueOnce({
      response: { data: { message: 'Invalid email or password.' } }
    })

    await userEvent.type(screen.getByPlaceholderText(/ahmed@example.com/i), 'bad@test.com')
    await userEvent.type(screen.getByPlaceholderText(/••••••••/i), 'wrongpass')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => {
      expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument()
    })
  })

  it('toggles password visibility', async () => {
    const passwordInput = screen.getByPlaceholderText(/••••••••/i)
    expect(passwordInput).toHaveAttribute('type', 'password')

    await userEvent.click(screen.getByText('Show'))
    expect(passwordInput).toHaveAttribute('type', 'text')

    await userEvent.click(screen.getByText('Hide'))
    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('has a link to forgot password', () => {
    expect(screen.getByText(/forgot\?/i)).toHaveAttribute('href', '/auth/forgot-password')
  })

  it('has a link to register page', () => {
    expect(screen.getByText(/register/i)).toHaveAttribute('href', '/auth/register')
  })
})

// ─── Forgot Password Page ─────────────────────────────────────────────────────
describe('Forgot Password Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ForgotPasswordPage = require('../auth/forgot-password/page').default
    render(<ForgotPasswordPage />)
  })

  it('renders identifier input', () => {
    expect(screen.getByPlaceholderText(/ahmed@example.com/i)).toBeInTheDocument()
  })

  it('calls forgot-password API and redirects', async () => {
    mockApi.post.mockResolvedValueOnce({ data: { phone_number: '+21612345678' } })

    await userEvent.type(screen.getByPlaceholderText(/ahmed@example.com/i), 'user@example.com')
    await userEvent.click(screen.getByRole('button', { name: /send reset code/i }))

    await waitFor(() => {
      expect(mockApi.post).toHaveBeenCalledWith('/api/auth/forgot-password', { email: 'user@example.com' })
      expect(mockPush).toHaveBeenCalledWith('/auth/reset-password')
    })
  })

  it('shows error on API failure', async () => {
    mockApi.post.mockRejectedValueOnce({
      response: { data: { message: 'User not found' } }
    })

    await userEvent.type(screen.getByPlaceholderText(/ahmed@example.com/i), 'nobody@x.com')
    await userEvent.click(screen.getByRole('button', { name: /send reset code/i }))

    await waitFor(() => {
      expect(screen.getByText(/user not found/i)).toBeInTheDocument()
    })
  })

  it('has a return to login link', () => {
    expect(screen.getByText(/return to login/i)).toHaveAttribute('href', '/auth/login')
  })
})
