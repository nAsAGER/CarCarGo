import '@testing-library/jest-dom';
import { vi } from 'vitest';

// 设置全局的 vi
global.vi = vi;

// 删除重复的 axios mock，因为我们在 setup.js 中已经有了完整的 mock
