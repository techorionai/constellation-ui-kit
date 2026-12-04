import { ActionIcon, useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { ICON_MD, ICON_STROKE_SM } from '../icons';

/**
 * Button that changes the color scheme between light and dark.
 * It reads the color scheme in the first render. Use it in a single-page app that renders on the client only.
 * Server-side rendering gives a hydration mismatch.
 */
export function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme('light', { getInitialValueInEffect: false });
  const next = computed === 'dark' ? 'light' : 'dark';
  const Icon = computed === 'dark' ? IconSun : IconMoon;
  return (
    <ActionIcon
      variant="default"
      size="lg"
      aria-label={`Switch to ${next} color scheme`}
      onClick={() => setColorScheme(next)}
    >
      <Icon size={ICON_MD} stroke={ICON_STROKE_SM} aria-hidden="true" />
    </ActionIcon>
  );
}
