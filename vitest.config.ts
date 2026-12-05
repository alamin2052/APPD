import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: [
      'packages/**/src/**/*.test.{ts,tsx}',
      'packages/**/scripts/**/*.test.{ts,mjs}',
      'apps/**/src/**/*.test.ts',
    ],
    css: false,
    reporters: 'default',
  },
});
