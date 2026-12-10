import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listMockups } from './mockups';
import { mockups } from './vite.config';

describe('playground mockup list', () => {
  // U16
  it('U16 gives one route for each tsx file of the mockup folder', () => {
    const directory = mkdtempSync(join(tmpdir(), 'mockups-'));
    try {
      writeFileSync(join(directory, 'shell.tsx'), 'export default () => null;');
      writeFileSync(join(directory, 'list.tsx'), 'export default () => null;');
      writeFileSync(join(directory, 'notes.md'), 'not a mockup');
      const list = listMockups(directory);
      expect(list.map((item) => item.name)).toEqual(['list', 'shell']);
      expect(list[0]!.file.endsWith('/list.tsx')).toBe(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

describe('playground virtual module', () => {
  // U16
  it('U16 gives the virtual module one route entry for each tsx file', () => {
    const directory = mkdtempSync(join(tmpdir(), 'mockups-'));
    try {
      writeFileSync(join(directory, 'shell.tsx'), 'export default () => null;');
      writeFileSync(join(directory, 'list.tsx'), 'export default () => null;');
      const plugin = mockups(directory) as unknown as {
        resolveId: (source: string) => string | null;
        load: (id: string) => string | null;
      };
      const id = plugin.resolveId('virtual:mockups');
      expect(id).toBe('\0virtual:mockups');
      const code = plugin.load(id!)!;
      expect(code.startsWith('export const mockups = [')).toBe(true);
      const names = [...code.matchAll(/name: "([^"]+)"/g)].map((match) => match[1]);
      expect(names).toEqual(['list', 'shell']);
      expect(code).toContain('import(');
      expect(plugin.load('other')).toBeNull();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
