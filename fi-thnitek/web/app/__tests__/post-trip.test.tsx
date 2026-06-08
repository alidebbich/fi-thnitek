/**
 * Post-Trip Page Tests — Fi Thnitek
 * Tests the trip posting form: validation, submission, success state, and toggles.
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'

const mockPush = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}))

jest.mock('../../lib/api', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
  },
}))

jest.mock('../../lib/auth', () => ({
  isAuthenticated: jest.fn(() => true),
  decodeUser: jest.fn(() => ({ id: '1', full_name: 'Driver Ahmed', phone_verified: true, role: 'driver' })),
}))

import api from '../../lib/api'
const mockApi = api as jest.Mocked<typeof api>

describe('Post Trip Page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const PostTripPage = require('../post-trip/page').default
    render(<PostTripPage />)
  })

  it('renders the form heading', () => {
    expect(screen.getByText(/post a/i)).toBeInTheDocument()
    expect(screen.getByText(/new trip/i)).toBeInTheDocument()
  })

  it('renders departure and destination city selects', () => {
    expect(screen.getByText(/departure city/i)).toBeInTheDocument()
    expect(screen.getByText(/destination city/i)).toBeInTheDocument()
  })

  it('renders schedule section with date, hour, and minute', () => {
    expect(screen.getByText(/departure date/i)).toBeInTheDocument()
    expect(screen.getByText(/^hour$/i)).toBeInTheDocument()
    expect(screen.getByText(/^minute$/i)).toBeInTheDocument()
  })

  it('renders pricing and seats section', () => {
    expect(screen.getByText(/price per seat/i)).toBeInTheDocument()
    expect(screen.getByText(/seats available/i)).toBeInTheDocument()
  })

  it('renders preference toggles', () => {
    expect(screen.getByText(/smoking allowed/i)).toBeInTheDocument()
    expect(screen.getByText(/music on/i)).toBeInTheDocument()
    expect(screen.getByText(/women only/i)).toBeInTheDocument()
  })

  it('shows validation error when submitting without required fields', async () => {
    const form = document.querySelector('form')!
    // Use fireEvent.submit to bypass jsdom's native HTML5 required validation
    // and invoke the React onSubmit handler directly
    const { fireEvent } = await import('@testing-library/react')
    fireEvent.submit(form)
    await waitFor(() => {
      expect(screen.getByText(/please fill all required fields/i)).toBeInTheDocument()
    })
    expect(mockApi.post).not.toHaveBeenCalled()
  })

  it('calls POST /api/trips on valid submission', async () => {
    mockApi.post.mockResolvedValueOnce({ data: { trip: { id: 'new-trip' } } })

    // Select cities
    await userEvent.selectOptions(screen.getAllByRole('combobox')[0], 'Tunis')
    await userEvent.selectOptions(screen.getAllByRole('combobox')[1], 'Sfax')

    // Enter price
    await userEvent.type(screen.getByPlaceholderText(/e.g. 8.500/i), '15')

    await userEvent.click(screen.getByRole('button', { name: /post your ride/i }))

    await waitFor(() => {
      expect(mockApi.post).toHaveBeenCalledWith('/api/trips', expect.objectContaining({
        from_city: 'Tunis',
        to_city: 'Sfax',
        price_per_seat: 15,
      }))
    })
  })

  it('shows success state after trip is posted', async () => {
    mockApi.post.mockResolvedValueOnce({ data: { trip: { id: 'new-trip' } } })

    await userEvent.selectOptions(screen.getAllByRole('combobox')[0], 'Tunis')
    await userEvent.selectOptions(screen.getAllByRole('combobox')[1], 'Sfax')
    await userEvent.type(screen.getByPlaceholderText(/e.g. 8.500/i), '15')
    await userEvent.click(screen.getByRole('button', { name: /post your ride/i }))

    await waitFor(() => {
      expect(screen.getByText(/trip posted!/i)).toBeInTheDocument()
    })
  })

  it('can reset form and post another trip from success state', async () => {
    mockApi.post.mockResolvedValueOnce({ data: { trip: { id: 'new-trip' } } })

    await userEvent.selectOptions(screen.getAllByRole('combobox')[0], 'Tunis')
    await userEvent.selectOptions(screen.getAllByRole('combobox')[1], 'Sfax')
    await userEvent.type(screen.getByPlaceholderText(/e.g. 8.500/i), '15')
    await userEvent.click(screen.getByRole('button', { name: /post your ride/i }))

    await waitFor(() => screen.getByText(/trip posted!/i))
    await userEvent.click(screen.getByText(/post another trip/i))

    expect(screen.getByText(/post a/i)).toBeInTheDocument()
  })
})
