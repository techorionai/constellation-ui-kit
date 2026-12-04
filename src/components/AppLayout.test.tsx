import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Spotlight, spotlight } from '@mantine/spotlight';
import { renderWithProviders } from '../testing';
import { AppLayout, HEADER_HEIGHT, type AppLayoutProps, type NavItem } from './AppLayout';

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
    const links = screen.getAllByRole('link');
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
  it('B-U13a puts the header items in order with a height of 48px', () => {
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
      screen.getByTestId('user-menu'),
    ];
    for (let index = 1; index < marks.length; index += 1) {
      const order = marks[index - 1]!.compareDocumentPosition(marks[index]!);
      expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    marks.forEach((mark) => expect(header).toContainElement(mark));
    // AppShell writes the height in a style element: 48px is 3rem.
    expect(HEADER_HEIGHT).toBe(48);
    const styles = [...document.querySelectorAll('style')].map((item) => item.textContent).join('');
    expect(styles).toContain('--app-shell-header-height:calc(3rem * var(--mantine-scale))');
  });

  it('renders one navigation progress bar', () => {
    renderWithProviders(<AppLayout appName="Helpdesk" navItems={items} />);
    expect(document.querySelectorAll('.mantine-Progress-root')).toHaveLength(1);
  });
});
