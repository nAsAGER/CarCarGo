import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Profile from '../Profile';
import { mockData, renderWithRouter, mockApiResponse } from '../../test/setup';
import axios from 'axios';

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
    mockApiResponse('get', '/api/profile/123', mockUser);
  });

  it('应该显示加载状态', async () => {
    axios.get.mockReturnValue(new Promise(() => {})); // pending
    renderWithRouter(<Profile />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('应该显示加载失败的错误信息', async () => {
    axios.get.mockRejectedValue({ response: { status: 404 } });
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText(/User not found/i)).toBeInTheDocument();
    });
  });

  it('应该显示用户信息', async () => {
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText('zhangsan')).toBeInTheDocument();
      expect(screen.getByText('zhangsan@example.com')).toBeInTheDocument();
      expect(screen.getByText('123456789')).toBeInTheDocument();
      expect(screen.getByAltText('Avatar')).toBeInTheDocument();
    });
  });

  it('应该能够进入编辑模式', async () => {
    renderWithRouter(<Profile />);
    
    // 等待个人信息卡片加载
    const profileCard = await screen.findByText('Profile Information');
    
    // 找到编辑按钮并点击
    const editButton = profileCard.parentElement.querySelector('button');
    await userEvent.click(editButton);
    
    // 验证表单控件
    expect(screen.getByDisplayValue('zhangsan')).toBeInTheDocument();
    expect(screen.getByDisplayValue('zhangsan@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123456789')).toBeInTheDocument();
  });

  it('应该显示车辆信息', async () => {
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
    
    mockApiResponse('get', '/api/profile/123', driverUser);
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText('Vehicle Details')).toBeInTheDocument();
      expect(screen.getByText(/License Plate:/)).toBeInTheDocument();
      expect(screen.getByText(/Vehicle:/)).toBeInTheDocument();
      expect(screen.getByText(/Seats:/)).toBeInTheDocument();
    });
  });

  it('应该显示司机角色的行程列表', async () => {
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
    
    mockApiResponse('get', '/api/profile/123', driverUser);
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText('Trips You Drive')).toBeInTheDocument();
      expect(screen.getByText(/A → B/)).toBeInTheDocument();
    });
  });

  it('应该显示乘客角色的行程列表', async () => {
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
    
    mockApiResponse('get', '/api/profile/123', passengerUser);
    renderWithRouter(<Profile />);
    
    await waitFor(() => {
      expect(screen.getByText('Your Trips as Passenger')).toBeInTheDocument();
      expect(screen.getByText(/C → D/)).toBeInTheDocument();
      expect(screen.getByText(/Status: pending/)).toBeInTheDocument();
    });
  });
});
