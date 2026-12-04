import { Spotlight, type SpotlightActionData } from '@mantine/spotlight';
import { IconSearch, IconTable, IconTicket } from '@tabler/icons-react';
import { ICON_MD, ICON_SM, ICON_STROKE_SM } from '@techorionai/constellation-ui-kit';

/** Integration test B-I3: the Spotlight of the app with two actions. */
export function AppSpotlight({ onAction }: { onAction: (label: string) => void }) {
  const actions: SpotlightActionData[] = [
    {
      id: 'tickets',
      label: 'Open tickets',
      description: 'Show the ticket list',
      leftSection: <IconTicket size={ICON_MD} stroke={ICON_STROKE_SM} aria-hidden="true" />,
      onClick: () => onAction('Open tickets'),
    },
    {
      id: 'table',
      label: 'Open table',
      description: 'Show the ticket table',
      leftSection: <IconTable size={ICON_MD} stroke={ICON_STROKE_SM} aria-hidden="true" />,
      onClick: () => onAction('Open table'),
    },
  ];
  return (
    <Spotlight
      actions={actions}
      shortcut="mod + K"
      nothingFound="Nothing found"
      searchProps={{
        leftSection: <IconSearch size={ICON_SM} stroke={ICON_STROKE_SM} aria-hidden="true" />,
        placeholder: 'Search',
        'aria-label': 'Search',
      }}
    />
  );
}
