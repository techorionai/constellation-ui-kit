import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import 'mantine-datatable/styles.css';
import '@techorionai/constellation-ui-kit/styles.css';
import { Alert, Badge, Checkbox, Group, Stack, TextInput, Title } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import { AuthApp } from './AuthApp';
import { TablePage } from './TablePage';
import {
  AppLayout,
  ConfirmAction,
  ConstellationProvider,
  constellationDatesSettings,
  EmptyState,
  ErrorBoundary,
  LoadingState,
  PageHeader,
  ProblemAlert,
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
      <TextInput label="Focus input" />
      <TextInput label="Disabled input" disabled />
      <Checkbox label="Checked box" defaultChecked />
    </Stack>
  );
}

function HomePage() {
  return (
    <>
      <PageHeader title="Tickets" description="Example page" />
      <LoadingState />
      <EmptyState title="No tickets" text="Make a ticket to start." />
      <ProblemAlert problem={problem} />
      <ConfirmAction label="Delete" message="Delete this item?" onConfirm={() => {}} danger />
      <TokenCheck />
    </>
  );
}

function Demo() {
  // The demo has no router. The path selects the page.
  const isTablePage = window.location.pathname === '/table';
  return (
    <ConstellationProvider>
      <DatesProvider settings={constellationDatesSettings}>
        <ModalsProvider>
          <ErrorBoundary>
            <AppLayout
              appName="Consumer app"
              navItems={[
                { label: 'Tickets', path: '#tickets' },
                { label: 'Users', path: '#users' },
                { label: 'Table', path: '/table' },
              ]}
            >
              {isTablePage ? <TablePage /> : <HomePage />}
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
