declare module 'virtual:mockups' {
  import type { ComponentType } from 'react';
  export const mockups: { name: string; load: () => Promise<{ default: ComponentType }> }[];
}
