import type { ReactNode } from 'react';
import { Avatar, Box, Group, Menu, Text, UnstyledButton } from '@mantine/core';
import { IconLogout, IconSelector, IconShieldLock } from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE, ICON_XS } from '../icons';
import { FOCUS_CLASS } from '../theme/theme';
import classes from '../components/components.module.css';
import { useAuth, useAuthContext } from './AuthProvider';

function initials(name: string | undefined, email: string | undefined, sub: string): string {
  const source = (name ?? email ?? sub).trim();
  const words = source.split(/[\s@._-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0]![0]! + words[1]![0]! : source.slice(0, 2);
  return letters.toUpperCase();
}

export interface UserMenuProps {
  /** App items. They show before the divider, after "Account security". */
  menuItems?: ReactNode;
}

/**
 * The user button of the navbar footer and its menu: the user, a link to the account page, and
 * "Log out" (plan 009). Give it to the `userMenu` prop of `AppLayout`. It renders nothing when no
 * user is logged in.
 */
export function UserMenu({ menuItems }: UserMenuProps = {}) {
  const { issuer } = useAuthContext();
  const { status, user, logout } = useAuth();
  if (status !== 'authenticated' || !user) return null;
  const letters = initials(user.name, user.email, user.sub);
  const first = user.name ?? user.email ?? user.sub;
  const second = user.name && user.email ? user.email : undefined;
  return (
    <Menu position="top-start" width="target">
      <Menu.Target>
        {/* The accessible name starts with the visible text (WCAG 2.5.3, Label in Name). */}
        <UnstyledButton className={`${classes.userButton} ${FOCUS_CLASS}`}>
          <Group gap={10} wrap="nowrap">
            <Avatar size={32} radius="xl" color="gray" variant="light" aria-hidden="true">
              {letters}
            </Avatar>
            <Box className={classes.userText}>
              <Text size="sm" fw={500} truncate="end">
                {first}
              </Text>
              {second ? (
                <Text size="xs" c="dimmed" truncate="end">
                  {second}
                </Text>
              ) : null}
            </Box>
            <IconSelector
              size={ICON_XS}
              stroke={ICON_STROKE}
              color="var(--mantine-color-dimmed)"
              aria-hidden="true"
            />
            <span className="constellation-sr-only"> User menu</span>
          </Group>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Signed in as {user.email ?? user.name ?? user.sub}</Menu.Label>
        <Menu.Item
          component="a"
          href={`${issuer}/account/security`}
          target="_blank"
          rel="noopener noreferrer"
          leftSection={<IconShieldLock size={ICON_SM} stroke={ICON_STROKE} aria-hidden="true" />}
        >
          Account security
        </Menu.Item>
        {menuItems}
        <Menu.Divider color="var(--constellation-border)" />
        <Menu.Item
          onClick={() => void logout()}
          leftSection={<IconLogout size={ICON_SM} stroke={ICON_STROKE} aria-hidden="true" />}
        >
          Log out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
