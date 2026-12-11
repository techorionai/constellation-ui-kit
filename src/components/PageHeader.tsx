import type { ReactNode } from 'react';
import { Group, Stack, Text, Title } from '@mantine/core';
import { InlineSelectBadgeSizeContext } from './InlineSelect';
import classes from './components.module.css';

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  /** Slot for page actions, for example a button. */
  actions?: ReactNode;
  /**
   * The breadcrumb, for example Mantine `Breadcrumbs` with the links of the app. It shows above
   * the title in a `nav` element with the name "Breadcrumb" (guideline section 5.8). The kit has
   * no router, so the app gives the link nodes.
   */
  breadcrumbs?: ReactNode;
  /**
   * Badges next to the title, for example the status and the priority of a record. Use the
   * `InlineSelect` `badge` variant for a badge that the user can change (guideline section 5.8).
   */
  badges?: ReactNode;
}

/**
 * Page title with an optional breadcrumb, badges, description, and actions slot. The title and the
 * actions are on one row. The badges are on a row of their own below the title, and the error text
 * of a failed badge is a line below all badges. Put the ID prefix of a record in the title, for
 * example "#1042 Printer is offline".
 */
export function PageHeader({ title, description, actions, breadcrumbs, badges }: PageHeaderProps) {
  return (
    <Stack gap={4} mb="lg">
      {breadcrumbs ? <nav aria-label="Breadcrumb">{breadcrumbs}</nav> : null}
      <Group
        justify="space-between"
        align="flex-start"
        wrap="nowrap"
        gap="md"
        className={classes.titleRow}
      >
        <Title order={1} style={{ flex: '1 1 auto', minWidth: 0 }}>
          {title}
        </Title>
        {actions ? (
          <Group gap="sm" wrap="nowrap" style={{ flexShrink: 0 }}>
            {actions}
          </Group>
        ) : null}
      </Group>
      {badges ? (
        <div className={classes.tagRow}>
          <InlineSelectBadgeSizeContext.Provider value="lg">
            {badges}
          </InlineSelectBadgeSizeContext.Provider>
        </div>
      ) : null}
      {description ? <Text c="dimmed">{description}</Text> : null}
    </Stack>
  );
}
