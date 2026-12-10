// @vitest-environment jsdom
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { expect, it } from 'vitest';
import { AppLayout, ConstellationProvider } from '@techorionai/constellation-ui-kit';

// Integration test I10. The test imports the kit from node_modules with the default Vitest
// configuration (no `server.deps.inline`). The kit JavaScript has no CSS import, so Node can load it.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it('I10 renders AppLayout from the installed package', async () => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <ConstellationProvider env="test">
        <AppLayout
          appName="Consumer app"
          navItems={[{ label: 'Tickets', path: '/tickets', count: 3, countLabel: 'tickets' }]}
        >
          <p>Content</p>
        </AppLayout>
      </ConstellationProvider>,
    );
  });
  expect(container.textContent).toContain('Consumer app');
  expect(container.textContent).toContain('Tickets');
  expect(container.textContent).toContain('Content');
  root.unmount();
});
