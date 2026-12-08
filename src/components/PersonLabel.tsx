import { Avatar, Group, Text, Tooltip } from '@mantine/core';
import {
  IconQuestionMark,
  IconRobot,
  IconRoute,
  IconServer,
  IconUser,
  type Icon,
} from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE_SM } from '../icons';
import type { ActorType } from './ActorBadge';

export interface PersonLabelProps {
  /** The name that the app knows. Without it, the label shows the type and a short ID. */
  name?: string;
  id: string;
  /** The actor type. The default is `user`. */
  type?: ActorType | (string & {});
  size?: 'sm' | 'md';
}

const WORDS: Record<ActorType, { word: string; icon: Icon }> = {
  user: { word: 'User', icon: IconUser },
  agent: { word: 'Agent', icon: IconRobot },
  service: { word: 'Service', icon: IconServer },
  workflow: { word: 'Workflow', icon: IconRoute },
};

/** The number of ID characters in the label when the person has no name. */
const SHORT_ID_LENGTH = 8;

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0]!;
  const last = words.length > 1 ? words[words.length - 1]! : '';
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export type PersonAvatarProps = Pick<PersonLabelProps, 'name' | 'type' | 'size'>;

/** The avatar of `PersonLabel`, with no name. It has no text for a screen reader. */
export function PersonAvatar({ name, type = 'user', size = 'md' }: PersonAvatarProps) {
  const known = Object.hasOwn(WORDS, type) ? WORDS[type as ActorType] : undefined;
  const TypeIcon = known?.icon ?? IconQuestionMark;
  const initials = name ? initialsOf(name) : '';
  return (
    <Avatar
      size={size === 'sm' ? 'sm' : 'md'}
      radius="xl"
      color="gray"
      variant="light"
      aria-hidden="true"
    >
      {initials || <TypeIcon size={ICON_SM} stroke={ICON_STROKE_SM} aria-hidden="true" />}
    </Avatar>
  );
}

/**
 * An avatar and a name for a person in a list, a field, or a conversation (guideline section
 * 13.10). It is not a `Badge`. Use `ActorBadge` for the attribution of a change (section 13.3).
 */
export function PersonLabel({ name, id, type = 'user', size = 'md' }: PersonLabelProps) {
  const known = Object.hasOwn(WORDS, type) ? WORDS[type as ActorType] : undefined;
  const word = known?.word ?? 'Unknown actor';
  const text = name || `${word} ${id.slice(0, SHORT_ID_LENGTH)}`;
  const label = (
    <Text component="span" size={size === 'sm' ? 'sm' : 'md'}>
      {text}
    </Text>
  );
  return (
    <Group component="span" gap="xs" wrap="nowrap" display="inline-flex">
      <PersonAvatar name={name} type={type} size={size} />
      {name ? label : <Tooltip label={id}>{label}</Tooltip>}
    </Group>
  );
}
