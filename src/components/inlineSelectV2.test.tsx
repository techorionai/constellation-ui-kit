import { readFileSync } from 'node:fs';
import { axe } from 'vitest-axe';
import RecordExample from '../../playground/examples/record';
import { renderWithProviders, screen, userEvent, waitFor, within } from '../testing';
import { timerState } from '../time/timer';
import {
  dotColor,
  InlineSelect,
  type InlineSelectOption,
  type InlineSelectProps,
} from './InlineSelect';
import { PageHeader } from './PageHeader';
import type { UserMenuProps } from '../index';
import { PersonAvatar } from './PersonLabel';
import { PropertyList } from './PropertyList';
import { TimerProgress } from './TimerProgress';

const NO_REGION = { rules: { region: { enabled: false } } };
const css = readFileSync('src/components/components.module.css', 'utf8');

const STATUS: InlineSelectOption[] = [
  { value: 'open', label: 'Open', color: 'constellation' },
  { value: 'pending', label: 'Pending', color: 'orange' },
];
const PRIORITY: InlineSelectOption[] = [
  { value: 'high', label: 'High', priorityLevel: 'high' },
  { value: 'low', label: 'Low', priorityLevel: 'low' },
];
const TEAMS: InlineSelectOption[] = [
  { value: 'tier1', label: 'Tier 1' },
  { value: 'tier2', label: 'Tier 2' },
];
const PEOPLE: InlineSelectOption[] = [
  { value: 'maya', label: 'Maya Andersen' },
  { value: 'jonas', label: 'Jonas Weber' },
  { value: 'mark', label: 'Mark Mayer' },
];

type Props = Partial<InlineSelectProps>;
const dot = (props: Props = {}) => (
  <InlineSelect
    variant="badge"
    display="dot"
    label="Status"
    value="open"
    data={STATUS}
    canEdit
    onChange={() => {}}
    {...props}
  />
);
const priority = (props: Props = {}) => (
  <InlineSelect
    variant="badge"
    display="priority"
    label="Priority"
    value="high"
    data={PRIORITY}
    canEdit
    onChange={() => {}}
    {...props}
  />
);
const property = (props: Props = {}) => (
  <InlineSelect
    variant="property"
    label="Team"
    value="tier2"
    data={TEAMS}
    canEdit
    onChange={() => {}}
    {...props}
  />
);

describe('InlineSelect display dot and priority (plan 010)', () => {
  // U1
  it('U1 shows a StatusDot and a chevron in a button', () => {
    renderWithProviders(dot());
    const button = screen.getByRole('button', { name: 'Status: Open. Change status' });
    expect(button.querySelector('[data-variant="dot"]')).not.toBeNull();
    expect(button.querySelector('svg')).not.toBeNull();
  });

  // U2
  it('U2 shows plain rows with a dot in the dropdown and calls onChange once', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(dot({ onChange }));
    await user.click(screen.getByRole('button', { name: /^Status:/ }));
    const option = await screen.findByRole('option', { name: 'Pending' });
    expect(option.querySelector('[data-variant="dot"]')).toBeNull();
    await user.click(option);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('pending');
  });

  // U3
  it('U3 shows PriorityLabel in the read view and the options', async () => {
    const user = userEvent.setup();
    renderWithProviders(priority());
    const button = screen.getByRole('button', { name: 'Priority: High. Change priority' });
    expect(button.querySelector('[data-level="high"]')).not.toBeNull();
    await user.click(button);
    const option = await screen.findByRole('option', { name: 'Low' });
    expect(option.querySelector('[data-level="low"]')).not.toBeNull();
  });

  // U4
  it('U4 shows a StatusDot with no button with no canEdit (the Playwright spec checks the border)', () => {
    renderWithProviders(dot({ canEdit: false }));
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Status:')).toBeInTheDocument();
  });

  // U5
  it('U5 keeps the light badge with no display', () => {
    renderWithProviders(
      <InlineSelect
        variant="badge"
        label="Status"
        value="open"
        data={STATUS}
        canEdit
        onChange={() => {}}
      />,
    );
    const button = screen.getByRole('button', { name: /^Status:/ });
    expect(button.querySelector('[data-variant="light"]')).not.toBeNull();
  });

  // U16
  it('U16 shows PriorityLabel with no button, chevron, or border with no canEdit', () => {
    const { container } = renderWithProviders(priority({ canEdit: false }));
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('[data-level="high"]')).not.toBeNull();
    expect(container.querySelector('.tabler-icon-chevron-down')).toBeNull();
    expect(css).toMatch(/\.tagRead \.tagBox\s*\{[^}]*background:\s*transparent/);
  });

  // U22
  it('U22 shows emptyText with no dot and no icon for a null value', () => {
    for (const element of [
      dot({ value: null, emptyText: 'None', canEdit: false }),
      priority({ value: null, emptyText: 'None', canEdit: false }),
    ]) {
      const { container, unmount } = renderWithProviders(element);
      expect(screen.getByText('None')).toBeInTheDocument();
      expect(container.querySelector('[data-variant="dot"]')).toBeNull();
      expect(container.querySelector('[data-level]')).toBeNull();
      unmount();
    }
  });

  // U23
  it('U23 shows the label with no icon for an option with no priorityLevel', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      priority({ value: 'x', data: [{ value: 'x', label: 'Custom' }, ...PRIORITY] }),
    );
    const button = screen.getByRole('button', { name: /^Priority: Custom/ });
    expect(button.querySelector('[data-level]')).toBeNull();
    await user.click(button);
    const option = await screen.findByRole('option', { name: 'Custom' });
    expect(option.querySelector('[data-level]')).toBeNull();
  });

  // U24
  it.each(['{Enter}', ' '])('U24 selects with the keyboard, opening with %j', async (key) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(dot({ onChange }));
    await user.tab();
    await user.keyboard(key);
    await screen.findByRole('option', { name: 'Pending' });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('pending');
    const button = screen.getByRole('button', { name: /^Status:/ });
    await user.keyboard(key);
    await screen.findByRole('option', { name: 'Pending' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('option')).toBeNull());
    expect(button).toHaveFocus();
  });

  // U28
  it('U28 puts the error text of a header tag in the tag row, after the tags', () => {
    renderWithProviders(
      <PageHeader
        title="T"
        badges={
          <>
            {dot({ error: 'The status was not changed. Try again.' })}
            {priority({
              error: 'The priority was not changed. The server did not answer. Try again.',
            })}
          </>
        }
      />,
    );
    const text = screen.getByText('The status was not changed. Try again.');
    const field = text.parentElement!;
    expect(field.getAttribute('data-error')).toBe('true');
    expect(field.parentElement).toBe(screen.getAllByText('Open')[0]!.closest('[class*="tagRow"]'));
  });
});

describe('InlineSelect property variant (plan 010)', () => {
  // U6
  it('U6 is a combobox button with the name and the aria attributes', async () => {
    const user = userEvent.setup();
    renderWithProviders(property());
    const button = screen.getByRole('combobox', { name: 'Team: Tier 2. Change team' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('aria-haspopup', 'listbox');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveTextContent('Tier 2');
    expect(css).toMatch(/\.chev\s*\{[^}]*opacity:\s*0/);
    expect(css).toMatch(
      /\.prop:hover \.chev,[^{]*\.prop:focus-visible \.chev[^{]*\{\s*opacity:\s*1/,
    );
    await user.click(button);
    const listbox = await screen.findByRole('listbox');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-controls', listbox.id);
  });

  // U7
  it.each(['{Enter}', ' '])('U7 opens with %j and selects with the keyboard', async (key) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(property({ onChange }));
    await user.tab();
    await user.keyboard(key);
    await screen.findByRole('option', { name: 'Tier 1' });
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('tier1');
    const button = screen.getByRole('combobox', { name: /^Team:/ });
    await user.keyboard(key);
    await screen.findByRole('option', { name: 'Tier 1' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('option')).toBeNull());
    expect(button).toHaveFocus();
  });

  // U8
  it('U8 shows a 10 px loader in the chevron box and stays read only', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        {property({ pending: true })}
        {priority({ pending: true })}
      </>,
    );
    const button = screen.getByRole('combobox', { name: /^Team:/ });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).not.toBeDisabled();
    expect(button.querySelector('[class*="loaderBox"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: /^Priority:/ })).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(screen.queryByRole('option')).toBeNull();
    expect(css).toMatch(/\.loaderBox\s*\{[^}]*width:\s*14px/);
    expect(css).toContain('border-width: 1.5px');
  });

  // U9
  it('U9 shows the error text below the value', () => {
    renderWithProviders(property({ error: 'Not changed. Try again.' }));
    const text = screen.getByText('Not changed. Try again.');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-describedby', text.id);
  });

  // U10
  it('U10 shows the value text only with no canEdit', () => {
    renderWithProviders(property({ canEdit: false }));
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Tier 2')).toBeInTheDocument();
  });

  // U11
  it('U11 shows emptyText in the dimmed color for a null value', () => {
    renderWithProviders(property({ value: null, emptyText: 'Unassigned' }));
    const text = screen.getByText('Unassigned');
    expect(text).toHaveAttribute('data-empty', 'true');
    expect(css).toMatch(/\.propText\[data-empty\]\s*\{\s*color:\s*var\(--mantine-color-dimmed\)/);
  });

  // U12
  it('U12 puts the avatar before the button and in the options', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      property({
        label: 'Assignee',
        value: 'maya',
        data: PEOPLE,
        renderLeft: (value) => <PersonAvatar name={value} size="sm" />,
      }),
    );
    const button = screen.getByRole('combobox', { name: /^Assignee:/ });
    expect(button.querySelector('.mantine-Avatar-root')).toBeNull();
    expect(button.previousElementSibling).toHaveClass('mantine-Avatar-root');
    await user.click(button);
    const option = await screen.findByRole('option', { name: /Jonas Weber/ });
    expect(option.querySelector('.mantine-Avatar-root')).not.toBeNull();
  });

  // U15
  it('U15 shows the empty avatar and emptyText as the first option', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      property({
        label: 'Assignee',
        value: null,
        data: PEOPLE,
        clearable: true,
        emptyText: 'Unassigned',
        renderLeft: (value) => <PersonAvatar name={value} size="sm" />,
      }),
    );
    const button = screen.getByRole('combobox', { name: /^Assignee:/ });
    expect(button.previousElementSibling?.className).toContain('emptyAvatar');
    await user.click(button);
    const options = await screen.findAllByRole('option');
    expect(options[0]).toHaveTextContent('Unassigned');
    expect(options[0]!.querySelector('[class*="emptyAvatar"]')).not.toBeNull();
  });

  // U17
  it('U17 filters the options with the search field', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      property({ label: 'Assignee', value: 'maya', data: PEOPLE, searchable: true }),
    );
    await user.click(screen.getByRole('combobox', { name: /^Assignee:/ }));
    const search = await screen.findByRole('textbox', { name: 'Search assignee' });
    expect(search).toHaveAttribute('placeholder', 'Search assignee');
    await user.type(search, 'may');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Maya Andersen',
      'Mark Mayer',
    ]);
  });

  // U18
  it('U18 shows "No results" in a status element outside the listbox', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      property({
        label: 'Assignee',
        value: 'maya',
        data: PEOPLE,
        searchable: true,
        searchPlaceholder: 'Search people',
      }),
    );
    await user.click(screen.getByRole('combobox', { name: /^Assignee:/ }));
    const search = await screen.findByRole('textbox', { name: 'Search assignee' });
    expect(search).toHaveAttribute('placeholder', 'Search people');
    await user.type(search, 'zzz');
    expect(screen.queryByRole('option')).toBeNull();
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('No results');
    expect(screen.getByRole('listbox')).not.toContainElement(status);
  });

  // U19
  it('U19 filters the field variant when it is searchable', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <InlineSelect
        label="Team"
        value="tier1"
        data={TEAMS}
        canEdit
        searchable
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Team' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, 'tier 2');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Tier 2']);
  });

  // U20
  it('U20 calls onChange(null) once from the empty option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      property({
        label: 'Assignee',
        value: 'maya',
        data: PEOPLE,
        clearable: true,
        emptyText: 'Unassigned',
        onChange,
      }),
    );
    await user.click(screen.getByRole('combobox', { name: /^Assignee:/ }));
    const options = await screen.findAllByRole('option');
    expect(options[0]).toHaveTextContent('Unassigned');
    await user.click(options[0]!);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  // U21
  it('U21 has no empty option without clearable', async () => {
    const user = userEvent.setup();
    renderWithProviders(property({ emptyText: 'No team' }));
    await user.click(screen.getByRole('combobox'));
    const options = await screen.findAllByRole('option');
    expect(options[0]).toHaveTextContent('Tier 1');
    expect(options).toHaveLength(2);
  });

  // U26
  it('U26 limits the listbox to 220 px and keeps the search field outside it', async () => {
    const user = userEvent.setup();
    const data = Array.from({ length: 30 }, (_, index) => ({
      value: `p${index}`,
      label: `Person ${index}`,
    }));
    renderWithProviders(property({ label: 'Assignee', value: 'p0', data, searchable: true }));
    await user.click(screen.getByRole('combobox', { name: /^Assignee:/ }));
    const listbox = await screen.findByRole('listbox');
    expect(listbox.style.maxHeight).toContain('13.75rem');
    expect(css).toMatch(/\.options\s*\{[^}]*overflow-y:\s*auto/);
    expect(within(listbox).queryByRole('textbox')).toBeNull();
    expect(within(listbox).getAllByRole('option')).toHaveLength(30);
  });

  // U32 (the Playwright spec checks the computed surface and border)
  it('U32 marks the dropdown with the dropdown class', async () => {
    const user = userEvent.setup();
    renderWithProviders(property());
    await user.click(screen.getByRole('combobox'));
    const dropdown = (await screen.findByRole('listbox')).closest('[class*="dropdown"]');
    expect(dropdown?.className).toMatch(/dropdown/);
  });
});

describe('PropertyList, TimerProgress, and exports (plan 010)', () => {
  // U4 of UD4
  it('aligns the PropertyList label with the first line of the value', () => {
    renderWithProviders(<PropertyList items={[{ label: 'Team', value: 'Tier 2' }]} />);
    expect(css).toMatch(/\.propertyList\s*\{[^}]*align-items:\s*start/);
    expect(css).toMatch(/\.propertyList dt\s*\{[^}]*padding-top:\s*4px/);
    expect(css).toMatch(/\.propertyList dd\s*\{[^}]*min-height:\s*24px/);
  });

  const states = {
    due_soon: timerState({
      dueAt: 1_000_000 + 40 * 60_000,
      totalMs: 8 * 3_600_000,
      now: 1_000_000,
    }),
    met: timerState({
      dueAt: '2026-12-10T12:00:00Z',
      totalMs: 3_600_000,
      now: '2026-12-10T11:00:00Z',
      completedAt: '2026-12-10T10:30:00Z',
    }),
    paused: timerState({
      dueAt: 1_000_000 + 40 * 60_000,
      totalMs: 8 * 3_600_000,
      now: 1_000_000,
      pausedAt: 1_000_000,
    }),
  };

  // U29
  it('U29 puts the label and the text in one row with the color of the timer', () => {
    const { container, rerender } = renderWithProviders(
      <TimerProgress label="First response" state={states.due_soon} />,
    );
    const label = screen.getByText('First response');
    const text = screen.getByText(states.due_soon.text);
    expect(label.parentElement).toBe(text.parentElement);
    expect(label.parentElement!.className).toContain('timerRow');
    expect(text.getAttribute('style')).toContain(
      `light-dark(var(--mantine-color-${states.due_soon.color}-8), var(--mantine-color-${states.due_soon.color}-3))`,
    );
    expect(container.querySelector('[role="progressbar"]')!.getAttribute('style')).toContain(
      `light-dark(var(--mantine-color-${states.due_soon.color}-filled), var(--mantine-color-${states.due_soon.color}-3))`,
    );
    rerender(<TimerProgress label="First response" state={states.met} />);
    expect(screen.getByText(states.met.text).getAttribute('style')).toContain(
      `--mantine-color-${states.met.color}-8`,
    );
    rerender(<TimerProgress label="First response" state={states.paused} />);
    expect(screen.getByText(states.paused.text).getAttribute('style')).toContain(
      'var(--mantine-color-dimmed)',
    );
    rerender(<TimerProgress label="First response" state={null} />);
    expect(screen.getByText('No target').getAttribute('style')).toContain(
      'var(--mantine-color-dimmed)',
    );
  });

  // U25
  it('U25 renders the record example with the four controls', () => {
    renderWithProviders(<RecordExample />);
    expect(screen.getByRole('button', { name: /^Status:/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Priority:/ })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /^Assignee:/ })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /^Team:/ })).toBeInTheDocument();
  });
});

describe('accessibility of the v2 read views (plan 010)', () => {
  // U13, U27, U30
  it('U13 has no axe violation in the views, the open dropdowns, and the states', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <div>
        {dot()}
        {priority()}
        {property()}
        {property({ label: 'Pending team', pending: true })}
        {property({ label: 'Failed team', error: 'Not changed. Try again.' })}
        {property({ label: 'Read team', canEdit: false })}
        {dot({ label: 'Read status', canEdit: false })}
      </div>,
    );
    expect(await axe(container, NO_REGION)).toHaveNoViolations();
    for (const name of [/^Status:/, /^Priority:/]) {
      await user.click(screen.getByRole('button', { name }));
      await screen.findByRole('listbox');
      expect(await axe(document.body, NO_REGION)).toHaveNoViolations();
      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    }
  });

  // U13, U27
  it('U27 has no axe violation in a long list and in the "No results" view', async () => {
    const user = userEvent.setup();
    const data = Array.from({ length: 30 }, (_, index) => ({
      value: `p${index}`,
      label: `Person ${index}`,
    }));
    renderWithProviders(
      property({
        label: 'Assignee',
        value: 'p0',
        data,
        searchable: true,
        renderLeft: (value) => <PersonAvatar name={value} size="sm" />,
      }),
    );
    await user.click(screen.getByRole('combobox', { name: /^Assignee:/ }));
    await screen.findByRole('listbox');
    expect(await axe(document.body, NO_REGION)).toHaveNoViolations();
    await user.type(screen.getByRole('textbox', { name: 'Search assignee' }), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No results');
    expect(await axe(document.body, NO_REGION)).toHaveNoViolations();
  });

  // U30
  it('U30 has no axe violation in the timer views', async () => {
    const { container } = renderWithProviders(
      <div>
        <TimerProgress
          label="First"
          state={timerState({ dueAt: 1_000_000 + 2_400_000, totalMs: 28_800_000, now: 1_000_000 })}
        />
        <TimerProgress label="Second" state={null} />
      </div>,
    );
    expect(await axe(container, NO_REGION)).toHaveNoViolations();
  });
});

describe('review fixes (plan 010)', () => {
  // R6
  it('R6 starts the arrow keys at the first match after the user types in the search field', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      property({
        label: 'Assignee',
        value: null,
        data: PEOPLE,
        searchable: true,
        onChange,
      }),
    );
    await user.click(screen.getByRole('combobox', { name: /^Assignee:/ }));
    await user.keyboard('{ArrowDown}{ArrowDown}');
    await user.keyboard('mark');
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('mark');
  });

  // R10
  it('R10 resolves the dot color of a Mantine name, a shade, and a CSS color', () => {
    expect(dotColor('orange')).toBe('var(--mantine-color-orange-filled)');
    expect(dotColor('orange.6')).toBe('var(--mantine-color-orange-6)');
    expect(dotColor('#2f9e44')).toBe('#2f9e44');
    expect(dotColor(undefined)).toBe('var(--mantine-color-gray-filled)');
  });

  // R11 and U14
  it('R11 exports the type UserMenuProps from the package', async () => {
    const props: UserMenuProps | null = null;
    const kit = await import('../index');
    expect(kit.UserMenu).toBeDefined();
    expect(props).toBeNull();
  });
});
