// The record detail example (plan 010, D16). It shows the v2 read views of `InlineSelect`:
// `display="dot"`, `display="priority"`, and `variant="property"`. Run it with:
// MOCKUP_DIR=<kit>/playground/examples npm run playground
import { useState } from 'react';
import { Divider, Stack, Text } from '@mantine/core';
import {
  InlineSelect,
  PageHeader,
  PersonAvatar,
  PropertyList,
  RecordDetailLayout,
  TimerProgress,
  timerState,
  type InlineSelectOption,
} from '@techorionai/constellation-ui-kit';

const STATUS: InlineSelectOption[] = [
  { value: 'open', label: 'Open', color: 'constellation' },
  { value: 'pending', label: 'Pending', color: 'orange' },
  { value: 'resolved', label: 'Resolved', color: 'green' },
];
const PRIORITY: InlineSelectOption[] = [
  { value: 'urgent', label: 'Urgent', priorityLevel: 'urgent' },
  { value: 'high', label: 'High', priorityLevel: 'high' },
  { value: 'normal', label: 'Normal', priorityLevel: 'normal' },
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

const NOW = new Date('2026-12-08T09:20:00').getTime();

export default function RecordExample() {
  const [status, setStatus] = useState<string | null>('open');
  const [priority, setPriority] = useState<string | null>('high');
  const [team, setTeam] = useState<string | null>('tier2');
  const [assignee, setAssignee] = useState<string | null>('maya');
  const label = (data: InlineSelectOption[], value: string | null) =>
    data.find((option) => option.value === value)?.label ?? '';
  const first = timerState({ dueAt: NOW + 40 * 60_000, totalMs: 8 * 3_600_000, now: NOW });

  return (
    <RecordDetailLayout
      sideLabel="Record details"
      header={
        <PageHeader
          title="#1142 Printer on floor 3 drops every print job"
          badges={
            <>
              <InlineSelect
                variant="badge"
                display="dot"
                label="Status"
                value={status}
                data={STATUS}
                canEdit
                onChange={setStatus}
              />
              <InlineSelect
                variant="badge"
                display="priority"
                label="Priority"
                value={priority}
                data={PRIORITY}
                canEdit
                onChange={setPriority}
              />
            </>
          }
        />
      }
      main={<Text>The conversation of the record shows here.</Text>}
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
                    value={assignee}
                    data={PEOPLE}
                    canEdit
                    searchable
                    searchPlaceholder="Search people"
                    clearable
                    emptyText="Unassigned"
                    renderLeft={(value) => <PersonAvatar name={label(PEOPLE, value)} size="sm" />}
                    onChange={setAssignee}
                  />
                ),
              },
              {
                label: 'Team',
                value: (
                  <InlineSelect
                    variant="property"
                    label="Team"
                    value={team}
                    data={TEAMS}
                    canEdit
                    emptyText="No team"
                    onChange={setTeam}
                  />
                ),
              },
            ]}
          />
          <Divider />
          <TimerProgress label="First response" state={first} />
        </Stack>
      }
    />
  );
}
