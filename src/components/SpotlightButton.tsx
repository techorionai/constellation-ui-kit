import { ActionIcon, Button, Group, Kbd } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { spotlight } from '@mantine/spotlight';
import { IconSearch } from '@tabler/icons-react';
import { ICON_MD, ICON_SM, ICON_STROKE_SM } from '../icons';

/**
 * The header button that opens the Spotlight of the app (guideline sections 5.1 and 5.6). The app
 * must mount its own `Spotlight` of `@mantine/spotlight`. Without it, the button does nothing.
 */
export function SpotlightButton() {
  const isSmallScreen = useMediaQuery('(max-width: 47.99em)') ?? false;
  const open = () => spotlight.open();
  if (isSmallScreen) {
    return (
      <ActionIcon
        variant="default"
        size="lg"
        aria-label="Search"
        aria-keyshortcuts="Control+K"
        onClick={open}
      >
        <IconSearch size={ICON_MD} stroke={ICON_STROKE_SM} aria-hidden="true" />
      </ActionIcon>
    );
  }
  return (
    <Button
      variant="default"
      leftSection={<IconSearch size={ICON_SM} stroke={ICON_STROKE_SM} aria-hidden="true" />}
      rightSection={
        <Group gap={2} wrap="nowrap" aria-hidden="true">
          <Kbd size="xs">Ctrl</Kbd>
          <Kbd size="xs">K</Kbd>
        </Group>
      }
      aria-keyshortcuts="Control+K"
      onClick={open}
    >
      Search
    </Button>
  );
}
