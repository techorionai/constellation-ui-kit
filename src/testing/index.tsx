import type { ComponentType, ReactNode } from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import { ConstellationProvider, constellationDatesSettings } from '../theme/ConstellationProvider';
import { TestAuthProvider, type TestAuthOptions } from './auth';

export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
export { TestAuthProvider, type TestAuthOptions, type TestAuthProviderProps } from './auth';

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper' | 'queries'> {
  /**
   * The app providers that go between `ConstellationProvider` and `DatesProvider`, for example
   * `QueryClientProvider` and a router (guideline section 2.4).
   */
  wrapper?: ComponentType<{ children: ReactNode }>;
  /**
   * A fixed login state. When it is set, `TestAuthProvider` goes inside `ModalsProvider` and
   * around `ui`, at the position of `AuthProvider` in guideline section 2.4.
   */
  auth?: TestAuthOptions;
}

/**
 * Render a component inside the provider tree of the app, with `env="test"` (guideline section
 * 16.3). The tree is `ConstellationProvider`, then `wrapper`, then `DatesProvider`, then
 * `ModalsProvider`, then `TestAuthProvider` (only with `auth`), then `ui`.
 */
export function renderWithProviders(
  ui: ReactNode,
  { wrapper: Wrapper, auth, ...options }: RenderWithProvidersOptions = {},
): RenderResult {
  function Providers({ children }: { children: ReactNode }) {
    const inner = (
      <DatesProvider settings={constellationDatesSettings}>
        <ModalsProvider>
          {auth ? <TestAuthProvider {...auth}>{children}</TestAuthProvider> : children}
        </ModalsProvider>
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
