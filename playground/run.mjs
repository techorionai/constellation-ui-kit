#!/usr/bin/env node
// Starts the mockup playground. Set MOCKUP_DIR to the absolute path of the mockup folder.
// Each `*.tsx` file of the folder is a page on its own route. See docs/development.md.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const server = await createServer({
  configFile: join(here, 'vite.config.ts'),
  configLoader: 'runner',
});
await server.listen();
server.printUrls();
