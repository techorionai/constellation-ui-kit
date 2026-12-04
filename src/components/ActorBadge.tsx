import type { ReactNode } from 'react';
import { Badge, Group, Text, Tooltip } from '@mantine/core';
import {
  IconQuestionMark,
  IconRobot,
  IconRoute,
  IconServer,
  IconUser,
  type Icon,
} from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE_SM } from '../icons';

/** The known actor types of the platform. The API types are open, so other strings can come. */
export type ActorType = 'user' | 'agent' | 'service' | 'workflow';

/** The principal that did a change (VISION sections 6.1 and 7). */
export interface Actor {
  type: ActorType | (string & {});
  id: string;
  /** The name that the app knows. Without it, the badge shows the type and a short ID. */
  name?: string;
}

interface ActorBadgeBase {
  /** The principal that acts. */
  actor: Actor;
}

/**
 * The props of `ActorBadge`. Give one of `forActor` and `approvedBy`, or none. The type does not
 * accept the two props together.
 */
export type ActorBadgeProps = ActorBadgeBase &
  (
    | {
        /** The subject of the call (`sub`). The badge shows "<actor> for <forActor>". */
        forActor?: Actor;
        approvedBy?: never;
      }
    | {
        forActor?: never;
        /** The user that approved the call. The badge shows "<approvedBy> approved <actor>". */
        approvedBy?: Actor;
      }
  );

interface ActorStyle {
  word: string;
  color: string;
  icon: Icon;
}

/** The colors and icons of guideline section 13.3. Only the agent uses `violet`. */
const STYLES: Record<ActorType, ActorStyle> = {
  user: { word: 'User', color: 'gray', icon: IconUser },
  agent: { word: 'Agent', color: 'violet', icon: IconRobot },
  service: { word: 'Service', color: 'gray', icon: IconServer },
  workflow: { word: 'Workflow', color: 'gray', icon: IconRoute },
};

const UNKNOWN = 'Unknown actor';
/** The number of ID characters in the label when the actor has no name. */
const SHORT_ID_LENGTH = 8;

function styleOf(type: string): ActorStyle | undefined {
  return Object.hasOwn(STYLES, type) ? STYLES[type as ActorType] : undefined;
}

function SingleBadge({ actor }: { actor: Actor }) {
  const style = styleOf(actor.type);
  const Icon = style?.icon ?? IconQuestionMark;
  let label: string;
  let ariaLabel: string;
  let tooltip: ReactNode = null;
  if (!style) {
    label = actor.name || UNKNOWN;
    ariaLabel = `${UNKNOWN} ${actor.name || actor.id}`;
    tooltip = `${UNKNOWN}: ${actor.id}`;
  } else if (actor.name) {
    label = actor.name;
    ariaLabel = `${style.word} ${actor.name}`;
  } else {
    label = `${style.word} ${actor.id.slice(0, SHORT_ID_LENGTH)}`;
    ariaLabel = `${style.word} ${actor.id}`;
    tooltip = actor.id;
  }
  const badge = (
    <Badge
      component="span"
      color={style?.color ?? 'gray'}
      leftSection={<Icon size={ICON_SM} stroke={ICON_STROKE_SM} aria-hidden="true" />}
      role="img"
      aria-label={ariaLabel}
      data-actor-type={style ? actor.type : 'unknown'}
    >
      {label}
    </Badge>
  );
  return tooltip ? <Tooltip label={tooltip}>{badge}</Tooltip> : badge;
}

/**
 * Shows the actor of a change (guideline section 13.3). With `forActor`, it shows the actor, the
 * word "for", and the subject. With `approvedBy`, it shows the user, the word "approved", and the
 * actor.
 */
export function ActorBadge({ actor, forActor, approvedBy }: ActorBadgeProps) {
  if (!forActor && !approvedBy) return <SingleBadge actor={actor} />;
  const [first, word, second] = forActor
    ? [actor, 'for', forActor]
    : [approvedBy as Actor, 'approved', actor];
  return (
    <Group component="span" gap="xs" wrap="nowrap" display="inline-flex">
      <SingleBadge actor={first} />
      <Text component="span" size="sm">
        {word}
      </Text>
      <SingleBadge actor={second} />
    </Group>
  );
}
