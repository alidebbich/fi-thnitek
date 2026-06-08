/**
 * Notifications Tests — Fi Thnitek
 * Tests the notifications page: loading, empty, list rendering,
 * mark-as-read, mark-all-as-read, and click-through routing.
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'

const mockPush = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
  usePathname: () => '/notifications',
}))

const mockNotificationService = {
  getAll: jest.fn(),
  getUnreadCount: jest.fn().mockResolvedValue(0),
  markAsRead: jest.fn().mockResolvedValue({}),
  markAllAsRead: jest.fn().mockResolvedValue({}),
}

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  notificationService: mockNotificationService,
}))

jest.mock('../../lib/auth', () => ({
  isAuthenticated: jest.fn(() => true),
  decodeUser: jest.fn(() => ({ id: '1', full_name: 'Test', phone_verified: true })),
}))

const baseNotification = {
  id: 'notif-1',
  user_id: 'user-1',
  type: 'booking_status',
  message: 'Your booking has been confirmed!',
  related_id: 'booking-1',
  is_read: false,
  created_at: new Date().toISOString(),
}

describe('Notifications Page', () => {
  beforeEach(() => jest.clearAllMocks())

  it('shows loading state initially', async () => {
    mockNotificationService.getAll.mockImplementation(() => new Promise(() => {}))
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)
    expect(document.querySelector('[style*="animation"]')).toBeInTheDocument()
  })

  it('shows empty state when no notifications', async () => {
    mockNotificationService.getAll.mockResolvedValue([])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)
    await waitFor(() => {
      expect(screen.getByText(/you're all caught up/i)).toBeInTheDocument()
    })
  })

  it('renders notification message and icon', async () => {
    mockNotificationService.getAll.mockResolvedValue([baseNotification])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)
    await waitFor(() => {
      expect(screen.getByText('Your booking has been confirmed!')).toBeInTheDocument()
    })
  })

  it('shows "Mark all as read" button when there are unread notifications', async () => {
    mockNotificationService.getAll.mockResolvedValue([baseNotification])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)
    await waitFor(() => {
      expect(screen.getByText(/mark all as read/i)).toBeInTheDocument()
    })
  })

  it('marks all as read when button clicked', async () => {
    mockNotificationService.getAll.mockResolvedValue([baseNotification])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)

    await waitFor(() => screen.getByText(/mark all as read/i))
    await userEvent.click(screen.getByText(/mark all as read/i))

    expect(mockNotificationService.markAllAsRead).toHaveBeenCalled()
  })

  it('marks individual notification as read when ✓ button clicked', async () => {
    mockNotificationService.getAll.mockResolvedValue([baseNotification])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)

    await waitFor(() => screen.getByTitle(/mark as read/i))
    await userEvent.click(screen.getByTitle(/mark as read/i))

    expect(mockNotificationService.markAsRead).toHaveBeenCalledWith('notif-1')
  })

  it('navigates to /bookings when booking_status notification is clicked', async () => {
    mockNotificationService.getAll.mockResolvedValue([baseNotification])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)

    await waitFor(() => screen.getByText('Your booking has been confirmed!'))
    await userEvent.click(screen.getByText('Your booking has been confirmed!'))

    expect(mockPush).toHaveBeenCalledWith('/bookings')
  })

  it('navigates to /chat when new_message notification is clicked', async () => {
    const chatNotification = { ...baseNotification, id: 'notif-2', type: 'new_message', related_id: 'booking-99', message: 'New message from driver' }
    mockNotificationService.getAll.mockResolvedValue([chatNotification])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)

    await waitFor(() => screen.getByText('New message from driver'))
    await userEvent.click(screen.getByText('New message from driver'))

    expect(mockPush).toHaveBeenCalledWith('/chat/booking-99')
  })

  it('does not show mark all button when all notifications are read', async () => {
    mockNotificationService.getAll.mockResolvedValue([{ ...baseNotification, is_read: true }])
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NotificationsPage = require('../notifications/page').default
    render(<NotificationsPage />)

    await waitFor(() => screen.getByText('Your booking has been confirmed!'))
    expect(screen.queryByText(/mark all as read/i)).not.toBeInTheDocument()
  })
})
