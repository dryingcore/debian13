import { defineConfig } from 'vitest/config';
import { contentPlugin } from '@portfolio/content';

export default defineConfig({
  plugins: [contentPlugin()],
  test: {
    name: 'web',
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
