import { useMemo, type ReactNode } from 'react';
import { AuthContext, type AuthContextController } from '../auth/AuthProvider';
import type { AuthApi, AuthState, AuthStatus, AuthUser } from '../auth/types';

export interface TestAuthOptions {
  /** The status of the login. The default is `authenticated`. */
  status?: AuthStatus;
  /** The user. The default is `{ sub: 'test-user', name: 'Test User' }`. */
  user?: AuthUser;
  /** The granted scopes. The default is an empty list. */
  scopes?: readonly string[];
}

export interface TestAuthProviderProps extends TestAuthOptions {
  children?: ReactNode;
}

const DEFAULT_USER: AuthUser = { sub: 'test-user', name: 'Test User' };

/** A controller with a fixed state. It makes no network call. */
function staticController({
  status = 'authenticated',
  user = DEFAULT_USER,
  scopes = [],
}: TestAuthOptions): AuthContextController {
  const authenticated = status === 'authenticated';
  const state: AuthState = {
    status,
    user: authenticated ? user : null,
    error: null,
    scopes: authenticated ? [...scopes] : [],
  };
  const api: Pick<AuthApi, 'login' | 'logout' | 'stepUp' | 'getAccessToken' | 'hasScope'> = {
    login: () => Promise.resolve(),
    logout: () => Promise.resolve(),
    stepUp: () => Promise.resolve(),
    getAccessToken: () => Promise.resolve('test-token'),
    hasScope: (scope) => authenticated && state.scopes.includes(scope),
  };
  return {
    subscribe: () => () => {},
    getSnapshot: () => state,
    api: () => api,
    login: api.login,
    completeCallback: () => Promise.resolve({ kind: 'unauthenticated', returnTo: '/' }),
    finishCallback: () => {},
  };
}

/**
 * Puts a fixed login state in the kit auth context for a unit test (guideline section 16.3).
 * `useAuth`, `ScopeGate`, `RequireAuth`, and `UserMenu` then read this state.
 */
export function TestAuthProvider({ status, user, scopes, children }: TestAuthProviderProps) {
  const scopeKey = (scopes ?? []).join(' ');
  // A key of all user fields. An inline `user` object then does not make a new context value.
  const userKey = user === undefined ? '' : JSON.stringify(user);
  const value = useMemo(
    () => ({
      controller: staticController({
        status,
        user: userKey ? (JSON.parse(userKey) as AuthUser) : undefined,
        scopes: scopeKey ? scopeKey.split(' ') : [],
      }),
      appName: 'Test app',
      issuer: 'http://localhost:8080',
    }),
    [status, userKey, scopeKey],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
