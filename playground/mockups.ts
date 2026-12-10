import { readdirSync, statSync } from 'node:fs';
import { join, parse } from 'node:path';

/**
 * Lists the mockup files of a folder. A mockup is a `*.tsx` file. The name of the file without the
 * extension is the route. The list is sorted by name.
 */
export interface Mockup {
  name: string;
  file: string;
}

export function listMockups(directory: string): Mockup[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith('.tsx') && statSync(join(directory, file)).isFile())
    .map((file) => ({ name: parse(file).name, file: join(directory, file).replaceAll('\\', '/') }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
