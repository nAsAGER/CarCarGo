import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import DriverTripDetail from '../DriverTripDetail';
import { io } from 'socket.io-client';

// Mock axios
vi.mock('axios');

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
    vi.clearAllMocks();
    // 重置 mockSocket 的函数
    mockSocket.on.mockClear();
    mockSocket.emit.mockClear();
    mockSocket.off.mockClear();
    
    // 立即解析的 Promise
    axios.get.mockResolvedValue({ data: mockTrip });
    axios.post.mockResolvedValue({ data: { success: true } });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <DriverTripDetail />
      </BrowserRouter>
    );
  };

  const waitForSocketEvents = async () => {
    await waitFor(() => {
      expect(mockSocket.on).toHaveBeenCalledWith('tripJoinRequested', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('passengerLeft', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('requestStatusUpdated', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('tripStatusUpdated', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('tripCancelled', expect.any(Function));
    }, { timeout: 3000 });
  };

  it('应该正确加载基本UI元素', async () => {
    renderComponent();
    await waitForSocketEvents();

    const tripDetails = await screen.findByText('Trip Details', {}, { timeout: 3000 });
    expect(tripDetails).toBeInTheDocument();
    expect(screen.getByText('Start Trip')).toBeInTheDocument();
    expect(screen.getByText('Cancel Trip')).toBeInTheDocument();
  });

  it('应该能够处理行程状态变更', async () => {
    const progressingTrip = { ...mockTrip, status: 'progressing' };
    axios.get.mockResolvedValue({ data: progressingTrip });

    renderComponent();
    await waitForSocketEvents();

    const endButton = await screen.findByText('End Trip', {}, { timeout: 3000 });
    fireEvent.click(endButton);
    
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/trips/123/end'
      );
      expect(mockSocket.emit).toHaveBeenCalledWith('endTrip', {
        tripId: '123',
        status: 'finished'
      });
    }, { timeout: 3000 });
  });

  it('应该能够处理乘客请求', async () => {
    renderComponent();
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

    const passengerName = await screen.findByText('lisi', {}, { timeout: 3000 });
    expect(passengerName).toBeInTheDocument();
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
    axios.get.mockResolvedValue({ data: tripWithAcceptedPassenger });

    renderComponent();
    await waitForSocketEvents();

    const startButton = await screen.findByText('Start Trip', {}, { timeout: 3000 });
    expect(startButton).not.toBeDisabled();
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/trips/123/start'
      );
      expect(mockSocket.emit).toHaveBeenCalledWith('startTrip', {
        tripId: '123',
        status: 'progressing'
      });
    }, { timeout: 3000 });
  });

  it('应该能够处理取消行程', async () => {
    renderComponent();
    await waitForSocketEvents();

    const cancelButton = await screen.findByText('Cancel Trip', {}, { timeout: 3000 });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/trips/123/cancel'
      );
      expect(mockSocket.emit).toHaveBeenCalledWith('cancelTrip', {
        tripId: '123',
        status: 'cancelled'
      });
    }, { timeout: 3000 });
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
    axios.get.mockResolvedValue({ data: tripWithPassenger });

    renderComponent();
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
    }, { timeout: 3000 });
  });

  it('应该能够处理错误情况', async () => {
    axios.get.mockRejectedValue(new Error('Failed to fetch trip details'));

    renderComponent();
    await waitForSocketEvents();

    const errorMessage = await screen.findByText('Trip not found', {}, { timeout: 3000 });
    expect(errorMessage).toBeInTheDocument();
  });
});
