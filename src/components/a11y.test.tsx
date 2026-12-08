import type { ReactElement } from 'react';
import { act, screen } from '@testing-library/react';
import { notifications } from '@mantine/notifications';
import { axe } from 'vitest-axe';
import { renderWithProviders } from '../testing';
import { notifyUndo } from '../notify';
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
import { RecordDetailLayout } from './RecordDetailLayout';
import { InlineSelect } from './InlineSelect';
import { InlineText } from './InlineText';
import { PersonLabel } from './PersonLabel';
import { TimerProgress } from './TimerProgress';
import { DurationInput } from './DurationInput';
import { timerState } from '../time/timer';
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
  'PageHeader with breadcrumbs and badges': () => (
    <PageHeader
      title="#1042 Printer is offline"
      breadcrumbs={<a href="/">Records</a>}
      badges={<span>Open</span>}
    />
  ),
  RecordDetailLayout: () => (
    <RecordDetailLayout
      header={<PageHeader title="#1042 Printer" />}
      main={<p>Main</p>}
      side={<p>Side</p>}
      sideLabel="Record details"
    />
  ),
  'InlineSelect field and badge': () => (
    <div>
      <InlineSelect
        label="Team"
        value="a"
        data={[{ value: 'a', label: 'Support' }]}
        onChange={() => {}}
        canEdit
      />
      <InlineSelect
        label="Team read"
        value={null}
        data={[]}
        onChange={() => {}}
        canEdit={false}
        emptyText="No team"
      />
      <InlineSelect
        label="Status"
        variant="badge"
        value="open"
        data={[
          { value: 'open', label: 'Open', color: 'constellation' },
          { value: 'pending', label: 'Pending', color: 'orange' },
        ]}
        onChange={() => {}}
        canEdit
        error="The change was not saved. Try again."
      />
    </div>
  ),
  InlineText: () => (
    <div>
      <InlineText
        label="Description"
        value="Text"
        onSave={async () => {}}
        canEdit
        emptyText="No description"
      />
      <InlineText
        label="Notes"
        value=""
        onSave={async () => {}}
        canEdit={false}
        emptyText="No notes"
      />
    </div>
  ),
  PersonLabel: () => (
    <div>
      <PersonLabel id="u-1" name="Ada Lovelace" />
      <PersonLabel id="1a2b3c4d-5e6f" />
      <PersonLabel id="a-1" type="agent" name="Triage agent" size="sm" />
    </div>
  ),
  TimerProgress: () => {
    const now = Date.parse('2026-12-08T12:00:00Z');
    const total = 8 * 3_600_000;
    return (
      <div>
        <TimerProgress
          label="First response"
          state={timerState({ dueAt: now + 20 * 60_000, totalMs: total, now })}
        />
        <TimerProgress
          label="Resolution"
          state={timerState({ dueAt: now - 2 * 3_600_000, totalMs: total, now })}
        />
        <TimerProgress
          label="Done"
          state={timerState({ dueAt: now + total, totalMs: total, now, completedAt: now })}
        />
        <TimerProgress label="Nothing" state={null} />
      </div>
    );
  },
  DurationInput: () => (
    <div>
      <DurationInput
        label="Response target"
        value={10080}
        onChange={() => {}}
        min={1}
        max={525600}
      />
      <DurationInput
        label="Resolution target"
        value={null}
        onChange={() => {}}
        min={1}
        max={525600}
        error="The change was not saved. Try again."
      />
    </div>
  ),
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
  it.each(Object.keys(cases))('U17 A-U12 B-U15 #15-U23 %s has no violation', async (name) => {
    const { container } = renderWithProviders(cases[name]!());
    expect(await axe(container, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  // #15-U23
  it('#15-U23 an open Undo notification has no violation', async () => {
    renderWithProviders(<p>Page</p>);
    act(() => void notifyUndo('Status changed', 'Now Pending.', () => {}));
    await screen.findByRole('button', { name: 'Undo' });
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
    act(() => notifications.clean());
  });

  // #13-U6
  it('#13-U6 an open notification has no violation', async () => {
    renderWithProviders(<p>Page</p>);
    act(() => {
      notifications.show({ color: 'green', title: 'Saved', message: 'Done', autoClose: false });
    });
    await screen.findByRole('button', { name: 'Close notification' });
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
    act(() => notifications.clean());
  });
});
