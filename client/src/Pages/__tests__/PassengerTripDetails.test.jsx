import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PassengerTripDetails from '../PassengerTripDetails';
import { mockData, renderWithRouter, mockApiResponse } from '../../test/setup';
import axios from 'axios';

// mock SocketContext
const mockSocket = {
  on: vi.fn(),
  off: vi.fn(),
  emit: vi.fn()
};
vi.mock('../../contexts/SocketContext', () => ({
  useSocket: () => mockSocket
}));

// mock router hooks
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({ tripId: '123' })
  };
});

// mock components
vi.mock('../components/TripInformation', () => ({ default: () => <div data-testid="trip-info">Trip Info</div> }));
vi.mock('../components/DriverInfo', () => ({ default: () => <div data-testid="driver-info">Driver Info</div> }));
vi.mock('../components/PassengerActionButton', () => ({ default: () => <div data-testid="action-button">Action Button</div> }));

describe('PassengerTripDetails 组件', () => {
  const mockTrip = {
    _id: '123',
    departure: 'Auckland',
    destination: 'Wellington',
    departure_time: new Date().toISOString(),
    driver: {
      _id: 'driver123',
      name: 'John Driver',
      email: 'john@example.com',
      phone_number: '1234567890'
    },
    avali_seat: 4,
    current_passengers: 0,
    price_per_seat: 25,
    status: 'pending'
  };

  beforeEach(() => {
    mockApiResponse('get', '/api/trips/123', mockTrip);
    mockSocket.on.mockClear();
    mockSocket.off.mockClear();
    mockSocket.emit.mockClear();
  });

  it('应该显示加载状态', async () => {
    axios.get.mockImplementation(() => new Promise(() => {}));
    renderWithRouter(<PassengerTripDetails />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('应该显示行程信息', async () => {
    renderWithRouter(<PassengerTripDetails />);
    
    await waitFor(() => {
      expect(screen.getByTestId('trip-info')).toBeInTheDocument();
      expect(screen.getByTestId('driver-info')).toBeInTheDocument();
      expect(screen.getByTestId('action-button')).toBeInTheDocument();
    });
  });

  it('应该处理API错误', async () => {
    axios.get.mockRejectedValue(new Error('Failed to fetch trip'));
    renderWithRouter(<PassengerTripDetails />);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load trip details/i)).toBeInTheDocument();
    });
  });

  it('应该在组件卸载时清理 socket 监听器', () => {
    const { unmount } = renderWithRouter(<PassengerTripDetails />);

    unmount();

    expect(mockSocket.off).toHaveBeenCalledWith('requestStatusUpdated');
    expect(mockSocket.off).toHaveBeenCalledWith('tripStatusUpdated');
    expect(mockSocket.off).toHaveBeenCalledWith('tripCancelled');
    expect(mockSocket.off).toHaveBeenCalledWith('passengerLeft');
  });

  it('应该在组件挂载时设置 socket 监听器', () => {
    renderWithRouter(<PassengerTripDetails />);

    expect(mockSocket.on).toHaveBeenCalledWith('requestStatusUpdated', expect.any(Function));
    expect(mockSocket.on).toHaveBeenCalledWith('tripStatusUpdated', expect.any(Function));
    expect(mockSocket.on).toHaveBeenCalledWith('tripCancelled', expect.any(Function));
    expect(mockSocket.on).toHaveBeenCalledWith('passengerLeft', expect.any(Function));
  });

  it('应该处理请求状态更新事件', async () => {
    renderWithRouter(<PassengerTripDetails />);

    const requestStatusHandler = mockSocket.on.mock.calls.find(
      call => call[0] === 'requestStatusUpdated'
    )[1];

    // 模拟请求被接受
    requestStatusHandler({
      tripId: '123',
      status: 'accepted'
    });

    await waitFor(() => {
      expect(screen.getByText(/Your request has been accepted/i)).toBeInTheDocument();
    });
  });

  it('应该处理行程状态更新事件', async () => {
    renderWithRouter(<PassengerTripDetails />);

    const tripStatusHandler = mockSocket.on.mock.calls.find(
      call => call[0] === 'tripStatusUpdated'
    )[1];

    // 模拟行程开始
    tripStatusHandler({
      tripId: '123',
      status: 'progressing'
    });

    await waitFor(() => {
      expect(screen.getByText(/Trip has started/i)).toBeInTheDocument();
    });
  });

  it('应该处理行程取消事件', async () => {
    renderWithRouter(<PassengerTripDetails />);

    const tripCancelledHandler = mockSocket.on.mock.calls.find(
      call => call[0] === 'tripCancelled'
    )[1];

    // 模拟行程取消
    tripCancelledHandler({
      tripId: '123'
    });

    await waitFor(() => {
      expect(screen.getByText(/Trip has been cancelled/i)).toBeInTheDocument();
    });
  });

  it('应该处理乘客离开事件', async () => {
    renderWithRouter(<PassengerTripDetails />);

    const passengerLeftHandler = mockSocket.on.mock.calls.find(
      call => call[0] === 'passengerLeft'
    )[1];

    // 模拟乘客离开
    passengerLeftHandler({
      tripId: '123',
      passengerId: 'passenger123'
    });

    await waitFor(() => {
      expect(screen.getByText(/A passenger has left the trip/i)).toBeInTheDocument();
    });
  });

  it('应该处理无效的行程ID', async () => {
    vi.mocked(useParams).mockReturnValue({ tripId: 'invalid' });
    axios.get.mockRejectedValue({ response: { status: 404 } });
    
    renderWithRouter(<PassengerTripDetails />);
    
    await waitFor(() => {
      expect(screen.getByText(/Trip not found/i)).toBeInTheDocument();
    });
  });

  it('应该处理网络错误', async () => {
    axios.get.mockRejectedValue(new Error('Network error'));
    
    renderWithRouter(<PassengerTripDetails />);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load trip details/i)).toBeInTheDocument();
    });
  });
});