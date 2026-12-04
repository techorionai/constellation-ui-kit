import type { ComponentType, ReactNode } from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import { ConstellationProvider, constellationDatesSettings } from '../theme/ConstellationProvider';

export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper' | 'queries'> {
  /**
   * The app providers that go between `ConstellationProvider` and `DatesProvider`, for example
   * `QueryClientProvider` and a router (guideline section 2.4).
   */
  wrapper?: ComponentType<{ children: ReactNode }>;
}

/**
 * Render a component inside the provider tree of the app, with `env="test"` (guideline section
 * 16.3). The tree is `ConstellationProvider`, then `wrapper`, then `DatesProvider`, then
 * `ModalsProvider`, then `ui`.
 */
export function renderWithProviders(
  ui: ReactNode,
  { wrapper: Wrapper, ...options }: RenderWithProvidersOptions = {},
): RenderResult {
  function Providers({ children }: { children: ReactNode }) {
    const inner = (
      <DatesProvider settings={constellationDatesSettings}>
        <ModalsProvider>{children}</ModalsProvider>
      </DatesProvider>
    );
    return (
      <ConstellationProvider env="test">
        {Wrapper ? <Wrapper>{inner}</Wrapper> : inner}
      </ConstellationProvider>
    );
  }
  return render(ui, { ...options, wrapper: Providers });
}
