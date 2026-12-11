import { useState } from 'react';
import {
  Anchor,
  Box,
  Breadcrumbs,
  Button,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
  Tooltip,
  VisuallyHidden,
} from '@mantine/core';
import {
  DurationInput,
  formatDurationLong,
  formatListRange,
  InlineSelect,
  InlineText,
  notifyUndo,
  PageHeader,
  PersonAvatar,
  PersonLabel,
  ProblemAlert,
  PropertyList,
  RecordDetailLayout,
  TimerProgress,
  timerState,
  type InlineSelectOption,
  type Problem,
} from '@techorionai/constellation-ui-kit';

/**
 * The reference page of the record detail template (guideline section 5.8). It is also the page of
 * the integration tests E1 to E13 of issue #15. It reads two query parameters:
 * `readonly=1` removes the demo write scope, and `state=loading` or `state=error` shows the page
 * states. The demo has no auth server, so the write scope is a local value. An app uses
 * `useAuth().hasScope(...)`.
 */

const STATUS: InlineSelectOption[] = [
  { value: 'open', label: 'Open', color: 'constellation' },
  { value: 'pending', label: 'Pending', color: 'orange' },
  { value: 'resolved', label: 'Resolved', color: 'green' },
];
const PRIORITY: InlineSelectOption[] = [
  { value: 'low', label: 'Low', priorityLevel: 'low' },
  { value: 'normal', label: 'Normal', priorityLevel: 'normal' },
  { value: 'high', label: 'High', priorityLevel: 'high' },
  { value: 'urgent', label: 'Urgent', priorityLevel: 'urgent' },
];
const TEAMS: InlineSelectOption[] = [
  { value: 'support', label: 'Support' },
  { value: 'billing', label: 'Billing' },
];
// 30 synthetic people, so that the dropdown of the assignee scrolls (I10).
const PEOPLE: InlineSelectOption[] = [
  { value: 'ada', label: 'Ada Lovelace' },
  { value: 'grace', label: 'Grace Hopper' },
  ...Array.from({ length: 28 }, (_, index) => ({
    value: `agent-${index + 1}`,
    label: `Agent ${String(index + 1).padStart(2, '0')}`,
  })),
];
const ME = 'grace';
const STATUS_FAILED = 'The status was not changed. Try again.';
const PRIORITY_FAILED = 'The priority was not changed. The server did not answer. Try again.';
const PROPERTY_FAILED = 'Not changed. Try again.';
const SAVE_MS = 500;

// A fixed time, so that the activity, the timers, and the created and changed text agree.
// The last activity is the last change (8 Dec 2026, 09:15).
const NOW = new Date('2026-12-08T09:20:00').getTime();
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const ACTIVITY = [
  {
    id: 'a1',
    person: { id: 'ada', name: 'Ada Lovelace' },
    at: NOW - 2 * HOUR,
    text: 'I restarted the printer.',
  },
  { id: 'a2', person: { id: '1a2b3c4d-5e6f' }, at: NOW - HOUR, text: 'It still does not print.' },
  {
    id: 'a3',
    person: { id: 'ada', name: 'Ada Lovelace' },
    at: NOW - 5 * MINUTE,
    text: 'A technician comes today.',
  },
];
const NOTES = Array.from(
  { length: 14 },
  (_, index) =>
    `Step ${index + 1}. Check the cable, the paper tray, and the queue of the printer. Then print a test page and read the error light.`,
);
const ABSOLUTE = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

const PROBLEM: Problem = {
  type: 'about:blank',
  title: 'Service unavailable',
  status: 503,
  code: 'unavailable',
  detail: 'The record did not load.',
  requestId: 'req-record-1',
};

function wait(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, SAVE_MS));
}

interface SavedField<T> {
  value: T;
  pending: boolean;
  error: string | undefined;
  change: (next: T, title: string, message: string) => Promise<void>;
}

/** A value that saves in memory after 500 ms and shows "Undo". `failOn` makes the save fail. */
function useSavedField<T>(
  initial: T,
  failText: string,
  failOn?: T,
  failAlways = false,
): SavedField<T> {
  const [value, setValue] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  return {
    value,
    pending,
    error,
    async change(next, title, message) {
      const previous = value;
      setPending(true);
      setError(undefined);
      await wait();
      setPending(false);
      if (failAlways || (failOn !== undefined && next === failOn)) {
        setError(failText);
        return;
      }
      setValue(next);
      notifyUndo(title, message, () => setValue(previous));
    },
  };
}

function LoadingRecord() {
  return (
    <RecordDetailLayout
      sideLabel="Record details"
      header={
        <div role="status" aria-label="Loading record">
          <VisuallyHidden component="h1">Loading record</VisuallyHidden>
          <Skeleton height={16} width={160} mb="sm" />
          <Skeleton height={32} width="50%" mb="lg" />
        </div>
      }
      main={
        <div role="status" aria-label="Loading record">
          <Skeleton height={16} width={120} mb="sm" />
          <Skeleton height={60} mb="lg" />
          <Skeleton height={48} mb="sm" />
          <Skeleton height={48} mb="sm" />
          <Skeleton height={48} />
        </div>
      }
      side={
        <div role="status" aria-label="Loading record">
          <Skeleton height={36} mb="md" />
          <Skeleton height={36} mb="md" />
          <Skeleton height={36} mb="md" />
          <Skeleton height={36} />
        </div>
      }
    />
  );
}

function Crumbs({ withId }: { withId?: boolean }) {
  return (
    <Breadcrumbs>
      <Anchor href="#records" size="sm">
        Records
      </Anchor>
      {withId ? <Text size="sm">#1042</Text> : <Text size="sm">Record</Text>}
    </Breadcrumbs>
  );
}

function ErrorRecord() {
  return (
    <RecordDetailLayout
      sideLabel="Record details"
      header={
        <Box mb="lg">
          <VisuallyHidden component="h1">Record not loaded</VisuallyHidden>
          <nav aria-label="Breadcrumb">
            <Crumbs />
          </nav>
        </Box>
      }
      main={
        <ProblemAlert
          problem={PROBLEM}
          onRetry={() => window.location.assign(window.location.pathname)}
        />
      }
      side={null}
    />
  );
}

export function RecordPage() {
  const params = new URLSearchParams(window.location.search);
  const state = params.get('state');
  const canEdit = params.get('readonly') !== '1';
  if (state === 'loading') return <LoadingRecord />;
  if (state === 'error') return <ErrorRecord />;
  return <ReadyRecord canEdit={canEdit} />;
}

function ReadyRecord({ canEdit }: { canEdit: boolean }) {
  // Test switches: `failStatus=1` makes each status save fail. Selecting "Urgent" fails the
  // priority save.
  const failStatus = new URLSearchParams(window.location.search).get('failStatus') === '1';
  const status = useSavedField('open', STATUS_FAILED, undefined, failStatus);
  const priority = useSavedField('normal', PRIORITY_FAILED, 'urgent');
  const team = useSavedField<string | null>('support', PROPERTY_FAILED);
  const assignee = useSavedField<string | null>('ada', PROPERTY_FAILED);
  const [description, setDescription] = useState(
    'The printer on floor 2 does not print. The error light is on.',
  );
  const [target, setTarget] = useState<number | null>(10080);
  const [draft, setDraft] = useState<number | null>(10080);
  const [targetPending, setTargetPending] = useState(false);
  const [targetError, setTargetError] = useState<string | undefined>();
  const [targetValid, setTargetValid] = useState(true);

  const labelOf = (data: InlineSelectOption[], value: string | null) =>
    data.find((option) => option.value === value)?.label ?? 'None';

  async function commitTarget(next: number | null = draft, valid = targetValid) {
    if (!valid || next === target) return;
    const previous = target;
    setTargetPending(true);
    setTargetError(undefined);
    await wait();
    setTargetPending(false);
    setTarget(next);
    notifyUndo(
      'Response target changed',
      next === null ? 'No target.' : `Now ${formatDurationLong(next * MINUTE)}.`,
      () => {
        setTarget(previous);
        setDraft(previous);
      },
    );
  }

  const first = timerState({ dueAt: NOW + 20 * MINUTE, totalMs: 8 * HOUR, now: NOW });
  const resolution = timerState({ dueAt: NOW - 2 * HOUR, totalMs: 24 * HOUR, now: NOW });

  return (
    <RecordDetailLayout
      sideLabel="Record details"
      sideBelow="tabs"
      mainLabel="Conversation"
      mobileSummary={
        <Paper component="section" withBorder p="md" mb="md" aria-label="Summary">
          <Stack gap="md">
            <PropertyList
              items={[
                { label: 'Assignee', value: labelOf(PEOPLE, assignee.value) },
                { label: 'Team', value: labelOf(TEAMS, team.value) },
              ]}
            />
            <Divider />
            <TimerProgress label="First response" state={first} />
            <TimerProgress label="Resolution" state={resolution} />
          </Stack>
        </Paper>
      }
      header={
        <PageHeader
          title="#1042 Printer is offline"
          breadcrumbs={<Crumbs withId />}
          badges={
            <>
              <InlineSelect
                variant="badge"
                display="dot"
                label="Status"
                value={status.value}
                data={STATUS}
                canEdit={canEdit}
                pending={status.pending}
                error={status.error}
                onChange={(next) =>
                  next && status.change(next, 'Status changed', `Now ${labelOf(STATUS, next)}.`)
                }
              />
              <InlineSelect
                variant="badge"
                display="priority"
                label="Priority"
                value={priority.value}
                data={PRIORITY}
                canEdit={canEdit}
                pending={priority.pending}
                error={priority.error}
                onChange={(next) =>
                  next &&
                  priority.change(next, 'Priority changed', `Now ${labelOf(PRIORITY, next)}.`)
                }
              />
            </>
          }
          actions={
            canEdit && assignee.value !== ME ? (
              <Button
                variant="default"
                onClick={() =>
                  assignee.change(ME, 'Assignee changed', `Now ${labelOf(PEOPLE, ME)}.`)
                }
              >
                Assign to me
              </Button>
            ) : undefined
          }
        />
      }
      main={
        <Stack gap="lg">
          <InlineText
            label="Description"
            value={description}
            canEdit={canEdit}
            multiline
            emptyText="No description"
            validate={(value) => (value.trim() ? null : 'Enter a description.')}
            onSave={async (value) => {
              await wait();
              setDescription(value);
            }}
          />
          <Stack gap="sm">
            <Title order={2} size="h4">
              Service level
            </Title>
            {canEdit ? (
              <DurationInput
                label="Response target"
                value={draft}
                min={1}
                max={525600}
                pending={targetPending}
                error={targetError}
                onChange={setDraft}
                onValidityChange={setTargetValid}
                onBlur={() => void commitTarget()}
                onUnitChange={(minutes) => void commitTarget(minutes, true)}
              />
            ) : (
              <PropertyList
                items={[
                  {
                    label: 'Response target',
                    value: target === null ? 'No target' : formatDurationLong(target * MINUTE),
                  },
                ]}
              />
            )}
          </Stack>
          <Stack gap="sm">
            <Title order={2} size="h4">
              Activity
            </Title>
            {ACTIVITY.map((item) => (
              <Stack key={item.id} gap={4}>
                <Text component="div" size="sm">
                  <PersonLabel id={item.person.id} name={item.person.name} size="sm" />{' '}
                  <Tooltip label={ABSOLUTE.format(item.at)}>
                    <Text
                      component="time"
                      dateTime={new Date(item.at).toISOString()}
                      size="xs"
                      c="dimmed"
                    >
                      {`${formatDurationLong(NOW - item.at)} ago`}
                    </Text>
                  </Tooltip>
                </Text>
                <Text>{item.text}</Text>
              </Stack>
            ))}
            <Text size="sm" c="dimmed">
              {formatListRange(1, ACTIVITY.length, ACTIVITY.length)}
            </Text>
          </Stack>
          <Stack gap="sm">
            <Title order={2} size="h4">
              Troubleshooting notes
            </Title>
            {NOTES.map((note) => (
              <Text key={note}>{note}</Text>
            ))}
          </Stack>
        </Stack>
      }
      side={
        <Stack gap="md">
          <PropertyList
            items={[
              {
                label: 'Assignee',
                value: (
                  <InlineSelect
                    variant="property"
                    label="Assignee"
                    value={assignee.value}
                    data={PEOPLE}
                    canEdit={canEdit}
                    pending={assignee.pending}
                    error={assignee.error}
                    emptyText="Unassigned"
                    searchable
                    searchPlaceholder="Search people"
                    clearable
                    renderLeft={(value) => <PersonAvatar name={labelOf(PEOPLE, value)} size="sm" />}
                    onChange={(next) =>
                      assignee.change(next, 'Assignee changed', `Now ${labelOf(PEOPLE, next)}.`)
                    }
                  />
                ),
              },
              {
                label: 'Team',
                value: (
                  <InlineSelect
                    variant="property"
                    label="Team"
                    value={team.value}
                    data={TEAMS}
                    canEdit={canEdit}
                    pending={team.pending}
                    error={team.error}
                    emptyText="No team"
                    onChange={(next) =>
                      team.change(next, 'Team changed', `Now ${labelOf(TEAMS, next)}.`)
                    }
                  />
                ),
              },
            ]}
          />
          <Divider />
          <Stack gap="sm">
            <Text className="constellation-overline">SLA</Text>
            <TimerProgress label="First response" state={first} />
            <TimerProgress label="Resolution" state={resolution} />
          </Stack>
          <Divider />
          <Text size="xs" c="dimmed">
            Created 3 Dec 2026, 10:42. Changed 8 Dec 2026, 09:15.
          </Text>
        </Stack>
      }
    />
  );
}
