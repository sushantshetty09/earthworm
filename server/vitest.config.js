import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    env: { NODE_ENV: 'test', MONGOMS_VERSION: '7.0.24' },
    testTimeout: 30000,
    hookTimeout: 120000,
    fileParallelism: false,
  },
});
