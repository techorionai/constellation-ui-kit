import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';

const src = (file: string) => fileURLToPath(new URL(`./src/${file}`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // The record example of the playground imports the kit by its package name, as an app does.
    alias: [
      { find: /^@techorionai\/constellation-ui-kit\/testing$/, replacement: src('testing.ts') },
      { find: /^@techorionai\/constellation-ui-kit$/, replacement: src('index.ts') },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: [
      'src/**/*.test.{ts,tsx}',
      'scripts/**/*.test.mjs',
      'tests/integration/totp.test.mjs',
      'playground/**/*.test.ts',
    ],
    css: false,
  },
});
