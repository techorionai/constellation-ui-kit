import type { ReactNode } from 'react';
import { Badge } from '@mantine/core';

export interface StatusDotProps {
  /** The color of the dot, for example the result of the `statusColor()` function of the app. */
  color: string;
  /** The status text, for example "Open". */
  children: ReactNode;
  /** The default is `sm`. Use `lg` in the page header of a record only. */
  size?: 'sm' | 'lg';
  /** A node at the right of the text, for example a chevron of a status control. */
  rightSection?: ReactNode;
}

/**
 * A status as a `Badge` of the `dot` variant. Only the dot has the status color. The text has the
 * text color (plan 009 decision UD8).
 */
export function StatusDot({ color, children, size = 'sm', rightSection }: StatusDotProps) {
  return (
    <Badge variant="dot" color={color} size={size} rightSection={rightSection}>
      {children}
    </Badge>
  );
}
