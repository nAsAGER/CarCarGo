import '@testing-library/jest-dom';
import { vi } from 'vitest';

// 设置全局的 vi
<<<<<<< HEAD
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
=======
global.vi = vi;
>>>>>>> aa37707ff4a34a70fa6eabf7ae5dfe6da3c69bbf
