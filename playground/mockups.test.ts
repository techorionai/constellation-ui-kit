import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listMockups } from './mockups';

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
