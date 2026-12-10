import { StrictMode, Suspense, lazy, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/nprogress/styles.css';
import '../../src/theme/font.css';
import { Anchor, Code, Stack, Text, Title } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import { mockups } from 'virtual:mockups';
import {
  ConstellationProvider,
  constellationDatesSettings,
} from '@techorionai/constellation-ui-kit';

// The provider tree is the same as the one of testdata/consumer-app/src/main.tsx.
const pages = new Map<string, ReactElement>(
  mockups.map((mockup) => {
    const Mockup = lazy(mockup.load);
    return [mockup.name, <Mockup key={mockup.name} />];
  }),
);

function Page({ name }: { name: string }) {
  const page = pages.get(name);
  if (!page) return <Text>No mockup named {name}.</Text>;
  return <Suspense fallback={null}>{page}</Suspense>;
}

function Index() {
  return (
    <Stack p="xl">
      <Title order={1}>Mockups</Title>
      {mockups.length === 0 ? <Text>The mockup folder has no tsx file.</Text> : null}
      {mockups.map((mockup) => (
        <Anchor key={mockup.name} href={`/${mockup.name}`}>
          <Code>{mockup.name}</Code>
        </Anchor>
      ))}
    </Stack>
  );
}

function App() {
  const name = window.location.pathname.replace(/^\/+|\/+$/g, '');
  return (
    <ConstellationProvider>
      <DatesProvider settings={constellationDatesSettings}>
        <ModalsProvider>{name ? <Page name={name} /> : <Index />}</ModalsProvider>
      </DatesProvider>
    </ConstellationProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
