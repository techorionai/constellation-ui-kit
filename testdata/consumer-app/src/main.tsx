import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/nprogress/styles.css';
import 'mantine-datatable/styles.css';
import '@techorionai/constellation-ui-kit/font.css';
import '@techorionai/constellation-ui-kit/styles.css';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Code,
  Group,
  Select,
  Stack,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import { IconInbox, IconTable, IconTicket, IconUsers } from '@tabler/icons-react';
import { AppSpotlight } from './AppSpotlight';
import { AuthApp } from './AuthApp';
import { RecordPage } from './RecordPage';
import { TablePage } from './TablePage';
import { VariantsPage } from './VariantsPage';
import {
  ActorBadge,
  AppLayout,
  ConfirmAction,
  ConstellationProvider,
  constellationDatesSettings,
  EmptyState,
  ErrorBoundary,
  ICON_MD,
  ICON_STROKE,
  LoadingState,
  PageHeader,
  PriorityLabel,
  ProblemAlert,
  StatusDot,
  type Actor,
  type Problem,
} from '@techorionai/constellation-ui-kit';

const problem: Problem = {
  type: 'about:blank',
  title: 'Invalid request',
  status: 400,
  code: 'validation_failed',
  detail: 'Check the fields.',
  requestId: 'req-1',
  errors: [{ field: '/name', code: 'required', message: 'Name is required.' }],
};

const COLORS = ['constellation', 'green', 'orange', 'red', 'gray', 'violet'];

/** Integration test A-I4: the light variants of each color and the input borders. */
function TokenCheck() {
  return (
    <Stack mt="xl">
      <Title order={2}>Token check</Title>
      <Group>
        {COLORS.map((color) => (
          <Badge key={color} color={color}>
            {color} badge
          </Badge>
        ))}
      </Group>
      {COLORS.map((color) => (
        <Alert key={color} color={color} title={`${color} alert`}>
          Alert text
        </Alert>
      ))}
      <TextInput label="Default input" />
      <TextInput label="Error input" error="Enter a value." />
      <Select label="Error select" data={['Open', 'Closed']} error="Choose a value." />
      <Select label="Plain select" data={['Open', 'Closed']} />
      <TextInput label="Focus input" />
      <TextInput label="Disabled input" disabled />
      <Checkbox label="Checked box" defaultChecked />
    </Stack>
  );
}

const ACTORS: Actor[] = [
  { type: 'user', id: 'u-1', name: 'Ada Lovelace' },
  { type: 'agent', id: 'a-1', name: 'Triage agent' },
  { type: 'service', id: 'svc-helpdesk-0001' },
  { type: 'workflow', id: 'w-1', name: 'Escalation' },
  { type: 'robot', id: 'r-1' },
];

/** Integration test B-I4: the actor badges in each form. */
function ActorCheck() {
  return (
    <Stack mt="xl">
      <Title order={2}>Actor check</Title>
      <Group>
        {ACTORS.map((actor) => (
          <ActorBadge key={actor.id} actor={actor} />
        ))}
      </Group>
      <ActorBadge actor={ACTORS[1]!} forActor={ACTORS[0]} />
      <ActorBadge actor={ACTORS[1]!} approvedBy={ACTORS[0]} />
    </Stack>
  );
}

/** Integration tests #13-I1 to #13-I8: a Select and notifications that stay open. */
function FocusCheck() {
  return (
    <Stack mt="xl">
      <Title order={2}>Focus check</Title>
      <Select label="Focus select" data={['Open', 'Closed']} clearable />
      <Group>
        <Button
          variant="default"
          onClick={() =>
            notifications.show({
              color: 'green',
              title: 'Ticket assigned',
              message: 'The ticket is assigned to Ada.',
              autoClose: false,
            })
          }
        >
          Show notification
        </Button>
        <Button
          variant="default"
          onClick={() => notifications.show({ message: 'Filters cleared.', autoClose: false })}
        >
          Show message
        </Button>
      </Group>
    </Stack>
  );
}

/** Integration tests of theme v2: the new components next to the base ones. */
function ComponentCheck() {
  return (
    <Stack mt="xl">
      <Title order={2}>Component check</Title>
      <Group>
        <StatusDot color="constellation">Open</StatusDot>
        <StatusDot color="orange">Pending</StatusDot>
        <StatusDot color="green">Resolved</StatusDot>
        <PriorityLabel level="urgent" label="Urgent" />
        <PriorityLabel level="low" label="Low" />
      </Group>
    </Stack>
  );
}

function HomePage() {
  const [retries, setRetries] = useState(0);
  return (
    <>
      <PageHeader title="Tickets" description="Example page" />
      <LoadingState />
      <EmptyState title="No tickets" text="Make a ticket to start." />
      <ProblemAlert problem={problem} />
      <ProblemAlert
        problem={{ ...problem, title: 'Service unavailable', status: 503, errors: undefined }}
        onRetry={() => setRetries((value) => value + 1)}
      />
      <Code data-testid="retries">retries: {retries}</Code>
      <ConfirmAction label="Delete" message="Delete this item?" onConfirm={() => {}} danger />
      <FocusCheck />
      <ActorCheck />
      <ComponentCheck />
      <TokenCheck />
    </>
  );
}

function Demo() {
  // The demo has no router. The path selects the page.
  const path = window.location.pathname;
  const [action, setAction] = useState('');
  return (
    <ConstellationProvider>
      <DatesProvider settings={constellationDatesSettings}>
        <ModalsProvider>
          <ErrorBoundary>
            <AppSpotlight onAction={setAction} />
            <AppLayout
              appName="Consumer app"
              withSpotlight
              navItems={[
                {
                  label: 'Tickets',
                  path: '#tickets',
                  icon: <IconTicket size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />,
                  count: 142,
                  countLabel: 'tickets',
                },
                {
                  label: 'Users',
                  path: '#users',
                  icon: <IconUsers size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />,
                },
                {
                  label: 'Unassigned',
                  path: '#unassigned',
                  section: 'Views',
                  icon: <IconInbox size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />,
                  count: 7,
                  countLabel: 'tickets',
                },
                {
                  label: 'SLA breached',
                  path: '#breached',
                  section: 'Views',
                  icon: <IconInbox size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />,
                  count: 3,
                  countColor: 'red',
                  countLabel: 'tickets',
                },
                {
                  label: 'Table',
                  path: '/table',
                  section: 'Pages',
                  icon: <IconTable size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />,
                },
                { label: 'Record', path: '/record', section: 'Pages' },
              ]}
            >
              <Code data-testid="spotlight-action">action: {action}</Code>
              {path === '/table' ? (
                <TablePage />
              ) : path === '/record' ? (
                <RecordPage />
              ) : path === '/variants' ? (
                <VariantsPage />
              ) : (
                <HomePage />
              )}
            </AppLayout>
          </ErrorBoundary>
        </ModalsProvider>
      </DatesProvider>
    </ConstellationProvider>
  );
}

// With VITE_ISSUER the app uses the login flow. Without it, the app shows the pages of the kit only.
const issuer = import.meta.env.VITE_ISSUER as string | undefined;

createRoot(document.getElementById('root')!).render(
  <StrictMode>{issuer ? <AuthApp issuer={issuer} /> : <Demo />}</StrictMode>,
);
