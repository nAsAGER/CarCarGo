import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import PassengerTripDetails from '../PassengerTripDetails';

// ✅ mock SocketContext
const mockSocket = {
  on: vi.fn(),
  off: vi.fn(),
  emit: vi.fn()
};
vi.mock('../../contexts/SocketContext', () => ({
  useSocket: () => mockSocket
}));

// ✅ mock router hooks
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({ tripId: '123' })
  };
});

// ✅ mock axios.create + axios.get（虽然这里用不到，但确保组件能 mount 不报错）
vi.mock('axios', async () => {
  const actual = await vi.importActual('axios');

  const mockTrip = {
    _id: '123',
    departure: 'Fake',
    destination: 'Fake',
    departure_time: new Date().toISOString(),
    driver: 'driver123',
    avali_seat: 4,
    current_passengers: 0,
    price_per_seat: 25
  };

  const mockUserData = {
    name: 'Test',
    email: 'test@example.com',
    phone_number: 111
  };

  const mockInstance = {
    get: vi.fn(() => Promise.resolve({ data: mockTrip })),
    post: vi.fn(() => Promise.resolve({ data: {} })),
    interceptors: { request: { use: vi.fn() } }
  };

  return {
    ...actual,
    default: {
      ...actual.default,
      create: () => mockInstance,
      get: mockInstance.get,
      post: mockInstance.post
    }
  };
});

// ✅ mock 必要组件（最小 mock）
vi.mock('../components/TripInformation', () => ({ default: () => null }));
vi.mock('../components/DriverInfo', () => ({ default: () => null }));
vi.mock('../components/PassengerActionButton', () => ({ default: () => null }));

// ✅ mock localStorage
beforeEach(() => {
  vi.clearAllMocks();
  Storage.prototype.getItem = vi.fn((key) => {
    if (key === 'userId') return 'user123';
    if (key === 'token') return 'mock-token';
    return null;
  });
});

describe('PassengerTripDetails 组件（仅测试 socket 卸载）', () => {
  it('应该在组件卸载时清理socket监听器', () => {
    const { unmount } = render(
      <MemoryRouter>
        <PassengerTripDetails />
      </MemoryRouter>
    );

    unmount();

    expect(mockSocket.off).toHaveBeenCalledWith('requestStatusUpdated');
    expect(mockSocket.off).toHaveBeenCalledWith('tripStatusUpdated');
    expect(mockSocket.off).toHaveBeenCalledWith('tripCancelled');
    expect(mockSocket.off).toHaveBeenCalledWith('passengerLeft');
  });
});