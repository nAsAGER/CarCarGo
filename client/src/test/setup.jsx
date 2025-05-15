import { vi } from 'vitest';
import '@testing-library/jest-dom';
import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Mock AuthContext
const AuthContext = React.createContext(null);

// Mock axios
const mockAxios = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  create: () => ({
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() }
    }
  })
};

vi.mock('axios', () => ({
  default: mockAxios
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// 模拟 AuthContext
const mockAuthContext = {
  isLoggedIn: false,
  user: null,
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn()
};

// Mock sessionStorage
const mockSessionStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
Object.defineProperty(window, 'sessionStorage', { value: mockSessionStorage });

// Mock IntersectionObserver
class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver
});

// Mock ResizeObserver
class MockResizeObserver {
  constructor(callback) {
    this.callback = callback;
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: MockResizeObserver
});

// 通用测试数据
export const mockData = {
  user: {
    _id: 'user123',
    name: 'Test User',
    email: 'test@example.com',
    phone: '1234567890'
  },
  trip: {
    _id: '1',
    departure: 'Auckland',
    destination: 'Wellington',
    departure_time: '2024-03-25T10:00:00Z',
    price_per_seat: 50,
    driver: {
      name: 'Test Driver',
      avatar: 'driver.jpg'
    },
    vehicle: {
      make: 'Toyota',
      model: 'Corolla'
    },
    avali_seat: 4,
    current_passengers: 0
  },
  cities: [
    { _id: '1', name: 'Auckland' },
    { _id: '2', name: 'Wellington' },
    { _id: '3', name: 'Christchurch' }
  ]
};

// 通用测试工具函数
export const renderWithRouter = (component) => {
  return render(
    <AuthContext.Provider value={mockAuthContext}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </AuthContext.Provider>
  );
};

export const resetMocks = () => {
  vi.resetAllMocks();
  mockAuthContext.login.mockReset();
  mockAuthContext.logout.mockReset();
  mockAuthContext.register.mockReset();
}; 

export const mockApiResponse = (method, url, data) => {
  if (method === 'get') {
    mockAxios.get.mockResolvedValueOnce({ data });
  } else if (method === 'post') {
    mockAxios.post.mockResolvedValueOnce({ data });
  } else if (method === 'put') {
    mockAxios.put.mockResolvedValueOnce({ data });
  } else if (method === 'delete') {
    mockAxios.delete.mockResolvedValueOnce({ data });
  }
};

// 清理所有 mock
beforeEach(() => {
  vi.clearAllMocks();
  mockLocalStorage.getItem.mockImplementation((key) => {
    if (key === 'userId') return 'user123';
    if (key === 'token') return 'mock-token';
    return null;
  });
});