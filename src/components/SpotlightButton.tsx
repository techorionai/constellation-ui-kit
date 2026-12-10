import { ActionIcon, Button, Kbd } from '@mantine/core';
import { useOs } from '@mantine/hooks';
import { spotlight } from '@mantine/spotlight';
import { IconSearch } from '@tabler/icons-react';
import { ICON_MD, ICON_SM, ICON_STROKE } from '../icons';
import { useSmallScreen } from './useSmallScreen';

/**
 * The header button that opens the Spotlight of the app (guideline sections 5.1 and 5.6). The app
 * must mount its own `Spotlight` of `@mantine/spotlight`. Without it, the button does nothing.
 * The shortcut is `mod+K`. The hint is Cmd K on macOS and iOS, and Ctrl K on other systems.
 */
export function SpotlightButton() {
  const isSmallScreen = useSmallScreen();
  const os = useOs();
  const isMac = os === 'macos' || os === 'ios';
  const keyShortcut = isMac ? 'Meta+K' : 'Control+K';
  const open = () => spotlight.open();
  if (isSmallScreen) {
    return (
      <ActionIcon
        variant="default"
        size={36}
        aria-label="Search"
        aria-keyshortcuts={keyShortcut}
        onClick={open}
      >
        <IconSearch size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />
      </ActionIcon>
    );
  }
  return (
    <Button
      variant="default"
      w={240}
      justify="space-between"
      c="dimmed"
      styles={{ label: { flex: 1, textAlign: 'start' } }}
      leftSection={<IconSearch size={ICON_SM} stroke={ICON_STROKE} aria-hidden="true" />}
      rightSection={
        <Kbd size="sm" aria-hidden="true">
          {isMac ? '⌘ K' : 'Ctrl K'}
        </Kbd>
      }
      aria-keyshortcuts={keyShortcut}
      onClick={open}
    >
      Search
    </Button>
  );
}
