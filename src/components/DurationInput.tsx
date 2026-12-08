import { useEffect, useId, useRef, useState } from 'react';
import { Fieldset, Group, Loader, NumberInput, Select, Text } from '@mantine/core';
import {
  formatDurationLong,
  MINUTES_PER_UNIT,
  splitMinutes,
  type DurationUnit,
} from '../time/duration';

export interface DurationInputProps {
  /** The name of the field, for example "Response target". */
  label: string;
  /** The duration in minutes. `null` means no target. */
  value: number | null;
  /**
   * Called with `null` (empty) or with a number of minutes from `min` to `max`. A value out of
   * range does not call it.
   */
  onChange: (minutes: number | null) => void;
  /** Called when the focus leaves the number input. The app can save here. */
  onBlur?: () => void;
  /** Called when the range error shows (`false`) or goes away (`true`). */
  onValidityChange?: (valid: boolean) => void;
  /** The smallest value in minutes. */
  min: number;
  /** The largest value in minutes. */
  max: number;
  required?: boolean;
  /** True while the app saves the change. The inputs are read only and show a loader. */
  pending?: boolean;
  /** The error text of the last save. It shows below the field. */
  error?: string;
}

const UNITS: { value: DurationUnit; label: string }[] = [
  { value: 'minutes', label: 'minutes' },
  { value: 'hours', label: 'hours' },
  { value: 'days', label: 'days' },
];

function initial(value: number | null): { amount: number | string; unit: DurationUnit } {
  if (value === null) return { amount: '', unit: 'minutes' };
  const split = splitMinutes(value);
  return { amount: split.value, unit: split.unit };
}

/**
 * A duration in minutes with a number and a unit (guideline section 12.5). The user never sees raw
 * minutes. The unit is internal state. It is picked with `splitMinutes` on mount, and when a new
 * `value` is not the last value that `onChange` sent.
 */
export function DurationInput({
  label,
  value,
  onChange,
  onBlur,
  onValidityChange,
  min,
  max,
  required,
  pending = false,
  error,
}: DurationInputProps) {
  const errorId = useId();
  const [state, setState] = useState(() => initial(value));
  const [rangeError, setRangeError] = useState<string | null>(null);
  const lastSent = useRef<number | null>(value);
  const valid = useRef(true);
  const amountInput = useRef<HTMLInputElement>(null);

  const setValidity = (next: boolean) => {
    if (valid.current === next) return;
    valid.current = next;
    onValidityChange?.(next);
  };

  useEffect(() => {
    if (value === lastSent.current) return;
    lastSent.current = value;
    setState(initial(value));
    setRangeError(null);
    if (!valid.current) {
      valid.current = true;
      onValidityChange?.(true);
    }
    // `onValidityChange` is a callback of the parent. A new function must not reset the input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const apply = (amount: number | string, unit: DurationUnit) => {
    setState({ amount, unit });
    if (amount === '') {
      if (required) {
        setRangeError(rangeText(min, max));
        setValidity(false);
        return;
      }
      setRangeError(null);
      setValidity(true);
      lastSent.current = null;
      onChange(null);
      return;
    }
    const minutes = Number(amount) * MINUTES_PER_UNIT[unit];
    if (!Number.isInteger(minutes) || minutes < min || minutes > max) {
      setRangeError(rangeText(min, max));
      setValidity(false);
      return;
    }
    setRangeError(null);
    setValidity(true);
    lastSent.current = minutes;
    onChange(minutes);
  };

  const shownError = rangeError ?? error;
  const invalid = shownError !== undefined;
  // The error text is below the fieldset, not in the wrapper of the number input. Mantine sets
  // `aria-describedby` from its own error element only, so the link to our text is set here.
  useEffect(() => {
    const element = amountInput.current;
    if (!element) return;
    if (invalid) element.setAttribute('aria-describedby', errorId);
    else element.removeAttribute('aria-describedby');
  }, [invalid, errorId]);
  return (
    <Fieldset legend={label} variant="unstyled" p={0} aria-busy={pending || undefined}>
      <Group gap="xs" align="flex-start" wrap="nowrap">
        <NumberInput
          aria-label={`${label}, amount`}
          value={state.amount}
          onChange={(next) => apply(next, state.unit)}
          onBlur={() => onBlur?.()}
          min={0}
          allowDecimal={false}
          allowNegative={false}
          hideControls
          readOnly={pending}
          aria-busy={pending || undefined}
          error={invalid}
          ref={amountInput}
          rightSection={pending ? <Loader size={16} /> : undefined}
          w={110}
        />
        <Select
          aria-label={`${label}, unit`}
          data={UNITS}
          value={state.unit}
          onChange={(next) => {
            if (next) apply(state.amount, next as DurationUnit);
          }}
          allowDeselect={false}
          readOnly={pending}
          aria-busy={pending || undefined}
          error={invalid}
          w={130}
        />
      </Group>
      {shownError ? (
        <Text id={errorId} size="sm" c="var(--mantine-color-error)" mt={4}>
          {shownError}
        </Text>
      ) : null}
    </Fieldset>
  );
}

function rangeText(min: number, max: number): string {
  return `Enter a value from ${formatDurationLong(min * 60_000)} to ${formatDurationLong(max * 60_000)}.`;
}
