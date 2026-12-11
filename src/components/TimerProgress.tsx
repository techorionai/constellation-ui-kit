import { Progress, Stack, Text } from '@mantine/core';
import type { TimerState } from '../time/timer';
import classes from './components.module.css';

export interface TimerProgressProps {
  /** The name of the timer, for example "First response". */
  label: string;
  /** The result of `timerState`. With `null`, the record has no target. */
  state: TimerState | null;
}

/** The text color of a timer. The shades are the same as `PriorityLabel`: 8 in light, 3 in dark. */
function textColor(state: TimerState | null): string {
  if (!state || state.status === 'paused' || state.status === 'stopped') {
    return 'var(--mantine-color-dimmed)';
  }
  if (state.color === 'gray') return 'var(--mantine-color-text)';
  return `light-dark(var(--mantine-color-${state.color}-8), var(--mantine-color-${state.color}-3))`;
}

/** In dark, the bar has the shade of the text, so the text and the bar have one hue. */
function barColor(state: TimerState): string {
  if (state.color === 'gray') return 'gray';
  return `light-dark(var(--mantine-color-${state.color}-filled), var(--mantine-color-${state.color}-3))`;
}

/**
 * Shows a timer with its label, its text, and a progress bar (guideline section 12.5). The label
 * and the text are on one row. The text has the color of the timer state, and the bar has the same
 * color. With `null`, it shows "No target" and no bar.
 */
export function TimerProgress({ label, state }: TimerProgressProps) {
  // A met timer (completed, not breached) shows a full bar (plan 009).
  const met = state?.status === 'completed' && state.color !== 'red';
  const progress = state && state.progress !== undefined ? (met ? 100 : state.progress) : undefined;
  return (
    <Stack gap={6}>
      <div className={classes.timerRow}>
        <Text size="sm" fw={500}>
          {label}
        </Text>
        <Text size="sm" fw={500} c={textColor(state)}>
          {state ? state.text : 'No target'}
        </Text>
      </div>
      {state && progress !== undefined ? (
        <Progress.Root size={6}>
          <Progress.Section
            value={progress}
            withAria={false}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            color={barColor(state)}
            aria-label={state.text}
            aria-valuetext={state.text}
          />
        </Progress.Root>
      ) : null}
    </Stack>
  );
}
