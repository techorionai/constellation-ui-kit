import type { CSSProperties, ReactNode } from 'react';
import { AppShell, Burger, Group, NavLink, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { NavigationProgress } from '@mantine/nprogress';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { SpotlightButton } from './SpotlightButton';
import { useSmallScreen } from './useSmallScreen';
import { FOCUS_CLASS } from '../theme/theme';
import classes from './components.module.css';

export interface NavItem {
  label: string;
  path: string;
  /** A Tabler icon with `ICON_SM` and `ICON_STROKE_SM` (guideline section 11.2). */
  icon?: ReactNode;
}

/** The `id` of the `main` element. The skip link of `AppLayout` points to it. */
export const MAIN_CONTENT_ID = 'main-content';

/**
 * The height of the header in pixels (guideline section 5.1). `AppLayout` also sets it as the CSS
 * variable `--constellation-header-height`, which a sticky side panel uses.
 */
export const APP_HEADER_HEIGHT = 48;

export interface AppLayoutProps {
  /** Name of the application. It shows in the header. */
  appName: string;
  navItems: NavItem[];
  /** Renders one navigation link. The default is a plain anchor. Use it to plug in a router. */
  renderLink?: (item: NavItem) => ReactNode;
  /** The app icon before the app name. A Tabler icon with `ICON_MD` and `ICON_STROKE_SM`. */
  appIcon?: ReactNode;
  /** Show the `SpotlightButton`. The app must mount its own `Spotlight`. The default is `false`. */
  withSpotlight?: boolean;
  /** Slot for other header items. It is before `ColorSchemeToggle`. */
  headerRight?: ReactNode;
  /** Slot at the end of the header for `UserMenu`. */
  userMenu?: ReactNode;
  children?: ReactNode;
}

function defaultRenderLink(item: NavItem): ReactNode {
  return <NavLink component="a" href={item.path} label={item.label} leftSection={item.icon} />;
}

/**
 * Application shell with a header, a navigation bar, and the main area. It renders the one
 * `NavigationProgress` of the app. The app starts and completes it with `nprogress`.
 */
export function AppLayout({
  appName,
  navItems,
  renderLink = defaultRenderLink,
  appIcon,
  withSpotlight = false,
  headerRight,
  userMenu,
  children,
}: AppLayoutProps) {
  const [opened, { toggle }] = useDisclosure(false);
  // The navbar of a small screen is off screen when closed. Keep it out of the tab order.
  const isSmallScreen = useSmallScreen();
  return (
    <AppShell
      header={{ height: APP_HEADER_HEIGHT }}
      style={{ '--constellation-header-height': `${APP_HEADER_HEIGHT}px` } as CSSProperties}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className={`constellation-skip-link ${FOCUS_CLASS}`}
        onClick={(event) => {
          // Move the focus and keep the URL. A fragment link adds a history entry for a router.
          // A modifier key or a missing `main` keeps the default link behavior.
          const main = document.getElementById(MAIN_CONTENT_ID);
          if (!main || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          main.focus();
        }}
      >
        Skip to main content
      </a>
      <AppShell.Header>
        {/* In the header landmark, not in a portal. The bar has a fixed position at the top. */}
        <NavigationProgress aria-label="Page load progress" withinPortal={false} />
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group wrap="nowrap" gap="sm">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle navigation"
              aria-expanded={opened}
            />
            {appIcon}
            <Text fw={700} size="lg">
              {appName}
            </Text>
          </Group>
          <Group wrap="nowrap" gap="sm">
            {withSpotlight ? <SpotlightButton /> : null}
            {headerRight}
            <ColorSchemeToggle />
            {userMenu}
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar
        p="md"
        aria-label="Main navigation"
        component="nav"
        inert={isSmallScreen && !opened}
      >
        {navItems.map((item) => (
          <div key={item.path} className={classes.navItem}>
            {renderLink(item)}
          </div>
        ))}
      </AppShell.Navbar>
      <AppShell.Main id={MAIN_CONTENT_ID} tabIndex={-1}>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}
