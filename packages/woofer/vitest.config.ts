import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    globals: false,
    include: ['tests/**/*.test.ts'],
    clearMocks: true,
    root: path.resolve(__dirname),
  },
});
