import type { ReactElement } from 'react';
import { act, screen } from '@testing-library/react';
import { notifications } from '@mantine/notifications';
import { axe } from 'vitest-axe';
import { renderWithProviders } from '../testing';
import { AppLayout } from './AppLayout';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { PageHeader } from './PageHeader';
import { LoadingState } from './LoadingState';
import { EmptyState } from './EmptyState';
import { ProblemAlert } from './ProblemAlert';
import { NotFoundPage } from './NotFoundPage';
import { ConfirmAction } from './ConfirmAction';
import { ErrorBoundary } from './ErrorBoundary';
import { ActorBadge } from './ActorBadge';
import { ScopeGate } from '../auth/ScopeGate';
import { TestAuthProvider } from '../testing';

const problem = {
  type: 'about:blank',
  title: 'Invalid request',
  status: 400,
  code: 'validation_failed',
  detail: 'Check the fields.',
  requestId: 'req-1',
  errors: [{ field: '/name', code: 'required', message: 'Name is required.' }],
};

function Boom(): never {
  throw new Error('x');
}

const cases: Record<string, () => ReactElement> = {
  AppLayout: () => (
    <AppLayout appName="App" navItems={[{ label: 'Home', path: '/' }]}>
      <PageHeader title="Home" description="Text" actions={<button>Act</button>} />
    </AppLayout>
  ),
  ColorSchemeToggle: () => <ColorSchemeToggle />,
  LoadingState: () => <LoadingState />,
  EmptyState: () => (
    <EmptyState title="Empty" text="Nothing here." action={<button>Add item</button>} />
  ),
  'EmptyState with titleOrder': () => <EmptyState title="Empty" titleOrder={3} />,
  ProblemAlert: () => <ProblemAlert problem={problem} />,
  'ProblemAlert with onRetry': () => (
    <ProblemAlert problem={{ ...problem, status: 503 }} onRetry={() => {}} />
  ),
  'AppLayout with Spotlight': () => (
    <AppLayout
      appName="App"
      navItems={[{ label: 'Home', path: '/' }]}
      withSpotlight
      appIcon={<span aria-hidden="true">*</span>}
      userMenu={<button>User</button>}
    >
      <p>Body</p>
    </AppLayout>
  ),
  ScopeGate: () => (
    <TestAuthProvider scopes={['a:b:read']}>
      <ScopeGate scope="a:b:read">
        <button>Edit</button>
      </ScopeGate>
      <ScopeGate scope="a:b:write" fallback={<p>Read only</p>}>
        <button>Write</button>
      </ScopeGate>
    </TestAuthProvider>
  ),
  'ActorBadge single forms': () => (
    <div>
      <ActorBadge actor={{ type: 'user', id: 'u-1', name: 'Ada' }} />
      <ActorBadge actor={{ type: 'agent', id: 'a-1', name: 'Triage agent' }} />
      <ActorBadge actor={{ type: 'service', id: '1a2b3c4d-5e6f' }} />
      <ActorBadge actor={{ type: 'workflow', id: 'w-1', name: 'Escalation' }} />
      <ActorBadge actor={{ type: 'robot', id: 'r-1' }} />
    </div>
  ),
  'ActorBadge for form': () => (
    <ActorBadge
      actor={{ type: 'agent', id: 'a-1', name: 'Triage agent' }}
      forActor={{ type: 'user', id: 'u-1', name: 'Ada' }}
    />
  ),
  'ActorBadge approved form': () => (
    <ActorBadge
      actor={{ type: 'agent', id: 'a-1', name: 'Triage agent' }}
      approvedBy={{ type: 'user', id: 'u-1', name: 'Ada' }}
    />
  ),
  NotFoundPage: () => <NotFoundPage />,
  ConfirmAction: () => <ConfirmAction label="Delete" message="Sure?" onConfirm={() => {}} />,
  ErrorBoundary: () => (
    <ErrorBoundary>
      <Boom />
    </ErrorBoundary>
  ),
};

describe.each(['light', 'dark'])('accessibility in the %s scheme', (scheme) => {
  beforeEach(() => {
    window.localStorage.setItem('mantine-color-scheme-value', scheme);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  // U17, A-U12
  it.each(Object.keys(cases))('U17 A-U12 B-U15 %s has no violation', async (name) => {
    const { container } = renderWithProviders(cases[name]!());
    expect(await axe(container, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  // #13-U6
  it('#13-U6 an open notification has no violation', async () => {
    const { container } = renderWithProviders(<p>Page</p>);
    act(() => {
      notifications.show({ color: 'green', title: 'Saved', message: 'Done', autoClose: false });
    });
    await screen.findByRole('button', { name: 'Close notification' });
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
    expect(container).toBeTruthy();
    act(() => notifications.clean());
  });
});
