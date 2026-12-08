import { Progress, Stack, Text } from '@mantine/core';
import type { TimerState } from '../time/timer';

export interface TimerProgressProps {
  /** The name of the timer, for example "First response". */
  label: string;
  /** The result of `timerState`. With `null`, the record has no target. */
  state: TimerState | null;
}

/**
 * Shows a timer with its label, its text, and a progress bar (guideline section 12.5). The color
 * is also in the text, not only in the bar. With `null`, it shows "No target" and no bar.
 */
export function TimerProgress({ label, state }: TimerProgressProps) {
  return (
    <Stack gap={4}>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text size="sm" fw={500}>
        {state ? state.text : 'No target'}
      </Text>
      {state && state.progress !== undefined ? (
        <Progress.Root size="sm">
          <Progress.Section
            value={state.progress}
            withAria={false}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(state.progress)}
            color={state.color}
            aria-label={state.text}
            aria-valuetext={state.text}
          />
        </Progress.Root>
      ) : null}
    </Stack>
  );
}
