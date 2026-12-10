import { createContext, useContext, useId, type ReactNode } from 'react';
import { Badge, Combobox, Loader, Select, Text, useCombobox, VisuallyHidden } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { ICON_STROKE, ICON_XS } from '../icons';
import { FOCUS_CLASS } from '../theme/theme';
import { lowerFirst } from './fieldText';
import classes from './components.module.css';

/** The size of a badge of the `badge` variant. `lg` is 28 px high and is for the page header. */
export type InlineSelectBadgeSize = 'sm' | 'lg';

/** `PageHeader` gives `lg` to the `badge` variants in its `badges` slot (plan 009 decision UD9). */
export const InlineSelectBadgeSizeContext = createContext<InlineSelectBadgeSize>('sm');

export interface InlineSelectOption {
  value: string;
  label: string;
  /** The color of the badge in the `badge` variant, for example `orange`. The default is `gray`. */
  color?: string;
}

export interface InlineSelectProps {
  /** The name of the field, for example "Team". It is the label above the value. */
  label: string;
  value: string | null;
  data: InlineSelectOption[];
  /** Called at once when the user selects a value. The app saves and shows `notifyUndo`. */
  onChange: (value: string | null) => void;
  /** True when the user has the write scope. Get it from `useAuth().hasScope(...)`. */
  canEdit: boolean;
  /** True while the app saves the change. The field is read only and shows a loader. */
  pending?: boolean;
  /** The error text of the last save. The field keeps the old value. */
  error?: string;
  /** Renders the value in the read view and the options, for example with `PersonLabel`. */
  renderValue?: (value: string) => ReactNode;
  /**
   * Renders a part before the value in the edit view of the `field` variant, for example the
   * avatar of a person. The text of the value stays in the input.
   */
  renderLeft?: (value: string) => ReactNode;
  /** The text for a `null` value. The default is "None". */
  emptyText?: string;
  /** Shows the clear button of the `field` variant. It calls `onChange(null)`. */
  clearable?: boolean;
  /** `field` is a labeled select. `badge` is a badge that the user selects to change it. */
  variant?: 'field' | 'badge';
  /**
   * The size of the badge in the `badge` variant. The default is `lg` inside the `badges` slot of
   * `PageHeader` and `sm` elsewhere.
   */
  badgeSize?: InlineSelectBadgeSize;
}

/**
 * A field that saves on change (guideline sections 5.8 and 7.8). With `canEdit` it is a `Select`
 * (`field`) or a badge in a button that opens a list (`badge`). Without `canEdit` it shows the
 * read view: the label above the value, with no colon.
 */
export function InlineSelect({
  label,
  value,
  data,
  onChange,
  canEdit,
  pending = false,
  error,
  renderValue,
  renderLeft,
  emptyText = 'None',
  clearable = false,
  variant = 'field',
  badgeSize,
}: InlineSelectProps) {
  const errorId = useId();
  const contextSize = useContext(InlineSelectBadgeSizeContext);
  const size = badgeSize ?? contextSize;
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
  const selected = data.find((option) => option.value === value);
  const valueText = selected?.label ?? value ?? emptyText;

  if (variant === 'badge') {
    const badge = (
      <Badge
        component="span"
        size={size}
        color={selected?.color ?? 'gray'}
        rightSection={
          canEdit ? (
            pending ? (
              <Loader size={12} color="currentColor" />
            ) : (
              <IconChevronDown size={ICON_XS} stroke={ICON_STROKE} aria-hidden="true" />
            )
          ) : undefined
        }
      >
        {valueText}
      </Badge>
    );
    if (!canEdit) {
      return (
        <span>
          <VisuallyHidden component="span">{`${label}: `}</VisuallyHidden>
          {badge}
        </span>
      );
    }
    return (
      <span className={classes.badgeField}>
        <Combobox
          store={combobox}
          readOnly={pending}
          onOptionSubmit={(next) => {
            combobox.closeDropdown();
            if (next !== value) onChange(next);
          }}
        >
          <Combobox.Target targetType="button">
            <button
              type="button"
              className={`${classes.badgeButton} ${FOCUS_CLASS}`}
              aria-label={`${label}: ${valueText}. Change ${lowerFirst(label)}`}
              aria-busy={pending || undefined}
              aria-describedby={error ? errorId : undefined}
              onClick={() => {
                if (!pending) combobox.toggleDropdown();
              }}
            >
              {badge}
            </button>
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label={label}>
              {data.map((option) => (
                <Combobox.Option
                  key={option.value}
                  value={option.value}
                  active={option.value === value}
                >
                  <Badge component="span" color={option.color ?? 'gray'}>
                    {option.label}
                  </Badge>
                </Combobox.Option>
              ))}
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
        {error ? (
          <Text
            id={errorId}
            size="xs"
            c="var(--mantine-color-error)"
            className={classes.badgeError}
          >
            {error}
          </Text>
        ) : null}
      </span>
    );
  }

  if (!canEdit) {
    return (
      <div>
        <Text size="sm" c="dimmed">
          {label}
        </Text>
        <div className={classes.readValue}>
          {value !== null && renderValue ? (
            renderValue(value)
          ) : (
            <Text component="span" c={value === null ? 'dimmed' : undefined}>
              {valueText}
            </Text>
          )}
        </div>
      </div>
    );
  }

  return (
    <Select
      label={label}
      data={data.map((option) => ({ value: option.value, label: option.label }))}
      value={value}
      placeholder={emptyText}
      allowDeselect={false}
      clearable={clearable}
      clearButtonProps={{ 'aria-label': `Clear ${lowerFirst(label)}` }}
      readOnly={pending}
      aria-busy={pending || undefined}
      error={error}
      leftSection={value !== null && renderLeft ? renderLeft(value) : undefined}
      rightSection={pending ? <Loader size={16} /> : undefined}
      renderOption={renderValue ? ({ option }) => <>{renderValue(option.value)}</> : undefined}
      onChange={(next) => {
        if (next === value) return;
        if (next === null && !clearable) return;
        onChange(next);
      }}
    />
  );
}
