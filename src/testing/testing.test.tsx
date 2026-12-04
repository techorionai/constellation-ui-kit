import { createContext, useContext, useState } from 'react';
import type { AuthApi } from '../auth/types';
import type { ReactNode } from 'react';
import { Button } from '@mantine/core';
import { useDatesContext } from '@mantine/dates';
import { modals } from '@mantine/modals';
import { useAuth } from '../auth/AuthProvider';
import { ScopeGate } from '../auth/ScopeGate';
import { renderWithProviders, screen, TestAuthProvider, userEvent } from './index';

const AppContext = createContext('missing');

function AppWrapper({ children }: { children: ReactNode }) {
  return <AppContext.Provider value="from wrapper">{children}</AppContext.Provider>;
}

function Probe() {
  const value = useContext(AppContext);
  const dates = useDatesContext();
  return (
    <>
      <p>context: {value}</p>
      <p>
        dates: {dates.locale} {dates.firstDayOfWeek}
      </p>
      <Button onClick={() => modals.open({ title: 'Details', children: <p>Modal body</p> })}>
        Open
      </Button>
    </>
  );
}

describe('renderWithProviders', () => {
  // A-U9
  it('A-U9 renders the wrapper, the dates settings, and the modals with no transition', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Probe />, { wrapper: AppWrapper });
    expect(screen.getByText('context: from wrapper')).toBeInTheDocument();
    expect(screen.getByText('dates: en 1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog', { name: 'Details' })).toBeVisible();
    expect(screen.getByText('Modal body')).toBeVisible();
  });

  // A-U10
  it('A-U10 re-exports screen and userEvent', () => {
    expect(typeof screen.getByRole).toBe('function');
    expect(typeof userEvent.setup).toBe('function');
    expect(typeof renderWithProviders).toBe('function');
  });
});

function ScopeProbe() {
  const auth = useAuth();
  const [token, setToken] = useState('');
  return (
    <>
      <ScopeGate scope="a:b:write" fallback={<p>No write</p>}>
        <p>Can write</p>
      </ScopeGate>
      <ScopeGate scope="a:b:delete" fallback={<p>No delete</p>}>
        <p>Can delete</p>
      </ScopeGate>
      <p>read: {String(auth.hasScope('a:b:read'))}</p>
      <p>user: {auth.user?.name ?? 'none'}</p>
      <Button onClick={() => void auth.getAccessToken().then(setToken)}>Token</Button>
      <p>token: {token}</p>
    </>
  );
}

describe('renderWithProviders auth option', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // B-U16
  it('B-U16 gives a fixed login state to ScopeGate and useAuth with no fetch call', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const user = userEvent.setup();
    renderWithProviders(<ScopeProbe />, { auth: { scopes: ['a:b:read', 'a:b:write'] } });
    expect(screen.getByText('Can write')).toBeInTheDocument();
    expect(screen.getByText('No delete')).toBeInTheDocument();
    expect(screen.getByText('read: true')).toBeInTheDocument();
    expect(screen.getByText('user: Test User')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Token' }));
    expect(await screen.findByText('token: test-token')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  // B-U17
  it('B-U17 shows the fallback for an unauthenticated state, and needs auth for useAuth', () => {
    renderWithProviders(
      <ScopeGate scope="a:b:read" fallback={<p>Fallback</p>}>
        <p>Children</p>
      </ScopeGate>,
      { auth: { status: 'unauthenticated' } },
    );
    expect(screen.getByText('Fallback')).toBeInTheDocument();
    expect(screen.queryByText('Children')).not.toBeInTheDocument();
    // Without `auth`, the tree of A-U9 has no auth context.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderWithProviders(<ScopeGate scope="a:b:read" />)).toThrow(
      'Use this component inside AuthProvider.',
    );
    vi.restoreAllMocks();
  });

  it('TestAuthProvider gives the test user by default', () => {
    renderWithProviders(
      <TestAuthProvider scopes={['a:b:read']}>
        <ScopeProbe />
      </TestAuthProvider>,
    );
    expect(screen.getByText('read: true')).toBeInTheDocument();
    expect(screen.getByText('user: Test User')).toBeInTheDocument();
  });

  // Review finding R11 of PR #8.
  it('TestAuthProvider keeps the same auth value for an inline user object', () => {
    const values = new Set<AuthApi>();
    function Collect() {
      values.add(useAuth());
      return null;
    }
    const tree = (name: string) => (
      <TestAuthProvider user={{ sub: 'u-1', name }}>
        <Collect />
      </TestAuthProvider>
    );
    const { rerender } = renderWithProviders(tree('One'));
    rerender(tree('One'));
    rerender(tree('One'));
    expect(values.size).toBe(1);
    rerender(tree('Two'));
    expect(values.size).toBe(2);
  });
});
