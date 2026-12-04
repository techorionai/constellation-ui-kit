import type { ReactNode } from 'react';
import { useAuth } from './AuthProvider';

export interface ScopeGateProps {
  /** One scope or a list of scopes. An empty list always shows the `fallback`. */
  scope: string | readonly string[];
  /** `all`: the user must have each scope. `any`: one scope is sufficient. The default is `all`. */
  match?: 'all' | 'any';
  /** The content when the user does not have the scopes. The default is nothing. */
  fallback?: ReactNode;
  children?: ReactNode;
}

/**
 * Shows the children only when the user has the scopes (guideline section 13.2). The UI only
 * hides the action. The API still checks each call.
 */
export function ScopeGate({ scope, match = 'all', fallback = null, children }: ScopeGateProps) {
  const { hasScope } = useAuth();
  const scopes: readonly string[] = typeof scope === 'string' ? [scope] : scope;
  const granted =
    scopes.length > 0 &&
    (match === 'any'
      ? scopes.some((item) => hasScope(item))
      : scopes.every((item) => hasScope(item)));
  return <>{granted ? children : fallback}</>;
}
