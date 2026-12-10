import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Spotlight, spotlight } from '@mantine/spotlight';
import { renderWithProviders } from '../testing';
import * as kit from '../index';
import {
  AppLayout,
  APP_HEADER_HEIGHT,
  MAIN_CONTENT_ID,
  type AppLayoutProps,
  type NavItem,
} from './AppLayout';

const items: NavItem[] = [
  { label: 'Tickets', path: '/tickets' },
  { label: 'Users', path: '/users' },
  { label: 'Settings', path: '/settings' },
];

describe('AppLayout', () => {
  // U4
  it('U4 renders the links through renderLink and the headerRight slot', () => {
    renderWithProviders(
      <AppLayout
        appName="Helpdesk"
        navItems={items}
        renderLink={(item) => (
          <a href={item.path} data-custom="yes">
            {item.label}
          </a>
        )}
        headerRight={<span>User menu</span>}
      >
        <p>Content</p>
      </AppLayout>,
    );
    // The first link is the skip link (#13-U4).
    const links = screen.getAllByRole('link').slice(1);
    expect(links).toHaveLength(3);
    links.forEach((link) => expect(link).toHaveAttribute('data-custom', 'yes'));
    expect(screen.getByText('User menu')).toBeInTheDocument();
    expect(screen.getByText('Helpdesk')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  // U5
  it('U5 opens the navbar with the burger button', async () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...original(query),
      matches: query.includes('max-width'),
    })) as typeof window.matchMedia;
    try {
      const user = userEvent.setup();
      renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} />);
      const burger = screen.getByLabelText('Toggle navigation');
      const navbar = screen.getByRole('navigation', { hidden: true });
      expect(burger).toHaveAttribute('aria-expanded', 'false');
      expect(navbar).toHaveAttribute('inert');
      await user.click(burger);
      expect(burger).toHaveAttribute('aria-expanded', 'true');
      expect(navbar).not.toHaveAttribute('inert');
    } finally {
      window.matchMedia = original;
    }
  });
});

describe('AppLayout header', () => {
  function SpotlightApp(props: Partial<AppLayoutProps>) {
    return (
      <>
        <Spotlight
          actions={[{ id: 'tickets', label: 'Open tickets', onClick: () => {} }]}
          nothingFound="Nothing found"
        />
        <AppLayout appName="Helpdesk" navItems={items} withSpotlight {...props} />
      </>
    );
  }

  // B-U12
  it('B-U12 opens the Spotlight with the Spotlight button', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SpotlightApp />);
    const button = screen.getByRole('button', { name: /Search/ });
    expect(button).toHaveTextContent('Ctrl');
    expect(button).toHaveTextContent('K');
    await user.click(button);
    expect(await screen.findByText('Open tickets')).toBeInTheDocument();
    act(() => spotlight.close());
  });

  it('shows an icon button with the name Search below the sm breakpoint', () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...original(query),
      matches: query.includes('max-width'),
    })) as typeof window.matchMedia;
    try {
      renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} withSpotlight />);
      const button = screen.getByRole('button', { name: 'Search' });
      expect(button).not.toHaveTextContent('Ctrl');
    } finally {
      window.matchMedia = original;
    }
  });

  // Review finding R7 of PR #8.
  it('shows Cmd K and the Meta+K shortcut on macOS', async () => {
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    );
    try {
      renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} withSpotlight />);
      const button = screen.getByRole('button', { name: /Search/ });
      // `useOs` reads the system in an effect.
      await vi.waitFor(() => expect(button).toHaveTextContent('⌘ K'));
      expect(button).not.toHaveTextContent('Ctrl');
      expect(button).toHaveAttribute('aria-keyshortcuts', 'Meta+K');
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('shows Ctrl K and the Control+K shortcut on other systems', () => {
    renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} withSpotlight />);
    const button = screen.getByRole('button', { name: /Search/ });
    expect(button).toHaveTextContent('Ctrl K');
    expect(button).toHaveAttribute('aria-keyshortcuts', 'Control+K');
  });

  // B-U13
  it('B-U13 has no Spotlight button without withSpotlight', () => {
    renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} />);
    expect(screen.queryByRole('button', { name: /Search/ })).not.toBeInTheDocument();
  });

  // B-U13a
  it('B-U13a puts the header items in order with a height of 52px', () => {
    renderWithProviders(
      <AppLayout
        appName="Helpdesk"
        navItems={items}
        withSpotlight
        appIcon={<span data-testid="app-icon" />}
        headerRight={<span data-testid="header-right" />}
        userMenu={<span data-testid="user-menu" />}
      />,
    );
    const header = screen.getByRole('banner');
    const marks = [
      screen.getByTestId('app-icon'),
      screen.getByText('Helpdesk'),
      screen.getByRole('button', { name: /Search/ }),
      screen.getByTestId('header-right'),
      screen.getByRole('button', { name: /color scheme/ }),
    ];
    for (let index = 1; index < marks.length; index += 1) {
      const order = marks[index - 1]!.compareDocumentPosition(marks[index]!);
      expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    marks.forEach((mark) => expect(header).toContainElement(mark));
    // U7, U9: the user menu slot is in the navbar footer, not in the header.
    expect(header).not.toContainElement(screen.getByTestId('user-menu'));
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toContainElement(
      screen.getByTestId('user-menu'),
    );
    // AppShell writes the height in a style element: 52px is 3.25rem.
    expect(APP_HEADER_HEIGHT).toBe(52);
    const styles = [...document.querySelectorAll('style')].map((item) => item.textContent).join('');
    expect(styles).toContain('--app-shell-header-height:calc(3.25rem * var(--mantine-scale))');
  });

  it('renders one navigation progress bar', () => {
    renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} />);
    expect(document.querySelectorAll('.mantine-Progress-root')).toHaveLength(1);
  });

  // #13-U4
  it('#13-U4 renders the skip link as the first focusable element', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppLayout appName="Helpdesk" navItems={items}>
        <p>Content</p>
      </AppLayout>,
    );
    const link = screen.getByRole('link', { name: 'Skip to main content' });
    expect(link).toHaveAttribute('href', '#main-content');
    await user.tab();
    expect(link).toHaveFocus();
    const main = screen.getByRole('main');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(main).toHaveAttribute('id', 'main-content');
    expect(main).toHaveAttribute('tabindex', '-1');
  });

  // #13-U5
  it('#13-U5 moves the focus to main and keeps the URL', async () => {
    const user = userEvent.setup();
    const before = window.location.href;
    renderWithProviders(
      <AppLayout appName="Helpdesk" navItems={items}>
        <p>Content</p>
      </AppLayout>,
    );
    await user.tab();
    const link = screen.getByRole('link', { name: 'Skip to main content' });
    expect(link).toHaveFocus();
    expect(link).toHaveClass('constellation-focus');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.href).toBe(before);
    expect(window.location.hash).toBe('');
  });

  // R5
  it('R5 keeps the default link behavior for a modifier key', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppLayout appName="Helpdesk" navItems={items}>
        <p>Content</p>
      </AppLayout>,
    );
    const link = screen.getByRole('link', { name: 'Skip to main content' });
    const main = screen.getByRole('main');
    await user.keyboard('{Control>}');
    await user.click(link);
    await user.keyboard('{/Control}');
    expect(main).not.toHaveFocus();
    await user.click(link);
    expect(main).toHaveFocus();
  });

  // #13-U7
  it('#13-U7 exports MAIN_CONTENT_ID from the package entry', () => {
    expect(kit.MAIN_CONTENT_ID).toBe('main-content');
    expect(MAIN_CONTENT_ID).toBe('main-content');
  });
});
