import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import TripSearch from '../TripSearch';
import { renderWithRouter, mockData, resetMocks } from '../../test/setup';

// ✅ mock useAuthContext（TripCard 内使用）
vi.mock('../../Contexts/AuthContext', () => ({
  useAuthContext: () => ({
    isLoggedIn: true,
    user: {
      _id: 'user123',
      name: 'Test User'
    }
  })
}));

// ✅ mock useNavigate（TripCard 内点击跳转）
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

vi.mock('axios');
vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3000');

describe('TripSearch component', () => {
  beforeEach(() => {
    resetMocks();
  });

  it('should not perform AI search when input is empty', async () => {
    axios.get.mockResolvedValueOnce({ data: mockData.cities });

    renderWithRouter(<TripSearch />);
    const button = screen.getByRole('button', { name: /smart search/i });

    expect(button).toBeDisabled();
  });

  it('should perform AI search when pressing Enter key', async () => {
    axios.get.mockResolvedValueOnce({ data: mockData.cities });
    axios.post.mockResolvedValueOnce({ data: [mockData.trip] });

    renderWithRouter(<TripSearch />);

    const input = screen.getByPlaceholderText(/Try natural language search/i);
    await userEvent.type(input, 'Ride to Wellington{enter}');

    await waitFor(() => {
      expect(screen.getByText(/Auckland\s*→\s*Wellington/i)).toBeInTheDocument();
    });
  });

  it('should display error message when AI search fails', async () => {
    axios.get.mockResolvedValueOnce({ data: mockData.cities });
    axios.post.mockRejectedValueOnce(new Error('AI Search Failed'));

    renderWithRouter(<TripSearch />);

    const input = screen.getByPlaceholderText(/Try natural language search/i);
    const button = screen.getByRole('button', { name: /smart search/i });

    await userEvent.type(input, 'Cheap ride to Taupo');
    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Error performing AI search/i)).toBeInTheDocument();
    });
  });
});
