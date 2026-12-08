import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ActionIcon, Button, Group, Text, Textarea, TextInput } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE_SM } from '../icons';
import { lowerFirst, SAVE_FAILED_TEXT } from './fieldText';
import classes from './components.module.css';

export interface InlineTextProps {
  /** The name of the field, for example "Description". It is the label above the value. */
  label: string;
  value: string;
  /** Saves the new value. A rejection keeps the edit view open and shows the error message. */
  onSave: (value: string) => Promise<void>;
  /** True when the user has the write scope. Get it from `useAuth().hasScope(...)`. */
  canEdit: boolean;
  multiline?: boolean;
  /** Returns the error text for a value that is not valid, or `null`. */
  validate?: (value: string) => string | null;
  /** The text for an empty value, for example "No description". */
  emptyText: string;
}

/**
 * A text field with a read view and an edit view (guideline sections 5.8 and 7.8). The user
 * selects "Edit", changes the text, and selects "Save" or "Cancel". The read view has the label
 * above the value, with no colon.
 */
export function InlineText({
  label,
  value,
  onSave,
  canEdit,
  multiline = false,
  validate,
  emptyText,
}: InlineTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const restoreFocus = useRef(false);
  const focusInput = useRef(false);

  useEffect(() => {
    if (!editing && restoreFocus.current) {
      restoreFocus.current = false;
      editButton.current?.focus();
    }
    if (editing && focusInput.current) {
      focusInput.current = false;
      input.current?.focus();
    }
  });

  const close = () => {
    restoreFocus.current = true;
    setEditing(false);
    setError(null);
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (saving) return;
    const problem = validate?.(draft) ?? null;
    if (problem) {
      setError(problem);
      focusInput.current = true;
      return;
    }
    if (draft === value) {
      close();
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setSaving(false);
      close();
    } catch (caught) {
      setSaving(false);
      const message = caught instanceof Error && caught.message ? caught.message : '';
      setError(message || SAVE_FAILED_TEXT);
      focusInput.current = true;
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !saving) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  if (!editing) {
    return (
      <div>
        <Text size="sm" c="dimmed">
          {label}
        </Text>
        <div className={classes.readValue}>
          <Text component="span" c={value ? undefined : 'dimmed'} className={classes.pre}>
            {value || emptyText}
          </Text>
          {canEdit ? (
            <ActionIcon
              ref={editButton}
              variant="subtle"
              color="gray"
              aria-label={`Edit ${lowerFirst(label)}`}
              onClick={() => {
                setDraft(value);
                setError(null);
                focusInput.current = true;
                setEditing(true);
              }}
            >
              <IconPencil size={ICON_SM} stroke={ICON_STROKE_SM} aria-hidden="true" />
            </ActionIcon>
          ) : null}
        </div>
      </div>
    );
  }

  const common = {
    label,
    value: draft,
    error,
    readOnly: saving,
    onKeyDown,
    onChange: (event: { currentTarget: { value: string } }) => setDraft(event.currentTarget.value),
  };
  return (
    <form onSubmit={submit} noValidate>
      {multiline ? (
        <Textarea ref={input} minRows={3} rows={3} resize="vertical" {...common} />
      ) : (
        <TextInput ref={input} {...common} />
      )}
      <Group mt="xs" gap="xs">
        <Button type="submit" size="compact-md" loading={saving}>
          Save
        </Button>
        <Button
          type="button"
          size="compact-md"
          variant="default"
          onClick={() => {
            if (!saving) close();
          }}
        >
          Cancel
        </Button>
      </Group>
    </form>
  );
}
