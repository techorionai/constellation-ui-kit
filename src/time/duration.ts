const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** The units of a duration input. */
export type DurationUnit = 'minutes' | 'hours' | 'days';

/** The number of minutes in one unit. */
export const MINUTES_PER_UNIT: Record<DurationUnit, number> = {
  minutes: 1,
  hours: 60,
  days: 1440,
};

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/**
 * Formats a duration in words with a maximum of 2 units (guideline section 12.5). Each unit rounds
 * down, and the units after the second are dropped. Examples: "less than 1 minute", "20 minutes",
 * "1 hour", "1 day 3 hours", "7 days".
 */
export function formatDurationLong(ms: number): string {
  const total = Math.abs(ms);
  if (!(total >= MINUTE_MS)) return 'less than 1 minute';
  const days = Math.floor(total / DAY_MS);
  const hours = Math.floor((total % DAY_MS) / HOUR_MS);
  const minutes = Math.floor((total % HOUR_MS) / MINUTE_MS);
  const parts: string[] = [];
  if (days > 0) {
    parts.push(plural(days, 'day'));
    if (hours > 0) parts.push(plural(hours, 'hour'));
  } else if (hours > 0) {
    parts.push(plural(hours, 'hour'));
    if (minutes > 0) parts.push(plural(minutes, 'minute'));
  } else {
    parts.push(plural(minutes, 'minute'));
  }
  return parts.join(' ');
}

/**
 * Splits a number of minutes into the largest unit that divides it with no remainder. For example
 * 10080 gives 7 days, 1500 gives 25 hours, and 90 gives 90 minutes.
 */
export function splitMinutes(minutes: number): { value: number; unit: DurationUnit } {
  if (minutes > 0 && minutes % MINUTES_PER_UNIT.days === 0) {
    return { value: minutes / MINUTES_PER_UNIT.days, unit: 'days' };
  }
  if (minutes > 0 && minutes % MINUTES_PER_UNIT.hours === 0) {
    return { value: minutes / MINUTES_PER_UNIT.hours, unit: 'hours' };
  }
  return { value: minutes, unit: 'minutes' };
}
