import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock axios
vi.mock('axios', () => ({
  default: {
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
  }
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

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
    id: 'user123',
    name: 'Test User',
    email: 'test@example.com',
    phone: '1234567890'
  },
  trip: {
    id: 'trip123',
    departure: 'Auckland',
    destination: 'Wellington',
    departure_time: '2024-03-25T10:00:00',
    price_per_seat: 50,
    available_seats: 4
  },
  cities: [
    { id: '1', name: 'Auckland' },
    { id: '2', name: 'Wellington' },
    { id: '3', name: 'Christchurch' }
  ]
};

// 通用测试工具函数
export const renderWithRouter = (component, { route = '/' } = {}) => {
  window.history.pushState({}, 'Test page', route);
  return render(component);
};

export const mockApiResponse = (method, url, data) => {
  const axios = require('axios').default;
  if (method === 'get') {
    axios.get.mockResolvedValueOnce({ data });
  } else if (method === 'post') {
    axios.post.mockResolvedValueOnce({ data });
  } else if (method === 'put') {
    axios.put.mockResolvedValueOnce({ data });
  } else if (method === 'delete') {
    axios.delete.mockResolvedValueOnce({ data });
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