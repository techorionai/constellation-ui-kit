import type { ReactNode } from 'react';
import { Button, Group, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';

/** The time before a success notification closes, in milliseconds (guideline section 10.2). */
export const SUCCESS_CLOSE_MS = 4000;
/** The time before an Undo notification closes, in milliseconds (guideline section 10.2). */
export const UNDO_CLOSE_MS = 8000;

/** Shows a green notification that closes after 4 seconds (guideline section 10.2). */
export function notifySuccess(title: string, message?: ReactNode): string {
  return notifications.show({
    color: 'green',
    title,
    message: message ?? '',
    autoClose: SUCCESS_CLOSE_MS,
  });
}

/** Shows a red notification that does not close by itself (guideline section 10.2). */
export function notifyError(title: string, message?: ReactNode): string {
  return notifications.show({ color: 'red', title, message: message ?? '', autoClose: false });
}

/**
 * Shows a notification with an "Undo" button for a change that saved on change (guideline
 * sections 7.8 and 10.2). It closes after 8 seconds. The timer stops while the notification has
 * the pointer or the keyboard focus, and starts again when both leave. A click on "Undo" calls
 * `onUndo` one time and closes the notification.
 */
export function notifyUndo(title: string, message: ReactNode, onUndo: () => void): string {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pointer = false;
  let focus = false;
  let used = false;
  const stop = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  const start = () => {
    stop();
    if (pointer || focus) return;
    timer = setTimeout(() => notifications.hide(id), UNDO_CLOSE_MS);
  };
  const id: string = notifications.show({
    color: 'green',
    title,
    message: (
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Text size="sm" component="span">
          {message}
        </Text>
        <Button
          variant="subtle"
          size="compact-sm"
          onClick={() => {
            if (used) return;
            used = true;
            stop();
            notifications.hide(id);
            onUndo();
          }}
        >
          Undo
        </Button>
      </Group>
    ),
    autoClose: false,
    onMouseEnter: () => {
      pointer = true;
      stop();
    },
    onMouseLeave: () => {
      pointer = false;
      start();
    },
    onFocus: () => {
      focus = true;
      stop();
    },
    onBlur: (event) => {
      // The focus can move between the parts of the notification.
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      focus = false;
      start();
    },
    onClose: stop,
  });
  start();
  return id;
}
