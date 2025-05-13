import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DriverTripDetail from '../DriverTripDetail';
import { mockData, renderWithRouter, mockApiResponse } from '../../test/setup';
import axios from 'axios';

// Mock socket.io
const mockSocket = vi.hoisted(() => ({
  on: vi.fn(),
  emit: vi.fn(),
  off: vi.fn(),
}));

vi.mock('socket.io-client', () => ({
  io: () => mockSocket
}));

// Mock useParams
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ tripId: '123' }),
  };
});

describe('DriverTripDetail 组件', () => {
  const mockTrip = {
    id: '123',
    status: 'pending',
    avali_seat: 4,
    current_passengers: 0,
    passengers: [],
  };

  beforeEach(() => {
    // 重置 mockSocket 的函数
    mockSocket.on.mockClear();
    mockSocket.emit.mockClear();
    mockSocket.off.mockClear();
    
    // 设置默认的 API 响应
    mockApiResponse('get', '/api/trips/123', mockTrip);
    mockApiResponse('post', '/api/trips/123/start', { success: true });
    mockApiResponse('post', '/api/trips/123/end', { success: true });
    mockApiResponse('post', '/api/trips/123/cancel', { success: true });
  });

  const waitForSocketEvents = async () => {
    await waitFor(() => {
      expect(mockSocket.on).toHaveBeenCalledWith('tripJoinRequested', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('passengerLeft', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('requestStatusUpdated', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('tripStatusUpdated', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('tripCancelled', expect.any(Function));
    });
  };

  it('应该正确加载基本UI元素', async () => {
    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    await waitFor(() => {
      expect(screen.getByText('Trip Details')).toBeInTheDocument();
      expect(screen.getByText('Start Trip')).toBeInTheDocument();
      expect(screen.getByText('Cancel Trip')).toBeInTheDocument();
    });
  });

  it('应该能够处理行程状态变更', async () => {
    const progressingTrip = { ...mockTrip, status: 'progressing' };
    mockApiResponse('get', '/api/trips/123', progressingTrip);

    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    const endButton = await screen.findByText('End Trip');
    await userEvent.click(endButton);
    
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/trips/123/end'
      );
      expect(mockSocket.emit).toHaveBeenCalledWith('endTrip', {
        tripId: '123',
        status: 'finished'
      });
    });
  });

  it('应该能够处理乘客请求', async () => {
    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    const tripJoinRequestedHandler = mockSocket.on.mock.calls.find(
      ([event]) => event === 'tripJoinRequested'
    )?.[1];

    expect(typeof tripJoinRequestedHandler).toBe('function');

    tripJoinRequestedHandler?.({
      tripId: '123',
      passengerId: '2',
      passengerName: 'lisi',
      email: 'lisi@example.com',
      phone: '0987654321',
      status: 'pending',
    });

    await waitFor(() => {
      expect(screen.getByText('lisi')).toBeInTheDocument();
    });
  });

  it('应该能够处理开始行程', async () => {
    const tripWithAcceptedPassenger = {
      ...mockTrip,
      passengers: [{
        id: '2',
        passengerName: 'lisi',
        email: 'lisi@example.com',
        phone: '0987654321',
        status: 'accepted'
      }]
    };
    mockApiResponse('get', '/api/trips/123', tripWithAcceptedPassenger);

    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    const startButton = await screen.findByText('Start Trip');
    expect(startButton).not.toBeDisabled();
    await userEvent.click(startButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/trips/123/start'
      );
      expect(mockSocket.emit).toHaveBeenCalledWith('startTrip', {
        tripId: '123',
        status: 'progressing'
      });
    });
  });

  it('应该能够处理取消行程', async () => {
    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    const cancelButton = await screen.findByText('Cancel Trip');
    await userEvent.click(cancelButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/trips/123/cancel'
      );
      expect(mockSocket.emit).toHaveBeenCalledWith('cancelTrip', {
        tripId: '123',
        status: 'cancelled'
      });
    });
  });

  it('应该能够处理乘客离开事件', async () => {
    const tripWithPassenger = {
      ...mockTrip,
      passengers: [{
        id: '2',
        passengerName: 'lisi',
        email: 'lisi@example.com',
        phone: '0987654321',
        status: 'accepted'
      }],
      current_passengers: 1
    };
    mockApiResponse('get', '/api/trips/123', tripWithPassenger);

    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    const passengerLeftHandler = mockSocket.on.mock.calls.find(
      ([event]) => event === 'passengerLeft'
    )?.[1];

    expect(typeof passengerLeftHandler).toBe('function');

    passengerLeftHandler?.({
      tripId: '123',
      passengerId: '2'
    });

    await waitFor(() => {
      expect(screen.queryByText('lisi')).not.toBeInTheDocument();
    });
  });

  it('应该能够处理错误情况', async () => {
    axios.get.mockRejectedValue(new Error('Failed to fetch trip details'));

    renderWithRouter(<DriverTripDetail />);
    await waitForSocketEvents();

    await waitFor(() => {
      expect(screen.getByText('Trip not found')).toBeInTheDocument();
    });
  });
});
