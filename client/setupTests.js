import '@testing-library/jest-dom';
import { vi } from 'vitest';

// 设置全局的 vi
global.vi = vi;

vi.mock('./src/utils/api', () => {
  return {
    default: {
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() }
      },
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn()
    }
  };
});
