import { readFileSync } from 'node:fs';
import { NavLink } from '@mantine/core';
import { axe } from 'vitest-axe';
import { renderWithProviders, screen, userEvent, within } from '../testing';
import { contrastRatio } from '../theme/contrast';
import { AppLayout, type NavItem } from './AppLayout';
import { ConstellationMark } from './ConstellationMark';
import { InlineSelect } from './InlineSelect';
import { PageHeader } from './PageHeader';
import { PriorityLabel } from './PriorityLabel';
import { PropertyList } from './PropertyList';
import { RecordDetailLayout } from './RecordDetailLayout';
import { StatusDot } from './StatusDot';
import { TimerProgress } from './TimerProgress';
import { UserMenu } from '../auth/UserMenu';
import { timerState } from '../time/timer';

const items: NavItem[] = [
  { label: 'Tickets', path: '/tickets', count: 142, countLabel: 'tickets' },
  { label: 'My tickets', path: '/mine', section: 'Views', count: 12, countLabel: 'tickets' },
  {
    label: 'SLA breached',
    path: '/breached',
    section: 'Views',
    count: 7,
    countColor: 'red',
    countLabel: 'tickets',
  },
  { label: 'None breached', path: '/none', section: 'Views', count: 0, countColor: 'red' },
  { label: 'Customers', path: '/customers', section: 'Directory' },
];

function withBelowMd<T>(run: () => T): T {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    ...original(query),
    matches: query.includes('max-width'),
  })) as typeof window.matchMedia;
  try {
    return run();
  } finally {
    window.matchMedia = original;
  }
}

describe('AppLayout navbar (plan 009)', () => {
  // U8
  it('U8 shows section labels and counts and passes rightSection to renderLink', () => {
    const calls: { path: string; hasNode: boolean }[] = [];
    renderWithProviders(
      <AppLayout
        appName="Helpdesk"
        navItems={items}
        renderLink={(item, { rightSection }) => {
          calls.push({ path: item.path, hasNode: rightSection !== undefined });
          return (
            <NavLink
              component="a"
              href={item.path}
              label={item.label}
              rightSection={rightSection}
            />
          );
        }}
      />,
    );
    expect(calls.slice(0, 5).map((call) => call.hasNode)).toEqual([true, true, true, true, false]);
    const labels = [...document.querySelectorAll('.constellation-overline')].map(
      (el) => el.textContent,
    );
    expect(labels).toEqual(['Views', 'Directory']);
    const counts = [...document.querySelectorAll('.constellation-nav-count')];
    expect(counts).toHaveLength(4);
    expect(counts[0]).toHaveAttribute('data-count-color', 'gray');
    expect(counts[2]).toHaveAttribute('data-count-color', 'red');
    // A count of 0 is gray, also with countColor red.
    expect(counts[3]).toHaveAttribute('data-count-color', 'gray');
    expect(screen.getByRole('link', { name: 'My tickets 12 tickets' })).toBeInTheDocument();
  });

  // U8
  it('U8 renders links with no count for a renderLink with one parameter', () => {
    renderWithProviders(
      <AppLayout
        appName="Helpdesk"
        navItems={items}
        renderLink={(item) => (
          <a href={item.path} data-custom="yes">
            {item.label}
          </a>
        )}
      />,
    );
    expect(screen.getByRole('link', { name: 'My tickets' })).toBeInTheDocument();
    expect(document.querySelectorAll('.constellation-nav-count')).toHaveLength(0);
  });

  // U26
  it('U26 shows the mark tile and the app name, or the appIcon in place of the tile', () => {
    const { container, unmount } = renderWithProviders(
      <AppLayout appName="Helpdesk" navItems={[]} />,
    );
    const header = screen.getByRole('banner');
    const svg = header.querySelector('svg[aria-hidden="true"][viewBox="0 0 24 24"]');
    expect(svg).toHaveAttribute('width', '28');
    expect(within(header).getByText('Helpdesk')).toBeInTheDocument();
    expect(container.querySelector('.mantine-ThemeIcon-root')).toBeNull();
    unmount();
    renderWithProviders(
      <AppLayout appName="Helpdesk" navItems={[]} appIcon={<span data-testid="icon" />} />,
    );
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByRole('banner').querySelector('rect[fill="currentColor"]')).toBeNull();
  });
});

describe('ConstellationMark', () => {
  // U26
  it('U26 is decorative, has the size prop, and uses the mark color with white stars', () => {
    const { container } = renderWithProviders(<ConstellationMark size={40} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '40');
    expect(svg.style.color).toBe('var(--constellation-mark)');
    expect(svg.querySelector('rect')).toHaveAttribute('fill', 'currentColor');
    expect(svg.querySelector('path')).toHaveAttribute('fill', '#ffffff');
  });
});

describe('UserMenu in the navbar footer (plan 009)', () => {
  const auth = { user: { sub: 'u1', name: 'Maya Andersen', email: 'maya.andersen@example.com' } };

  // U9
  it('U9 shows the user button with the name and the email in the navbar, not the banner', async () => {
    renderWithProviders(<AppLayout appName="Helpdesk" navItems={[]} userMenu={<UserMenu />} />, {
      auth,
    });
    const button = screen.getByRole('button', {
      name: 'Maya Andersen maya.andersen@example.com User menu',
    });
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toContainElement(button);
    expect(screen.getByRole('banner')).not.toContainElement(button);
    expect(button).toHaveTextContent('MA');
    expect(button).toHaveTextContent('Maya Andersen');
    expect(button).toHaveTextContent('maya.andersen@example.com');
  });

  // U9
  it('U9 opens a menu with the signed in text, the account link, menuItems, and Log out', async () => {
    const user = userEvent.setup();
    renderWithProviders(<UserMenu menuItems={<span data-testid="app-item">App item</span>} />, {
      auth,
    });
    await user.click(screen.getByRole('button', { name: /User menu/ }));
    expect(await screen.findByText('Signed in as maya.andersen@example.com')).toBeInTheDocument();
    const link = screen.getByRole('menuitem', { name: 'Account security' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const divider = document.querySelector('.mantine-Menu-divider')!;
    const appItem = screen.getByTestId('app-item');
    expect(
      appItem.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: 'Log out' })).toBeInTheDocument();
  });

  // U9
  it('U9 uses the email as the first line when the user has no name, and renders nothing with no user', () => {
    const { unmount } = renderWithProviders(<UserMenu />, {
      auth: { user: { sub: 'u2', email: 'a@b.io' } },
    });
    expect(screen.getByRole('button', { name: 'a@b.io User menu' })).toBeInTheDocument();
    unmount();
    const { container } = renderWithProviders(<UserMenu />, {
      auth: { status: 'unauthenticated' },
    });
    expect(container.querySelector('button')).toBeNull();
  });
});

describe('PriorityLabel', () => {
  // U10
  it('U10 shows an icon and a text with the text color and weight 400', () => {
    const colors: Record<string, string> = {
      urgent: 'red-8',
      high: 'orange-8',
      normal: 'dimmed',
      low: 'dimmed',
    };
    for (const level of ['urgent', 'high', 'normal', 'low'] as const) {
      const { container, unmount } = renderWithProviders(
        <PriorityLabel level={level} label={level} />,
      );
      const svg = container.querySelector('svg')!;
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('width', '16');
      expect(svg.getAttribute('color') ?? svg.getAttribute('stroke')).toContain(colors[level]);
      const text = screen.getByText(level);
      expect(text).toHaveStyle({ fontWeight: '400' });
      unmount();
    }
  });

  // U10
  it('U10 gives each icon color 3:1 or more on the surfaces', () => {
    const icon = {
      light: { urgent: '#c21d1d', high: '#aa4109', dimmed: '#5b6271' },
      dark: { urgent: '#ffa8a8', high: '#ffc078', dimmed: '#9ba2b0' },
    };
    const surfaces = {
      light: ['#f3f4f7', '#ffffff', '#f8f9fb'],
      dark: ['#16181e', '#1e2129', '#272b34'],
    };
    for (const scheme of ['light', 'dark'] as const) {
      for (const color of Object.values(icon[scheme])) {
        for (const surface of surfaces[scheme]) {
          expect(contrastRatio(color, surface)).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });
});

describe('StatusDot, PropertyList, TimerProgress, PageHeader', () => {
  // U11
  it('U11 shows a dot badge with the text', () => {
    renderWithProviders(<StatusDot color="green">Resolved</StatusDot>);
    const badge = screen.getByText('Resolved').closest('.mantine-Badge-root')!;
    expect(badge).toHaveAttribute('data-variant', 'dot');
    expect(badge.getAttribute('style')).toContain('green');
  });

  // U12
  it('U12 shows labels and values as a description list', () => {
    const { container } = renderWithProviders(
      <PropertyList
        items={[
          { label: 'Customer', value: 'Northwind' },
          { label: 'Channel', value: 'Email' },
        ]}
      />,
    );
    expect(container.querySelectorAll('dt')).toHaveLength(2);
    expect(container.querySelector('dt')).toHaveTextContent('Customer');
    expect(container.querySelector('dd')).toHaveTextContent('Northwind');
  });

  it('R7 gives two items with the same label a different key', () => {
    const { container } = renderWithProviders(
      <PropertyList
        items={[
          { label: 'Tag', value: 'one' },
          { label: 'Tag', value: 'two' },
        ]}
      />,
    );
    expect(container.querySelectorAll('dd')).toHaveLength(2);
  });

  // R13
  it('R13 makes a badge InlineSelect in the PageHeader badges slot a lg badge', () => {
    const select = (
      <InlineSelect
        variant="badge"
        label="Status"
        value="open"
        data={[{ value: 'open', label: 'Open', color: 'constellation' }]}
        canEdit
        onChange={() => undefined}
      />
    );
    const { container, unmount } = renderWithProviders(
      <PageHeader title="Printer" badges={select} />,
    );
    expect(container.querySelector('.mantine-Badge-root')).toHaveAttribute('data-size', 'lg');
    unmount();
    const outside = renderWithProviders(select);
    expect(outside.container.querySelector('.mantine-Badge-root')).toHaveAttribute(
      'data-size',
      'sm',
    );
    outside.unmount();
    const explicit = renderWithProviders(
      <InlineSelect
        variant="badge"
        label="Status"
        value="open"
        data={[{ value: 'open', label: 'Open' }]}
        canEdit={false}
        badgeSize="lg"
        onChange={() => undefined}
      />,
    );
    expect(explicit.container.querySelector('.mantine-Badge-root')).toHaveAttribute(
      'data-size',
      'lg',
    );
  });

  // U13
  it('U13 shows a full green bar for a met timer', () => {
    const state = timerState({
      dueAt: '2026-12-10T12:00:00Z',
      totalMs: 3_600_000,
      now: '2026-12-10T11:00:00Z',
      completedAt: '2026-12-10T10:30:00Z',
    });
    renderWithProviders(<TimerProgress label="First response" state={state} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar).toHaveAttribute('aria-valuetext', state.text);
    expect(state.color).toBe('green');
  });

  // U29
  it('U29 gives the title row a minimum height of 36px with and without actions', () => {
    const css = readFileSync('src/components/components.module.css', 'utf8');
    expect(css).toMatch(/\.titleRow\s*\{\s*min-height:\s*36px/);
    for (const actions of [undefined, <button key="a">Go</button>]) {
      const { container, unmount } = renderWithProviders(
        <PageHeader title="T" actions={actions} />,
      );
      expect(container.querySelector('[class*="titleRow"]')).not.toBeNull();
      unmount();
    }
  });

  // U29
  it('U29 gives the PropertyList label column 80px to 120px', () => {
    const css = readFileSync('src/components/components.module.css', 'utf8');
    expect(css).toContain('grid-template-columns: minmax(80px, max-content)');
    expect(css).toMatch(/\.propertyList dt\s*\{[^}]*max-width:\s*120px/);
    expect(css).toMatch(/\.propertyList dd\s*\{[^}]*overflow-wrap:\s*anywhere/);
  });
});

describe('RecordDetailLayout mobileSummary', () => {
  const parts = {
    header: <h1>Head</h1>,
    main: <p>Main text</p>,
    side: <p>Side text</p>,
    sideLabel: 'Details',
    mobileSummary: <div data-testid="summary">Summary</div>,
  };

  // U17
  it('U17 shows the summary above the tab list below md only', () => {
    withBelowMd(() => {
      const view = renderWithProviders(
        <RecordDetailLayout {...parts} sideBelow="tabs" mainLabel="Conversation" />,
      );
      const summary = screen.getByTestId('summary');
      const tabs = screen.getByRole('tablist');
      expect(summary.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      view.unmount();
    });
    renderWithProviders(
      <RecordDetailLayout {...parts} sideBelow="tabs" mainLabel="Conversation" />,
    );
    expect(screen.queryByTestId('summary')).toBeNull();
  });

  // U14
  it('U14 has the surface background and the sticky top of the header height plus md', () => {
    const css = readFileSync('src/components/components.module.css', 'utf8');
    expect(css).toMatch(/\.recordSide\s*\{[^}]*background-color:\s*var\(--constellation-surface\)/);
    expect(css).not.toContain('dark-6');
    expect(css).toContain(
      'top: calc(var(--constellation-header-height, 0px) + var(--mantine-spacing-md))',
    );
  });
});

describe('accessibility of theme v2 components', () => {
  // U15
  it('U15 has no axe violation in the new shell and the new components', async () => {
    const { container } = renderWithProviders(
      <AppLayout appName="Helpdesk" navItems={items} userMenu={<UserMenu />} withSpotlight={false}>
        <PageHeader title="Tickets" />
        <StatusDot color="orange">Pending</StatusDot>
        <PriorityLabel level="high" label="High" />
        <PropertyList items={[{ label: 'Team', value: 'Tier 2' }]} />
        <TimerProgress label="Resolution" state={null} />
      </AppLayout>,
      { auth: { user: { sub: 'u1', name: 'Maya Andersen', email: 'maya@example.com' } } },
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
