import type { CSSProperties, ReactNode } from 'react';
import { AppShell, Badge, Burger, Group, NavLink } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { NavigationProgress } from '@mantine/nprogress';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { ConstellationMark } from './ConstellationMark';
import { SpotlightButton } from './SpotlightButton';
import { useSmallScreen } from './useSmallScreen';
import { FOCUS_CLASS } from '../theme/theme';
import classes from './components.module.css';

export interface NavItem {
  label: string;
  path: string;
  /** A Tabler icon with `ICON_MD` and `ICON_STROKE` (guideline section 11.2). */
  icon?: ReactNode;
  /**
   * The section label. The navbar groups the items by `section` in the order of `navItems`, with
   * an overline label before each group. An item with no `section` and no group before it has no
   * label.
   */
  section?: string;
  /** A count at the right of the link, for example the number of tickets in a view. */
  count?: number;
  /** The color of the count. The default is `gray`. Use `red` for a view of breached work. */
  countColor?: 'gray' | 'red';
  /**
   * A visually hidden text after the count, for example "tickets". The accessible name of the
   * link is then "My tickets 12 tickets", so it starts with the visible text (WCAG 2.5.3).
   */
  countLabel?: string;
}

/** The second argument of `renderLink`. */
export interface NavLinkExtras {
  /** The count node, or `undefined` if the item has no count. Give it to `rightSection` of the link. */
  rightSection: ReactNode | undefined;
}

/** The `id` of the `main` element. The skip link of `AppLayout` points to it. */
export const MAIN_CONTENT_ID = 'main-content';

/**
 * The height of the header in pixels (guideline section 5.1). `AppLayout` also sets it as the CSS
 * variable `--constellation-header-height`, which a sticky side panel uses.
 */
export const APP_HEADER_HEIGHT = 52;

/** The width of the navbar in pixels. */
export const APP_NAVBAR_WIDTH = 220;

export interface AppLayoutProps {
  /** Name of the application. It shows in the header. */
  appName: string;
  navItems: NavItem[];
  /** Renders one navigation link. The default is a plain anchor. Use it to plug in a router. */
  renderLink?: (item: NavItem, extras: NavLinkExtras) => ReactNode;
  /**
   * The app icon in place of the `ConstellationMark` tile, before the app name. A Tabler icon with
   * `ICON_MD` and `ICON_STROKE`. The kit shows no filled `ThemeIcon` around it.
   */
  appIcon?: ReactNode;
  /** The product mark and name in place of the default (the tile and the app name). */
  productMark?: ReactNode;
  /** Show the `SpotlightButton`. The app must mount its own `Spotlight`. The default is `false`. */
  withSpotlight?: boolean;
  /** Slot for other header items. It is before `ColorSchemeToggle`. */
  headerRight?: ReactNode;
  /** Slot in the navbar footer for `UserMenu`. */
  userMenu?: ReactNode;
  children?: ReactNode;
}

function defaultRenderLink(item: NavItem, { rightSection }: NavLinkExtras): ReactNode {
  return (
    <NavLink
      component="a"
      href={item.path}
      label={item.label}
      leftSection={item.icon}
      rightSection={rightSection}
    />
  );
}

/** The count node of an item. A count of 0 is gray, because no breach shows. */
function countNode(item: NavItem): ReactNode {
  if (item.count === undefined) return undefined;
  const color = item.countColor === 'red' && item.count > 0 ? 'red' : 'gray';
  return (
    <Badge
      size="sm"
      variant="light"
      color={color}
      className="constellation-nav-count"
      data-count-color={color}
    >
      {item.count}
      {item.countLabel ? (
        <>
          {' '}
          <span className="constellation-sr-only">{item.countLabel}</span>
        </>
      ) : null}
    </Badge>
  );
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
  productMark,
  withSpotlight = false,
  headerRight,
  userMenu,
  children,
}: AppLayoutProps) {
  const [opened, { toggle }] = useDisclosure(false);
  // The navbar of a small screen is off screen when closed. Keep it out of the tab order.
  const isSmallScreen = useSmallScreen();
  const mark = productMark ?? (
    <span className={classes.mark}>
      {appIcon ?? <ConstellationMark size={28} />}
      <span className={classes.wordmark}>{appName}</span>
    </span>
  );
  return (
    <AppShell
      header={{ height: APP_HEADER_HEIGHT }}
      style={{ '--constellation-header-height': `${APP_HEADER_HEIGHT}px` } as CSSProperties}
      navbar={{ width: APP_NAVBAR_WIDTH, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding={{ base: 'md', sm: 'xl' }}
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
        <Group h="100%" px={16} justify="space-between" wrap="nowrap">
          <Group wrap="nowrap" gap="sm">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle navigation"
              aria-expanded={opened}
            />
            {mark}
          </Group>
          <Group wrap="nowrap" gap="xs">
            {withSpotlight ? <SpotlightButton /> : null}
            {headerRight}
            <ColorSchemeToggle />
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar
        p={0}
        aria-label="Main navigation"
        component="nav"
        inert={isSmallScreen && !opened}
        className={classes.navbar}
      >
        <div className={classes.navScroll}>
          {navItems.map((item, index) => {
            const previous = navItems[index - 1];
            const startsGroup = item.section !== undefined && item.section !== previous?.section;
            return (
              <div key={item.path}>
                {startsGroup ? (
                  <div className={`constellation-overline ${classes.navSection}`}>
                    {item.section}
                  </div>
                ) : null}
                <div className={classes.navItem}>
                  {renderLink(item, { rightSection: countNode(item) })}
                </div>
              </div>
            );
          })}
        </div>
        {userMenu ? <div className={classes.navFooter}>{userMenu}</div> : null}
      </AppShell.Navbar>
      <AppShell.Main id={MAIN_CONTENT_ID} tabIndex={-1} className={classes.main}>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}
