import { formatDurationLong } from './duration';

/** A point in time. A string must be an ISO 8601 value. */
export type TimeValue = Date | string | number;

export type TimerStatus = 'on_track' | 'due_soon' | 'breached' | 'paused' | 'completed' | 'stopped';

/** The semantic colors of a timer (guideline section 12.5). */
export type TimerColor = 'gray' | 'orange' | 'red' | 'green';

export interface TimerInput {
  /** The time when the target is due. */
  dueAt: TimeValue;
  /** The total time of the target in milliseconds. It gives the progress and the 25% rule. */
  totalMs?: number;
  /** The current time. */
  now: TimeValue;
  /** The time when the target was met. */
  completedAt?: TimeValue | null;
  /** The time when the timer stopped with no result. It wins over `completedAt`. */
  stoppedAt?: TimeValue | null;
  /** True when the app knows that the target is breached. */
  breached?: boolean;
  /** The time when the timer paused. */
  pausedAt?: TimeValue | null;
}

export interface TimerState {
  status: TimerStatus;
  /** The text for the user, for example "Due in 20 minutes". */
  text: string;
  color: TimerColor;
  /** The elapsed part of `totalMs` from 0 to 100. It is absent with no `totalMs`. */
  progress?: number;
}

const HOUR_MS = 3_600_000;
/** `due_soon` starts when this part of `totalMs`, or less, remains. */
const DUE_SOON_PART = 0.25;

function ms(value: TimeValue): number {
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  if (Number.isNaN(time))
    throw new RangeError(`timerState: "${String(value)}" is not a valid date`);
  return time;
}

/**
 * Calculates the state of a timer (guideline section 12.5). The inputs apply in this order:
 * `stoppedAt`, `completedAt`, `pausedAt`, and then `dueAt`. The first input that applies gives
 * the status. A target is breached if `breached` is true, or if the time of the status is after
 * `dueAt`. A breached target is `red` in all statuses. It throws a `RangeError` when a time value
 * is not a valid date, so that bad data does not show as a state.
 */
export function timerState(input: TimerInput): TimerState {
  const due = ms(input.dueAt);
  const now = ms(input.now);
  let status: TimerStatus;
  let at = now;
  if (input.stoppedAt) {
    status = 'stopped';
    at = ms(input.stoppedAt);
  } else if (input.completedAt) {
    status = 'completed';
    at = ms(input.completedAt);
  } else if (input.pausedAt) {
    status = 'paused';
    at = ms(input.pausedAt);
  } else {
    status = 'on_track';
  }
  const breached = input.breached === true || at > due;

  let progress: number | undefined;
  if (input.totalMs !== undefined && input.totalMs > 0) {
    const elapsed = ((at - (due - input.totalMs)) / input.totalMs) * 100;
    progress = breached ? 100 : Math.min(100, Math.max(0, elapsed));
  }

  const done = (color: TimerColor, text: string): TimerState => {
    const state: TimerState = { status, text, color: breached ? 'red' : color };
    if (progress !== undefined) state.progress = progress;
    return state;
  };

  switch (status) {
    case 'stopped':
      return done('gray', breached ? 'Stopped, breached' : 'Stopped');
    case 'completed':
      return done('green', breached ? 'Met, breached' : 'Met');
    case 'paused':
      return done(
        'gray',
        breached ? 'Paused, breached' : `Paused, ${formatDurationLong(due - at)} left`,
      );
    default:
      break;
  }

  if (breached) {
    status = 'breached';
    return done('red', at > due ? `Breached ${formatDurationLong(at - due)} ago` : 'Breached');
  }
  const remaining = due - now;
  const soon =
    remaining < HOUR_MS ||
    (input.totalMs !== undefined &&
      input.totalMs > 0 &&
      remaining <= input.totalMs * DUE_SOON_PART);
  status = soon ? 'due_soon' : 'on_track';
  return done(soon ? 'orange' : 'gray', `Due in ${formatDurationLong(remaining)}`);
}
