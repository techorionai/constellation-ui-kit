import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { Badge, Combobox, Loader, Select, Text, useCombobox, VisuallyHidden } from '@mantine/core';
import { IconCheck, IconChevronDown, IconUser } from '@tabler/icons-react';
import { ICON_STROKE, ICON_XS } from '../icons';
import { FOCUS_CLASS } from '../theme/theme';
import { lowerFirst } from './fieldText';
import { PriorityLabel, type PriorityLevel } from './PriorityLabel';
import { StatusDot } from './StatusDot';
import classes from './components.module.css';

/** `field` is a labeled select. `badge` is a tag. `property` is a value in a `PropertyList` row. */
export type InlineSelectVariant = 'field' | 'badge' | 'property';

/** The read view of the `badge` variant: a `light` badge, a `StatusDot`, or a priority tag. */
export type InlineSelectDisplay = 'badge' | 'dot' | 'priority';

/** The maximum height of the option list. It is the fallback `maxDropdownHeight` of `Select`. */
const MAX_LIST_HEIGHT = 220;
/** The value of the empty option of a `clearable` `property` field. */
const EMPTY_OPTION = '__inline-select-empty__';

/** The size of a badge of the `badge` variant. `lg` is 28 px high and is for the page header. */
export type InlineSelectBadgeSize = 'sm' | 'lg';

/** `PageHeader` gives `lg` to the `badge` variants in its `badges` slot (plan 009 decision UD9). */
export const InlineSelectBadgeSizeContext = createContext<InlineSelectBadgeSize>('sm');

export interface InlineSelectOption {
  value: string;
  label: string;
  /** The color of the badge in the `badge` variant, for example `orange`. The default is `gray`. */
  color?: string;
  /**
   * The level of the option for `display="priority"`. An option with no level shows its text with
   * no icon.
   */
  priorityLevel?: PriorityLevel;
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
  /**
   * Renders the value in the read view and the options of the `field` variant, for example with
   * `PersonLabel`. The `badge` and `property` variants do not use it. Use `renderLeft` in `property`.
   */
  renderValue?: (value: string) => ReactNode;
  /**
   * Renders a part before the value in the edit view of the `field` variant, for example the
   * avatar of a person. The text of the value stays in the input.
   */
  renderLeft?: (value: string) => ReactNode;
  /** The text for a `null` value. The default is "None". */
  emptyText?: string;
  /**
   * `field`: shows the clear button. `property`: adds the empty option as the first option.
   * Both call `onChange(null)`. `badge`: no effect.
   */
  clearable?: boolean;
  /**
   * `field` is a labeled select. `badge` is a tag that the user selects to change it. `property`
   * is a value with no label of its own for a `PropertyList` row. The default is `field`.
   */
  variant?: InlineSelectVariant;
  /**
   * The read view of the `badge` variant. `badge` is a `light` badge (the default), `dot` is a
   * `StatusDot`, and `priority` is a tag with a `PriorityLabel`.
   */
  display?: InlineSelectDisplay;
  /**
   * Adds a search field. `field`: the search of the Mantine `Select`. `property`: a search field
   * at the top of the dropdown. `badge`: no effect.
   */
  searchable?: boolean;
  /** The placeholder of the search field of the `property` variant. The default is "Search <label>". */
  searchPlaceholder?: string;
  /**
   * The size of the badge in the `badge` variant. The default is `lg` inside the `badges` slot of
   * `PageHeader` and `sm` elsewhere.
   */
  badgeSize?: InlineSelectBadgeSize;
}

/**
 * A field that saves on change (guideline sections 5.8 and 7.8). With `canEdit` it is a `Select`
 * (`field`), a tag in a button that opens a list (`badge`), or a value with a chevron in a
 * `PropertyList` row (`property`). Without `canEdit` it shows the read view. The `field` variant
 * has the label above the value, with no colon.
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
  display = 'badge',
  searchable = false,
  searchPlaceholder,
  badgeSize,
}: InlineSelectProps) {
  const errorId = useId();
  const contextSize = useContext(InlineSelectBadgeSizeContext);
  const size = badgeSize ?? contextSize;
  const listId = useId();
  const [search, setSearch] = useState('');
  const combobox = useCombobox({
    onDropdownClose: () => {
      combobox.resetSelectedOption();
      setSearch('');
      if (variant === 'property' && searchable) combobox.focusTarget();
    },
    onDropdownOpen: () => {
      if (variant === 'property' && searchable) combobox.focusSearchInput();
    },
  });
  const selected = data.find((option) => option.value === value);
  const valueText = selected?.label ?? value ?? emptyText;

  if (variant === 'property') {
    const left =
      renderLeft && value !== null ? renderLeft(value) : renderLeft ? <EmptyAvatar /> : null;
    if (!canEdit) {
      return (
        <span className={classes.propRead}>
          {left}
          <span className={classes.propText} data-empty={value === null || undefined}>
            {valueText}
          </span>
        </span>
      );
    }
    const needle = search.toLowerCase();
    const shown = data.filter((option) => option.label.toLowerCase().includes(needle));
    const showEmptyOption = clearable && search === '';
    const searchName = `Search ${lowerFirst(label)}`;
    // The avatar is outside the button. Its initials are visible text, so inside the button they
    // would break the rule "label in name" (WCAG 2.5.3).
    return (
      <div>
        <span className={classes.propRow}>
          {left}
          <Combobox
            store={combobox}
            readOnly={pending}
            width={260}
            position="bottom-start"
            offset={6}
            classNames={{ dropdown: classes.dropdown }}
            onOptionSubmit={(next) => {
              combobox.closeDropdown();
              if (next === EMPTY_OPTION) {
                if (value !== null) onChange(null);
              } else if (next !== value) {
                onChange(next);
              }
            }}
          >
            {/* The select-only combobox of the WAI-ARIA APG: the button has the role combobox. */}
            <Combobox.Target targetType="button" withAriaAttributes={false}>
              <button
                type="button"
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={combobox.dropdownOpened}
                aria-controls={combobox.dropdownOpened ? listId : undefined}
                className={`${classes.prop} ${FOCUS_CLASS}`}
                aria-label={`${label}: ${valueText}. Change ${lowerFirst(label)}`}
                aria-busy={pending || undefined}
                aria-describedby={error ? errorId : undefined}
                onClick={() => {
                  if (!pending) combobox.toggleDropdown();
                }}
              >
                <span className={classes.propText} data-empty={value === null || undefined}>
                  {valueText}
                </span>
                <span className={classes.chev}>{pending ? <LoaderBox /> : chevron}</span>
              </button>
            </Combobox.Target>
            <Combobox.Dropdown>
              {searchable ? (
                <Combobox.Search
                  value={search}
                  variant="unstyled"
                  classNames={{ input: classes.search }}
                  onChange={(event) => {
                    setSearch(event.currentTarget.value);
                    // The list changes, so the active option must start again from the first one.
                    combobox.updateSelectedOptionIndex();
                  }}
                  placeholder={searchPlaceholder ?? searchName}
                  aria-label={searchName}
                />
              ) : null}
              <Combobox.Options
                id={listId}
                aria-label={label}
                mah={MAX_LIST_HEIGHT}
                className={classes.options}
              >
                {showEmptyOption ? (
                  <Combobox.Option value={EMPTY_OPTION} active={value === null}>
                    <span className={classes.option}>
                      <span className={classes.optionMain}>
                        {renderLeft ? <EmptyAvatar /> : null}
                        <Text component="span" size="sm" c="dimmed">
                          {emptyText}
                        </Text>
                      </span>
                      {value === null ? <Check /> : null}
                    </span>
                  </Combobox.Option>
                ) : null}
                {shown.map((option) => (
                  <Combobox.Option
                    key={option.value}
                    value={option.value}
                    active={option.value === value}
                  >
                    <span className={classes.option}>
                      <span className={classes.optionMain}>
                        {renderLeft ? renderLeft(option.value) : null}
                        <Text component="span" size="sm">
                          {option.label}
                        </Text>
                      </span>
                      {option.value === value ? <Check /> : null}
                    </span>
                  </Combobox.Option>
                ))}
              </Combobox.Options>
              {shown.length === 0 && !showEmptyOption ? (
                <Combobox.Empty role="status">No results</Combobox.Empty>
              ) : null}
            </Combobox.Dropdown>
          </Combobox>
        </span>
        {error ? (
          <Text id={errorId} size="xs" c="var(--mantine-color-error)" className={classes.propError}>
            {error}
          </Text>
        ) : null}
      </div>
    );
  }

  if (variant === 'badge' && display !== 'badge') {
    const tagDisplay = display;
    const tag = (option: InlineSelectOption | undefined, right?: ReactNode) => (
      <Tag
        option={option}
        empty={value === null}
        emptyText={emptyText}
        display={tagDisplay}
        size={size}
        right={right}
        text={option?.label ?? value ?? emptyText}
      />
    );
    if (!canEdit) {
      return (
        <span className={classes.tagRead}>
          <VisuallyHidden component="span">{`${label}: `}</VisuallyHidden>
          {tag(selected)}
        </span>
      );
    }
    return (
      <span className={classes.tagField} data-error={error ? true : undefined}>
        <Combobox
          store={combobox}
          readOnly={pending}
          width={220}
          position="bottom-start"
          offset={6}
          classNames={{ dropdown: classes.dropdown }}
          onOptionSubmit={(next) => {
            combobox.closeDropdown();
            if (next !== value) onChange(next);
          }}
        >
          <Combobox.Target targetType="button">
            <button
              type="button"
              className={`${classes.tagButton} ${FOCUS_CLASS}`}
              aria-label={`${label}: ${valueText}. Change ${lowerFirst(label)}`}
              aria-busy={pending || undefined}
              aria-describedby={error ? errorId : undefined}
              onClick={() => {
                if (!pending) combobox.toggleDropdown();
              }}
            >
              {tag(selected, pending ? <LoaderBox /> : chevron)}
            </button>
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label={label} mah={MAX_LIST_HEIGHT} className={classes.options}>
              {data.map((option) => (
                <Combobox.Option
                  key={option.value}
                  value={option.value}
                  active={option.value === value}
                >
                  <span className={classes.option}>
                    {tagDisplay === 'dot' ? (
                      <span className={classes.dotOption}>
                        <span className={classes.dotBox} aria-hidden="true">
                          <span
                            className={classes.dot}
                            style={{
                              background: dotColor(option.color),
                            }}
                          />
                        </span>
                        <Text component="span" size="sm">
                          {option.label}
                        </Text>
                      </span>
                    ) : option.priorityLevel ? (
                      <PriorityLabel level={option.priorityLevel} label={option.label} />
                    ) : (
                      <Text component="span" size="sm">
                        {option.label}
                      </Text>
                    )}
                    {option.value === value ? <Check /> : null}
                  </span>
                </Combobox.Option>
              ))}
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
        {error ? (
          <Text id={errorId} size="xs" c="var(--mantine-color-error)" className={classes.tagError}>
            {error}
          </Text>
        ) : null}
      </span>
    );
  }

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
      <span className={classes.tagField} data-error={error ? true : undefined}>
        <Combobox
          store={combobox}
          readOnly={pending}
          classNames={{ dropdown: classes.dropdown }}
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
            <Combobox.Options aria-label={label} mah={MAX_LIST_HEIGHT} className={classes.options}>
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
          <Text id={errorId} size="xs" c="var(--mantine-color-error)" className={classes.tagError}>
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
      searchable={searchable}
      nothingFoundMessage={searchable ? 'No results' : undefined}
      maxDropdownHeight={MAX_LIST_HEIGHT}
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

const chevron = <IconChevronDown size={ICON_XS} stroke={ICON_STROKE} aria-hidden="true" />;

/**
 * The CSS color of the dot of an option. A Mantine color name (`orange`, `orange.6`) gives the
 * theme variable. Any other value (a hex value, `rgb()`, `var(...)`) is a CSS color and stays as it is.
 */
export function dotColor(color: string | undefined): string {
  const value = color ?? 'gray';
  if (/^[a-z]+$/i.test(value)) return `var(--mantine-color-${value}-filled)`;
  const shaded = /^([a-z]+)\.(\d)$/i.exec(value);
  if (shaded) return `var(--mantine-color-${shaded[1]}-${shaded[2]})`;
  return value;
}

function Check() {
  return (
    <IconCheck size={ICON_XS} stroke={ICON_STROKE} className={classes.check} aria-hidden="true" />
  );
}

/** The save loader: a 10 px ring in the center of the 14 px box of the chevron. */
function LoaderBox() {
  return (
    <span className={classes.loaderBox}>
      <Loader size={10} color="var(--mantine-color-text)" />
    </span>
  );
}

/** The empty avatar of a `null` value: a dashed ring with a person icon. */
function EmptyAvatar() {
  return (
    <span className={classes.emptyAvatar} aria-hidden="true">
      <IconUser size={ICON_XS + 2} stroke={ICON_STROKE} />
    </span>
  );
}

interface TagProps {
  option: InlineSelectOption | undefined;
  empty: boolean;
  emptyText: string;
  display: 'dot' | 'priority';
  size: InlineSelectBadgeSize;
  right?: ReactNode;
  text: string;
}

/** The read view of a header tag: a `StatusDot` or a priority tag. Both have one box. */
function Tag({ option, empty, emptyText, display, size, right, text }: TagProps) {
  if (empty) {
    return (
      <span className={classes.tagBox} data-size={size}>
        <Text component="span" size="sm" c="dimmed">
          {emptyText}
        </Text>
        {right}
      </span>
    );
  }
  if (display === 'dot') {
    return (
      <StatusDot color={option?.color ?? 'gray'} size={size} rightSection={right}>
        {text}
      </StatusDot>
    );
  }
  return (
    <span className={classes.tagBox} data-size={size}>
      {option?.priorityLevel ? (
        <PriorityLabel level={option.priorityLevel} label={text} />
      ) : (
        <Text component="span" size="sm">
          {text}
        </Text>
      )}
      {right}
    </span>
  );
}
