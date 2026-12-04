import { useMemo, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loginFully, makeHarness } from '../test/auth';
import { act, renderHook, renderWithProviders, screen } from '../testing';
import { AuthContext, useAuth } from './AuthProvider';
import { ScopeGate } from './ScopeGate';

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/tickets/1');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

describe('granted scopes', () => {
  // B-U1
  it('B-U1 reads the scopes of the token response', async () => {
    const h = makeHarness();
    h.identity.scope = 'a:b:read a:b:write';
    await loginFully(h);
    expect(h.controller.getSnapshot().scopes).toEqual(['a:b:read', 'a:b:write']);
    expect(h.controller.hasScope('a:b:write')).toBe(true);
    expect(h.controller.hasScope('a:b:delete')).toBe(false);
    expect(h.controller.api().hasScope('a:b:read')).toBe(true);
  });

  // B-U2
  it('B-U2 gives an empty list when the token response has no scope', async () => {
    const h = makeHarness();
    await loginFully(h);
    expect(h.controller.getSnapshot().status).toBe('authenticated');
    expect(h.controller.getSnapshot().scopes).toEqual([]);
    expect(h.controller.hasScope('demo:item:read')).toBe(false);
    expect(h.controller.hasScope('openid')).toBe(false);
  });

  it('removes empty items of the scope value', async () => {
    const h = makeHarness();
    h.identity.scope = ' a:b:read  a:b:write ';
    await loginFully(h);
    expect(h.controller.getSnapshot().scopes).toEqual(['a:b:read', 'a:b:write']);
  });

  // B-U3
  it('B-U3 changes the scopes at a refresh', async () => {
    const h = makeHarness();
    h.identity.scope = 'a:b:read a:b:write';
    h.identity.refreshScope = 'a:b:read';
    await loginFully(h);
    await h.controller.getAccessToken({ forceRefresh: true });
    expect(h.controller.getSnapshot().scopes).toEqual(['a:b:read']);
    expect(h.controller.hasScope('a:b:write')).toBe(false);
  });

  // B-U3a
  it('B-U3a keeps the scopes when the refresh response has no scope', async () => {
    const h = makeHarness();
    h.identity.scope = 'a:b:read a:b:write';
    await loginFully(h);
    await h.controller.getAccessToken({ forceRefresh: true });
    expect(h.controller.getSnapshot().scopes).toEqual(['a:b:read', 'a:b:write']);
  });

  // B-U3b
  it('B-U3b clears the state and starts no login when the refresh gives a different sub', async () => {
    const h = makeHarness();
    h.identity.scope = 'a:b:read a:b:write';
    await loginFully(h);
    h.redirects.length = 0;
    h.identity.sub = 'user-2';
    await expect(h.controller.getAccessToken({ forceRefresh: true })).rejects.toMatchObject({
      code: 'invalid_response',
    });
    const state = h.controller.getSnapshot();
    expect(state.status).toBe('unauthenticated');
    expect(state.user).toBeNull();
    expect(state.scopes).toEqual([]);
    expect(h.redirects).toEqual([]);
    await expect(h.controller.getAccessToken()).rejects.toMatchObject({ code: 'login_required' });
  });

  // B-U3c
  it('B-U3c has no scopes in the initial state and after a failed silent login', async () => {
    const h = makeHarness();
    expect(h.controller.getSnapshot().status).toBe('loading');
    expect(h.controller.getSnapshot().scopes).toEqual([]);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage full');
    });
    const stop = h.controller.start();
    await vi.waitFor(() => expect(h.controller.getSnapshot().status).toBe('error'));
    expect(h.controller.getSnapshot().scopes).toEqual([]);
    stop();
  });

  // B-U4
  it('B-U4 clears the scopes at logout and after a failed refresh', async () => {
    const out = makeHarness();
    out.identity.scope = 'a:b:read';
    await loginFully(out);
    await out.controller.logout();
    expect(out.controller.getSnapshot().scopes).toEqual([]);
    expect(out.controller.hasScope('a:b:read')).toBe(false);

    const failed = makeHarness();
    failed.identity.scope = 'a:b:read';
    await loginFully(failed);
    failed.identity.refreshError = 'invalid_grant';
    await expect(failed.controller.getAccessToken({ forceRefresh: true })).rejects.toMatchObject({
      code: 'invalid_grant',
    });
    expect(failed.controller.getSnapshot().scopes).toEqual([]);
    expect(failed.controller.hasScope('a:b:read')).toBe(false);
  });

  it('clears the scopes after a callback error', async () => {
    const h = makeHarness();
    await h.controller.login('/tickets/1');
    const state = new URL(h.redirects[0]!).searchParams.get('state')!;
    await h.controller.completeCallback(
      new URL(`${window.location.origin}/auth/callback?error=access_denied&state=${state}`),
    );
    expect(h.controller.getSnapshot().status).toBe('error');
    expect(h.controller.getSnapshot().scopes).toEqual([]);
  });
});

describe('useAuth hasScope', () => {
  // Review finding R1 of PR #8.
  it('gives a new hasScope that agrees with scopes after a refresh removes a scope', async () => {
    const h = makeHarness();
    h.identity.scope = 'a:b:read a:b:write';
    h.identity.refreshScope = 'a:b:read';
    await loginFully(h);
    const value = {
      controller: h.controller,
      appName: 'Test app',
      issuer: 'http://localhost:8080',
    };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
    const { result } = renderHook(
      () => {
        const { hasScope, scopes } = useAuth();
        const canWrite = useMemo(() => hasScope('a:b:write'), [hasScope]);
        return { canWrite, scopes, hasScope };
      },
      { wrapper },
    );
    expect(result.current.canWrite).toBe(true);
    await act(async () => {
      await h.controller.getAccessToken({ forceRefresh: true });
    });
    expect(result.current.scopes).toEqual(['a:b:read']);
    expect(result.current.canWrite).toBe(false);
    expect(result.current.hasScope('a:b:write')).toBe(false);
    expect(result.current.hasScope('a:b:read')).toBe(true);
  });
});

describe('ScopeGate', () => {
  const scopes = ['a:b:read', 'a:b:write'];

  // B-U5
  it('B-U5 shows the children for a granted scope and the fallback for another scope', () => {
    renderWithProviders(
      <>
        <ScopeGate scope="a:b:write">
          <p>Edit</p>
        </ScopeGate>
        <ScopeGate scope="a:b:delete" fallback={<p>Read only</p>}>
          <p>Delete</p>
        </ScopeGate>
      </>,
      { auth: { scopes } },
    );
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Read only')).toBeInTheDocument();
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });

  // B-U6
  it('B-U6 uses match any and match all', () => {
    renderWithProviders(
      <>
        <ScopeGate scope={['a:b:read', 'a:b:delete']} match="any" fallback={<p>Any no</p>}>
          <p>Any yes</p>
        </ScopeGate>
        <ScopeGate scope={['a:b:read', 'a:b:delete']} match="all" fallback={<p>All no</p>}>
          <p>All yes</p>
        </ScopeGate>
      </>,
      { auth: { scopes } },
    );
    expect(screen.getByText('Any yes')).toBeInTheDocument();
    expect(screen.getByText('All no')).toBeInTheDocument();
    expect(screen.queryByText('All yes')).not.toBeInTheDocument();
  });

  // B-U7
  it('B-U7 shows the fallback when the status is not authenticated', () => {
    renderWithProviders(
      <ScopeGate scope="a:b:read" fallback={<p>No access</p>}>
        <p>Granted</p>
      </ScopeGate>,
      { auth: { status: 'loading', scopes } },
    );
    expect(screen.getByText('No access')).toBeInTheDocument();
    expect(screen.queryByText('Granted')).not.toBeInTheDocument();
  });

  // B-U7a
  it('B-U7a shows the fallback for an empty scope list with match all and any', () => {
    renderWithProviders(
      <>
        <ScopeGate scope={[]} match="all" fallback={<p>All fallback</p>}>
          <p>All children</p>
        </ScopeGate>
        <ScopeGate scope={[]} match="any" fallback={<p>Any fallback</p>}>
          <p>Any children</p>
        </ScopeGate>
      </>,
      { auth: { scopes } },
    );
    expect(screen.getByText('All fallback')).toBeInTheDocument();
    expect(screen.getByText('Any fallback')).toBeInTheDocument();
    expect(screen.queryByText(/children/)).not.toBeInTheDocument();
  });
});
