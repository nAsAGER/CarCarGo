import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import Profile from '../Profile';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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
  vehicle: [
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
  });

  it('display Spinner', async () => {
    axios.get.mockReturnValue(new Promise(() => {})); // pending
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
  });

  it('display error message when loading fails', async () => {
    axios.get.mockRejectedValue({ response: { status: 404 } });
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText(/User not found/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('display user information', async () => {
    axios.get.mockResolvedValue({ data: mockUser });
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
    expect(await screen.findByText('zhangsan', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('zhangsan@example.com')).toBeInTheDocument();
    expect(screen.getByText('123456789')).toBeInTheDocument();
    expect(screen.getByAltText('Avatar')).toBeInTheDocument();
  });

  it('click Edit to enter edit mode', async () => {
    axios.get.mockResolvedValue({ data: mockUser });
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
    
    // find Profile Information card
    const profileCard = await screen.findByText('Profile Information', {}, { timeout: 3000 });
    // find Edit button in the card
    const editButton = profileCard.parentElement.querySelector('button');
    fireEvent.click(editButton);
    
    // detect form controls using placeholder or name attribute
    expect(screen.getByDisplayValue('zhangsan')).toBeInTheDocument();
    expect(screen.getByDisplayValue('zhangsan@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123456789')).toBeInTheDocument();
  });

  it('display vehicle information', async () => {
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
    axios.get.mockResolvedValue({ data: driverUser });
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
    
    // wait for Vehicle Details title to appear
    expect(await screen.findByText('Vehicle Details', {}, { timeout: 3000 })).toBeInTheDocument();
    
    // check vehicle information
    expect(screen.getByText(/License Plate:/)).toBeInTheDocument();
    expect(screen.getByText(/Vehicle:/)).toBeInTheDocument();
    expect(screen.getByText(/Seats:/)).toBeInTheDocument();
  });

  it('display trip list with driver role', async () => {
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
    axios.get.mockResolvedValue({ data: driverUser });
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
    expect(await screen.findByText('Trips You Drive', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText(/A → B/)).toBeInTheDocument();
  });

  it('display trip list with passenger role', async () => {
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
    axios.get.mockResolvedValue({ data: passengerUser });
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
    expect(await screen.findByText('Your Trips as Passenger', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText(/C → D/)).toBeInTheDocument();
    expect(screen.getByText(/Status: pending/)).toBeInTheDocument();
  });
});
