import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { constellationColorScheme } from '../src/vite';
import { listMockups } from './mockups';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');
const VIRTUAL = 'virtual:mockups';

/** The folder of the mockups. It is an absolute path outside the repository. */
export function mockupDirectory(): string {
  const directory = process.env.MOCKUP_DIR;
  if (!directory || !isAbsolute(directory)) {
    throw new Error('Set MOCKUP_DIR to the absolute path of the mockup folder.');
  }
  return resolve(directory);
}

/**
 * A virtual module with one entry for each `*.tsx` file of the mockup folder. A mockup outside
 * the repository has no `node_modules`, so its bare imports resolve from the playground. Thus it
 * uses one copy of React and Mantine.
 */
export function mockups(directory: string): Plugin {
  return {
    name: 'constellation-playground-mockups',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === VIRTUAL) return `\0${VIRTUAL}`;
      const outside =
        importer && !importer.replaceAll('\\', '/').startsWith(repoRoot.replaceAll('\\', '/'));
      const bare = !source.startsWith('.') && !isAbsolute(source) && !source.startsWith('\0');
      if (outside && bare) {
        return this.resolve(source, join(here, 'src', 'main.tsx'), { skipSelf: true });
      }
      return null;
    },
    load(id) {
      if (id !== `\0${VIRTUAL}`) return null;
      const entries = listMockups(directory).map(
        (item) =>
          `{ name: ${JSON.stringify(item.name)}, load: () => import(${JSON.stringify(item.file)}) }`,
      );
      return `export const mockups = [${entries.join(',')}];`;
    },
    configureServer(server) {
      server.watcher.add(directory);
      const reload = () => {
        const module = server.moduleGraph.getModuleById(`\0${VIRTUAL}`);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', reload);
      server.watcher.on('unlink', reload);
    },
  };
}

export function playgroundConfig(directory: string = mockupDirectory()) {
  return defineConfig({
    root: here,
    plugins: [react(), constellationColorScheme(), mockups(directory)],
    resolve: {
      // The mockups import the kit by its package name, as an app does.
      alias: [
        {
          find: /^@techorionai\/constellation-ui-kit\/testing$/,
          replacement: resolve(repoRoot, 'src/testing.ts'),
        },
        {
          find: /^@techorionai\/constellation-ui-kit\/font\.css$/,
          replacement: resolve(repoRoot, 'src/theme/font.css'),
        },
        {
          find: /^@techorionai\/constellation-ui-kit$/,
          replacement: resolve(repoRoot, 'src/index.ts'),
        },
      ],
      dedupe: ['react', 'react-dom', '@mantine/core', '@mantine/hooks', '@tabler/icons-react'],
    },
    css: { postcss: repoRoot },
    server: { fs: { allow: [repoRoot, directory] }, host: '127.0.0.1' },
  });
}

export default () => playgroundConfig();
