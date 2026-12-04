import type { ReactNode } from 'react';
import { EmptyState as MantineEmptyState } from '@mantine/core';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  /** Heading level of the title. The default is 2. */
  titleOrder?: 2 | 3 | 4;
  text?: ReactNode;
  action?: ReactNode;
}

/**
 * Message for a list or a page that has no content.
 *
 * @deprecated Use the Mantine core `EmptyState` with `EmptyState.Title order`,
 * `EmptyState.Description`, and `EmptyState.Actions`. A later minor release removes this wrapper.
 */
export function EmptyState({ icon, title, titleOrder = 2, text, action }: EmptyStateProps) {
  return (
    <MantineEmptyState icon={icon}>
      <MantineEmptyState.Title order={titleOrder}>{title}</MantineEmptyState.Title>
      {text ? <MantineEmptyState.Description>{text}</MantineEmptyState.Description> : null}
      {action ? <MantineEmptyState.Actions>{action}</MantineEmptyState.Actions> : null}
    </MantineEmptyState>
  );
}
