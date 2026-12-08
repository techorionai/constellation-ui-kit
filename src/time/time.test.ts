import { formatDurationLong, splitMinutes } from './duration';
import { timerState, type TimerInput } from './timer';
import { formatListRange } from '../list';

const MIN = 60_000;
const HOUR = 60 * MIN;
const NOW = Date.parse('2026-12-08T12:00:00Z');
const base = (over: Partial<TimerInput>): TimerInput => ({
  dueAt: NOW + HOUR,
  now: NOW,
  ...over,
});

describe('timerState', () => {
  // #15-U13
  it('#15-U13 is due soon with 30 minutes left of 8 hours', () => {
    const state = timerState(base({ dueAt: NOW + 30 * MIN, totalMs: 8 * HOUR }));
    expect(state).toMatchObject({ status: 'due_soon', color: 'orange', text: 'Due in 30 minutes' });
  });

  // #15-U14
  it('#15-U14 is on track with 3 hours left of 8 hours', () => {
    const state = timerState(base({ dueAt: NOW + 3 * HOUR, totalMs: 8 * HOUR }));
    expect(state).toMatchObject({ status: 'on_track', color: 'gray', text: 'Due in 3 hours' });
    expect(state.progress).toBeCloseTo(62.5);
  });

  // #15-U15
  it('#15-U15 is due soon at exactly 25% left', () => {
    const state = timerState(base({ dueAt: NOW + 2 * HOUR, totalMs: 8 * HOUR }));
    expect(state).toMatchObject({ status: 'due_soon', color: 'orange' });
  });

  // #15-U16
  it('#15-U16 is breached with a red color and full progress', () => {
    const state = timerState(base({ dueAt: NOW - 2 * HOUR, totalMs: 8 * HOUR }));
    expect(state).toEqual({
      status: 'breached',
      color: 'red',
      text: 'Breached 2 hours ago',
      progress: 100,
    });
  });

  // #15-U17
  it.each([
    ['stopped', { stoppedAt: NOW }, 'stopped', 'gray', 'Stopped'],
    ['stopped breached', { stoppedAt: NOW, breached: true }, 'stopped', 'red', 'Stopped, breached'],
    ['completed', { completedAt: NOW }, 'completed', 'green', 'Met'],
    [
      'completed breached',
      { completedAt: NOW, breached: true },
      'completed',
      'red',
      'Met, breached',
    ],
    ['paused', { pausedAt: NOW, dueAt: NOW + 2 * HOUR }, 'paused', 'gray', 'Paused, 2 hours left'],
    ['paused breached', { pausedAt: NOW, breached: true }, 'paused', 'red', 'Paused, breached'],
    ['stop wins', { stoppedAt: NOW, completedAt: NOW }, 'stopped', 'gray', 'Stopped'],
    ['pause after due', { pausedAt: NOW, dueAt: NOW - HOUR }, 'paused', 'red', 'Paused, breached'],
    [
      'complete after due',
      { completedAt: NOW, dueAt: NOW - HOUR },
      'completed',
      'red',
      'Met, breached',
    ],
  ] as const)('#15-U17 %s', (_name, over, status, color, text) => {
    expect(timerState(base(over))).toMatchObject({ status, color, text });
  });

  // #15-U17
  it('#15-U17 gives no progress with no total, and uses the 1 hour rule', () => {
    const state = timerState(base({ dueAt: NOW + 20 * MIN }));
    expect(state.progress).toBeUndefined();
    expect(state).toMatchObject({ status: 'due_soon', text: 'Due in 20 minutes' });
  });

  // #15-U38
  it('#15-U38 treats exactly 60 minutes as on track and 59 minutes as due soon', () => {
    expect(timerState(base({ dueAt: NOW + 60 * MIN })).status).toBe('on_track');
    expect(timerState(base({ dueAt: NOW + 59 * MIN })).status).toBe('due_soon');
  });

  // #15-R5
  it('#15-R5 throws a RangeError for a value that is not a date', () => {
    expect(() => timerState({ dueAt: 'not a date', now: NOW })).toThrow(RangeError);
    expect(() => timerState({ dueAt: NOW, now: new Date('x') })).toThrow(RangeError);
    expect(() => timerState({ dueAt: NOW, now: NOW, completedAt: 'bad' })).toThrow(RangeError);
  });

  it('accepts ISO strings and Date objects', () => {
    const state = timerState({ dueAt: '2026-12-08T13:00:00Z', now: new Date(NOW) });
    expect(state.text).toBe('Due in 1 hour');
  });
});

describe('durations', () => {
  // #15-U18
  it('#15-U18 formats durations in words', () => {
    expect(formatDurationLong(0)).toBe('less than 1 minute');
    expect(formatDurationLong(59_000)).toBe('less than 1 minute');
    expect(formatDurationLong(20 * MIN)).toBe('20 minutes');
    expect(formatDurationLong(HOUR)).toBe('1 hour');
    expect(formatDurationLong(27 * HOUR)).toBe('1 day 3 hours');
    expect(formatDurationLong(7 * 24 * HOUR)).toBe('7 days');
  });

  // #15-U38
  it('#15-U38 rounds down and keeps 2 units', () => {
    expect(formatDurationLong(HOUR + 30 * MIN + 59_000)).toBe('1 hour 30 minutes');
    expect(formatDurationLong(27 * HOUR + 59 * MIN)).toBe('1 day 3 hours');
  });

  // #15-U19
  it('#15-U19 splits minutes into the largest exact unit', () => {
    expect(splitMinutes(10080)).toEqual({ value: 7, unit: 'days' });
    expect(splitMinutes(1500)).toEqual({ value: 25, unit: 'hours' });
    expect(splitMinutes(90)).toEqual({ value: 90, unit: 'minutes' });
    expect(splitMinutes(60)).toEqual({ value: 1, unit: 'hours' });
  });
});

describe('formatListRange', () => {
  // #15-U22
  it('#15-U22 formats the range', () => {
    expect(formatListRange(1, 25, 140)).toBe('1 to 25 of 140');
    expect(formatListRange(26, 25)).toBe('26 to 50');
    expect(formatListRange(1, 0)).toBe('');
  });
});
