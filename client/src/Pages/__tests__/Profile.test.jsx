import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Profile from '../Profile';
import { mockData, renderWithRouter } from '../../test/setup';
import axios from 'axios';

// Mock axios
vi.mock('axios');

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ userId: '123' }),
  };
});

// Mock environment variables
vi.mock('import.meta.env', () => ({
  VITE_API_BASE_URL: 'http://localhost:3000',
}));

const mockUser = {
  user: {
    name: 'zhangsan',
    email: 'zhangsan@example.com',
    phone_number: '123456789',
    avatar: 'avatar.jpg',
    role: 'driver',
  },
  Trip: [
    {
      _id: 'trip1',
      departure: 'A',
      destination: 'B',
      departure_time: new Date().toISOString(),
    },
  ],
  Vehicle: [
    {
      license_plate: 'A12345',
      make: 'Tesla',
      model: 'Model 3',
      seat_count: 4,
    },
  ],
  TripPassenger: [],
};

describe('Profile Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    axios.get.mockReset();
  });

  it('show loading status', async () => {
    const neverResolvingPromise = new Promise(() => {});
    axios.get.mockReturnValue(neverResolvingPromise);
    renderWithRouter(<Profile />);
    const spinner = document.querySelector('.spinner-border');
    expect(spinner).toBeInTheDocument();
  });

  it('show error message when loading fails', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 404 } });
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText(/User not found/i)).toBeInTheDocument();
    });
  });

  it('show user information', async () => {
    axios.get.mockResolvedValueOnce({ data: mockUser });
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText('zhangsan')).toBeInTheDocument();
      expect(screen.getByText('zhangsan@example.com')).toBeInTheDocument();
      expect(screen.getByText('123456789')).toBeInTheDocument();
      expect(screen.getByAltText('Avatar')).toBeInTheDocument();
    });
  });

  it('be able to enter edit mode', async () => {
    axios.get.mockResolvedValueOnce({ data: mockUser });
    renderWithRouter(<Profile />);
    
    const profileCard = await screen.findByText(/profile information/i);
    
    const editButton = profileCard.parentElement.querySelector('button');
    await userEvent.click(editButton);

    expect(screen.getByDisplayValue('zhangsan')).toBeInTheDocument();
    expect(screen.getByDisplayValue('zhangsan@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123456789')).toBeInTheDocument();
  });

  it('show vehicle information', async () => {
    const driverUser = {
      ...mockUser,
      user: { ...mockUser.user, role: 'driver' },
      Vehicle: [
        {
          license_plate: 'A12345',
          make: 'Tesla',
          model: 'Model 3',
          seat_count: 4,
        },
      ],
    };
    
    axios.get.mockResolvedValueOnce({ data: driverUser });
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      const vehicleCard = screen.getByText('Vehicle Details').closest('.card');
      expect(vehicleCard).toBeInTheDocument();
      
      const cardBody = vehicleCard.querySelector('.card-body');
      expect(cardBody).toHaveTextContent('License Plate: A12345');
      expect(cardBody).toHaveTextContent('Vehicle: Tesla/ Model 3');
      expect(cardBody).toHaveTextContent('Seats: 4');
    });
  });

  it('show driver role trip list', async () => {
    const driverUser = {
      ...mockUser,
      user: { ...mockUser.user, role: 'driver' },
      Trip: [
        {
          _id: 'trip1',
          departure: 'A',
          destination: 'B',
          departure_time: new Date().toISOString(),
        },
      ],
    };
    
    axios.get.mockResolvedValueOnce({ data: driverUser });
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText(/trips you drive/i)).toBeInTheDocument();
      expect(screen.getByText(/A → B/)).toBeInTheDocument();
    });
  });

  it('show passenger role trip list', async () => {
    const passengerUser = {
      ...mockUser,
      user: { ...mockUser.user, role: 'passenger' },
      Trip: [],
      TripPassenger: [
        {
          _id: 'tp1',
          status: 'pending',
          trip_id: {
            _id: 'trip2',
            departure: 'C',
            destination: 'D',
            departure_time: new Date().toISOString(),
          },
        },
      ],
    };
    
    axios.get.mockResolvedValueOnce({ data: passengerUser });
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText(/your trips as passenger/i)).toBeInTheDocument();
      expect(screen.getByText(/C → D/)).toBeInTheDocument();
      expect(screen.getByText(/status: pending/i)).toBeInTheDocument();
    });
  });
});
