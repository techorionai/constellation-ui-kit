import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useState } from 'react';
import { renderWithProviders, screen, userEvent, waitFor, within } from '../testing';
import { InlineSelect, type InlineSelectOption } from './InlineSelect';
import { InlineText } from './InlineText';
import { DurationInput } from './DurationInput';
import { PersonLabel } from './PersonLabel';

const STATUS: InlineSelectOption[] = [
  { value: 'open', label: 'Open', color: 'constellation' },
  { value: 'pending', label: 'Pending', color: 'orange' },
];
const TEAMS: InlineSelectOption[] = [
  { value: 'support', label: 'Support' },
  { value: 'billing', label: 'Billing' },
];

describe('InlineSelect field variant', () => {
  // #15-U4
  it('#15-U4 saves on change with no Save button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <InlineSelect label="Team" value="support" data={TEAMS} onChange={onChange} canEdit />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Team' }));
    await user.click(screen.getByRole('option', { name: 'Billing' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('billing');
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
  });

  // #15-U5, #15-U29
  it('#15-U5 shows the read view with no combobox and no colon', () => {
    renderWithProviders(
      <InlineSelect
        label="Team"
        value="support"
        data={TEAMS}
        onChange={() => {}}
        canEdit={false}
      />,
    );
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('combobox')).toBeNull();
    const label = screen.getByText('Team');
    const value = screen.getByText('Support');
    expect(label.compareDocumentPosition(value) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(label.parentElement!.textContent).toBe('TeamSupport');
  });

  // #15-U6
  it('#15-U6 shows a loader while pending and the error text', () => {
    const { rerender } = renderWithProviders(
      <InlineSelect
        label="Team"
        value="support"
        data={TEAMS}
        onChange={() => {}}
        canEdit
        pending
      />,
    );
    expect(document.querySelector('.mantine-Loader-root')).not.toBeNull();
    rerender(
      <InlineSelect
        label="Team"
        value="support"
        data={TEAMS}
        onChange={() => {}}
        canEdit
        error="The change was not saved. Try again."
      />,
    );
    expect(screen.getByText('The change was not saved. Try again.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Team' })).toHaveAttribute('aria-invalid', 'true');
  });

  // #15-U27
  it('#15-U27 shows the empty text, and a read only busy input while pending', () => {
    const { rerender } = renderWithProviders(
      <InlineSelect
        label="Assignee"
        value={null}
        data={TEAMS}
        onChange={() => {}}
        canEdit={false}
        emptyText="Unassigned"
      />,
    );
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
    rerender(
      <InlineSelect
        label="Assignee"
        value={null}
        data={TEAMS}
        onChange={() => {}}
        canEdit
        pending
        emptyText="Unassigned"
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Assignee' });
    expect(input).toHaveAttribute('placeholder', 'Unassigned');
    expect(input).toHaveAttribute('readonly');
    expect(input).not.toBeDisabled();
    expect(input).toHaveAttribute('aria-busy', 'true');
  });

  // #15-U35
  it('#15-U35 does not clear on the current option, and clears with the clear button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <InlineSelect label="Team" value="support" data={TEAMS} onChange={onChange} canEdit />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Team' }));
    await user.click(screen.getByRole('option', { name: 'Support' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  // #15-U35
  it('#15-U35 calls onChange(null) from the clear button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <InlineSelect
        label="Team"
        value="support"
        data={TEAMS}
        onChange={onChange}
        canEdit
        clearable
      />,
    );
    await user.click(document.querySelector('button[aria-label="Clear team"]')!);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('uses renderValue in the read view', () => {
    renderWithProviders(
      <InlineSelect
        label="Assignee"
        value="support"
        data={TEAMS}
        onChange={() => {}}
        canEdit={false}
        renderValue={(value) => <PersonLabel id={value} name="Ada Lovelace" />}
      />,
    );
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  });
});

describe('InlineSelect badge variant', () => {
  const badge = (props: Partial<React.ComponentProps<typeof InlineSelect>> = {}) => (
    <InlineSelect
      label="Status"
      value="open"
      data={STATUS}
      onChange={() => {}}
      canEdit
      variant="badge"
      {...props}
    />
  );

  // #15-U25
  it('#15-U25 selects an option and closes with Escape', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(badge({ onChange }));
    const button = screen.getByRole('button', { name: 'Status: Open. Change status' });
    await user.click(button);
    await user.click(await screen.findByRole('option', { name: 'Pending' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('pending');
    onChange.mockClear();
    await user.click(button);
    await screen.findByRole('option', { name: 'Pending' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Pending' })).toBeNull());
    expect(onChange).not.toHaveBeenCalled();
    expect(button).toHaveFocus();
  });

  // #15-U25
  it('#15-U25 selects with the keyboard', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(badge({ onChange }));
    await user.tab();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('pending');
  });

  // #15-U26
  it('#15-U26 is a plain badge with no canEdit', () => {
    renderWithProviders(badge({ canEdit: false }));
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  // #15-R2
  it('#15-R2 gives the field label to a screen reader in the plain badge', () => {
    renderWithProviders(badge({ canEdit: false }));
    expect(screen.getByText('Status:')).toBeInTheDocument();
    expect(screen.getByText('Status:').parentElement).toHaveTextContent('Status: Open');
  });

  // #15-R13
  it('#15-R13 shows renderLeft in the edit view of the field variant', () => {
    renderWithProviders(
      <InlineSelect
        label="Team"
        value="support"
        data={TEAMS}
        onChange={() => {}}
        canEdit
        renderLeft={(value) => <span data-testid="left">{value}</span>}
      />,
    );
    expect(screen.getByTestId('left')).toHaveTextContent('support');
  });

  // #15-U33
  it('#15-U33 shows the error below the badge and keeps the old value', () => {
    renderWithProviders(badge({ error: 'The change was not saved. Try again.' }));
    const button = screen.getByRole('button', { name: /Status/ });
    const text = screen.getByText('The change was not saved. Try again.');
    expect(button).toHaveAttribute('aria-describedby', text.id);
    expect(button).toHaveTextContent('Open');
  });

  it('does not open while pending', async () => {
    const user = userEvent.setup();
    renderWithProviders(badge({ pending: true }));
    const button = screen.getByRole('button', { name: /Status/ });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(screen.queryByRole('option')).toBeNull();
  });
});

describe('InlineText', () => {
  const setup = (props: Partial<React.ComponentProps<typeof InlineText>> = {}) => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(
      <InlineText
        label="Description"
        value="Old text"
        onSave={onSave}
        canEdit
        emptyText="No description"
        {...props}
      />,
    );
    return onSave;
  };

  // #15-U7
  it('#15-U7 edits and saves', async () => {
    const user = userEvent.setup();
    const onSave = setup();
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    const input = screen.getByRole('textbox', { name: 'Description' });
    await user.clear(input);
    await user.type(input, 'New text');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith('New text');
    await screen.findByRole('button', { name: 'Edit description' });
  });

  // #15-U8
  it('#15-U8 cancels with the button and with Escape', async () => {
    const user = userEvent.setup();
    const onSave = setup();
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    await user.type(screen.getByRole('textbox'), 'x');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    await user.type(screen.getByRole('textbox'), 'y');
    await user.keyboard('{Escape}');
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Old text')).toBeInTheDocument();
  });

  // #15-U9
  it('#15-U9 closes with no change and does not call onSave', async () => {
    const user = userEvent.setup();
    const onSave = setup();
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).not.toBeDisabled();
    await user.click(save);
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  // #15-U10
  it('#15-U10 shows the validation error and does not save', async () => {
    const user = userEvent.setup();
    const onSave = setup({ validate: (value) => (value ? null : 'Enter a description.') });
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    await user.clear(screen.getByRole('textbox'));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Enter a description.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  // #15-U29
  it('#15-U29 shows the read view with no edit button and no colon without canEdit', () => {
    setup({ canEdit: false });
    expect(screen.queryByRole('button')).toBeNull();
    const label = screen.getByText('Description');
    expect(label.compareDocumentPosition(screen.getByText('Old text'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(label.parentElement!.textContent).toBe('DescriptionOld text');
  });

  it('shows the empty text', () => {
    setup({ value: '' });
    expect(screen.getByText('No description')).toBeInTheDocument();
  });

  // #15-U30
  it('#15-U30 shows a loader while saving and returns the focus to Edit', async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onSave = vi.fn(() => new Promise<void>((done) => (resolve = done)));
    setup({ onSave });
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    await user.type(screen.getByRole('textbox'), 'x');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-loading', 'true');
    resolve();
    const edit = await screen.findByRole('button', { name: 'Edit description' });
    await waitFor(() => expect(edit).toHaveFocus());
  });

  // #15-U34
  it.each([
    ['Server said no.', 'Server said no.'],
    ['', 'The change was not saved. Try again.'],
  ])('#15-U34 keeps the edit view when onSave rejects (%j)', async (message, shown) => {
    const user = userEvent.setup();
    setup({ onSave: vi.fn().mockRejectedValue(new Error(message)) });
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    await user.type(screen.getByRole('textbox'), ' more');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText(shown)).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Description' });
    expect(input).toHaveValue('Old text more');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(input).toHaveFocus());
  });

  it('uses a textarea with multiline', async () => {
    const user = userEvent.setup();
    setup({ multiline: true });
    await user.click(screen.getByRole('button', { name: 'Edit description' }));
    expect(screen.getByRole('textbox').tagName).toBe('TEXTAREA');
  });
});

describe('DurationInput', () => {
  function Harness(props: {
    initial: number | null;
    onChange?: (value: number | null) => void;
    onBlur?: () => void;
    onValidityChange?: (valid: boolean) => void;
    onUnitChange?: (minutes: number | null) => void;
    required?: boolean;
    pending?: boolean;
    error?: string;
  }) {
    const [value, setValue] = useState(props.initial);
    return (
      <>
        <DurationInput
          label="Response target"
          value={value}
          min={1}
          max={525600}
          onChange={(next) => {
            props.onChange?.(next);
            setValue(next);
          }}
          onBlur={props.onBlur}
          onUnitChange={props.onUnitChange}
          required={props.required}
          onValidityChange={props.onValidityChange}
          pending={props.pending}
          error={props.error}
        />
        <button onClick={() => setValue(1440)}>Set one day</button>
      </>
    );
  }
  const amount = () => screen.getByRole('textbox', { name: 'Response target, amount' });
  const unit = () => screen.getByRole('combobox', { name: 'Response target, unit' });

  // #15-U20
  it('#15-U20 shows days and sends minutes after a unit change', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<Harness initial={10080} onChange={onChange} />);
    expect(amount()).toHaveValue('7');
    expect(unit()).toHaveValue('days');
    await user.click(unit());
    await user.click(screen.getByRole('option', { name: 'hours' }));
    expect(onChange).toHaveBeenLastCalledWith(420);
  });

  // #15-R1
  it('#15-R1 calls onUnitChange with the new minutes, and not for a value out of range', async () => {
    const user = userEvent.setup();
    const onUnitChange = vi.fn();
    renderWithProviders(<Harness initial={10080} onUnitChange={onUnitChange} />);
    await user.click(unit());
    await user.click(screen.getByRole('option', { name: 'hours' }));
    expect(onUnitChange).toHaveBeenCalledTimes(1);
    expect(onUnitChange).toHaveBeenLastCalledWith(420);
    await user.clear(amount());
    await user.type(amount(), '9000');
    await user.click(unit());
    await user.click(screen.getByRole('option', { name: 'days' }));
    expect(onUnitChange).toHaveBeenCalledTimes(1);
  });

  // #15-R4
  it('#15-R4 sets aria-required and links the error text with React props', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness initial={10080} required />);
    expect(amount()).toBeRequired();
    await user.clear(amount());
    const text = screen.getByRole('alert');
    expect(amount()).toHaveAttribute('aria-errormessage', text.id);
    expect(unit()).toHaveAttribute('aria-errormessage', text.id);
    expect(screen.getByRole('group', { name: 'Response target' })).toHaveAttribute(
      'aria-describedby',
      text.id,
    );
  });

  // #15-U21
  it('#15-U21 sends null when empty and shows a range error', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<Harness initial={10080} onChange={onChange} />);
    await user.clear(amount());
    expect(onChange).toHaveBeenLastCalledWith(null);
    onChange.mockClear();
    await user.type(amount(), '366');
    expect(screen.getByText('Enter a value from 1 minute to 365 days.')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalledWith(366 * 1440);
  });

  // #15-U31
  it('#15-U31 keeps the unit when the parent gives back the value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<Harness initial={null} onChange={onChange} />);
    await user.type(amount(), '60');
    expect(onChange).toHaveBeenLastCalledWith(60);
    expect(amount()).toHaveValue('60');
    expect(unit()).toHaveValue('minutes');
  });

  // #15-U32
  it('#15-U32 calls onBlur and re-picks the unit for a new outside value', async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    renderWithProviders(<Harness initial={null} onBlur={onBlur} />);
    await user.type(amount(), '5');
    await user.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Set one day' }));
    expect(amount()).toHaveValue('1');
    expect(unit()).toHaveValue('days');
  });

  // #15-U40
  it('#15-U40 is read only with a loader while pending, and shows an error', () => {
    const { rerender } = renderWithProviders(<Harness initial={60} pending />);
    expect(amount()).toHaveAttribute('readonly');
    expect(amount()).not.toBeDisabled();
    expect(unit()).toHaveAttribute('readonly');
    expect(amount()).toHaveAttribute('aria-busy', 'true');
    expect(document.querySelector('.mantine-Loader-root')).not.toBeNull();
    rerender(<Harness initial={60} error="The change was not saved. Try again." />);
    expect(screen.getByText('The change was not saved. Try again.')).toBeInTheDocument();
    expect(amount()).toHaveAttribute('aria-invalid', 'true');
    expect(unit()).toHaveAttribute('aria-invalid', 'true');
  });

  // #15-U41
  it('#15-U41 reports the validity only when it changes', async () => {
    const user = userEvent.setup();
    const onValidityChange = vi.fn();
    renderWithProviders(<Harness initial={10080} onValidityChange={onValidityChange} />);
    expect(unit()).toHaveValue('days');
    await user.clear(amount());
    await user.type(amount(), '366');
    const text = screen.getByText('Enter a value from 1 minute to 365 days.');
    expect(amount()).toHaveAttribute('aria-invalid', 'true');
    expect(amount()).toHaveAttribute('aria-errormessage', text.id);
    expect(screen.getByRole('group', { name: 'Response target' })).toHaveAttribute(
      'aria-describedby',
      text.id,
    );
    expect(text).toHaveAttribute('role', 'alert');
    expect(onValidityChange).toHaveBeenCalledTimes(1);
    expect(onValidityChange).toHaveBeenLastCalledWith(false);
    await user.clear(amount());
    await user.type(amount(), '365');
    expect(screen.queryByText('Enter a value from 1 minute to 365 days.')).toBeNull();
    expect(amount()).not.toHaveAttribute('aria-invalid');
    expect(onValidityChange).toHaveBeenCalledTimes(2);
    expect(onValidityChange).toHaveBeenLastCalledWith(true);
    await user.type(amount(), '{Backspace}6');
    expect(onValidityChange).toHaveBeenCalledTimes(3);
    await user.type(amount(), '{Backspace}5');
    expect(onValidityChange).toHaveBeenCalledTimes(4);
    expect(within(document.body).queryByText(/Enter a value/)).toBeNull();
  });

  // #15-R16
  it('#15-R16 gives the legend the label font weight of the Mantine inputs', () => {
    renderWithProviders(<Harness initial={10080} />);
    const legend = document.querySelector('legend') as HTMLElement;
    const css = readFileSync(
      join(process.cwd(), 'node_modules/@mantine/core/styles/Input.css'),
      'utf8',
    );
    // The rule of the label of an input (the `label` of Select and TextInput).
    const rule = /\.m_8fdc1311\s*\{[^}]*font-weight:\s*(var\([^)]*\))/.exec(css);
    expect(rule).not.toBeNull();
    expect(legend.style.fontWeight).toBe(rule?.[1]);
  });
});
