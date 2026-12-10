import type { ComponentType } from 'react';
import { Group, Text } from '@mantine/core';
import {
  IconAlertTriangle,
  IconChevronsDown,
  IconChevronsUp,
  IconEqual,
  type IconProps,
} from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE } from '../icons';

export type PriorityLevel = 'urgent' | 'high' | 'normal' | 'low';

export interface PriorityLabelProps {
  level: PriorityLevel;
  /** The text, for example "Urgent". */
  label: string;
}

const LEVELS: Record<PriorityLevel, { icon: ComponentType<IconProps>; color: string }> = {
  urgent: {
    icon: IconAlertTriangle,
    color: 'light-dark(var(--mantine-color-red-8), var(--mantine-color-red-3))',
  },
  high: {
    icon: IconChevronsUp,
    color: 'light-dark(var(--mantine-color-orange-8), var(--mantine-color-orange-3))',
  },
  normal: { icon: IconEqual, color: 'var(--mantine-color-dimmed)' },
  low: { icon: IconChevronsDown, color: 'var(--mantine-color-dimmed)' },
};

/**
 * The priority of a record: an icon of 16 px and a text of 14 px. Only the icon has the color of
 * the level. The text has the text color (plan 009 decision UD22).
 */
export function PriorityLabel({ level, label }: PriorityLabelProps) {
  const { icon: Icon, color } = LEVELS[level];
  return (
    <Group gap={6} wrap="nowrap" display="inline-flex" data-level={level}>
      <Icon size={ICON_SM} stroke={ICON_STROKE} color={color} aria-hidden="true" />
      <Text component="span" size="sm" fw={400} c="var(--mantine-color-text)">
        {label}
      </Text>
    </Group>
  );
}
