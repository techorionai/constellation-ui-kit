import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

const external = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  /^@mantine\//,
  '@tabler/icons-react',
  'dayjs',
  /^@testing-library\//,
  'vite',
  'oauth4webapi',
  /^node:/,
];

/**
 * Copies `src/theme/font.css` to `dist/font.css` with no change. The library build does not
 * process it, so the font files are not `data:` URLs. The consumer build resolves the import.
 */
function fontCss(): Plugin {
  return {
    name: 'constellation-font-css',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'font.css',
        source: readFileSync(resolve(import.meta.dirname, 'src/theme/font.css'), 'utf8'),
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    fontCss(),
    dts({ include: ['src'], exclude: ['src/**/*.test.*', 'src/test/**'], entryRoot: 'src' }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        vite: resolve(import.meta.dirname, 'src/vite.ts'),
        testing: resolve(import.meta.dirname, 'src/testing.ts'),
        'color-scheme': resolve(import.meta.dirname, 'src/color-scheme/color-scheme.js'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external,
      output: {
        entryFileNames: '[name].js',
        assetFileNames: (asset) =>
          asset.names.some((name) => name.endsWith('.css')) ? 'styles.css' : '[name][extname]',
      },
    },
    copyPublicDir: false,
  },
});
