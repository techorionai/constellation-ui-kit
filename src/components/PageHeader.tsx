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
 * Page title with an optional breadcrumb, badges, description, and actions slot. Put the ID prefix
 * of a record in the title, for example "#1042 Printer is offline".
 */
export function PageHeader({ title, description, actions, breadcrumbs, badges }: PageHeaderProps) {
  const heading = <Title order={1}>{title}</Title>;
  return (
    <Stack gap={4} mb="lg">
      {breadcrumbs ? <nav aria-label="Breadcrumb">{breadcrumbs}</nav> : null}
      <Group justify="space-between" align="flex-start" wrap="wrap" className={classes.titleRow}>
        <Stack gap={4}>
          {badges ? (
            <Group gap="sm" wrap="wrap" align="center">
              {heading}
              <InlineSelectBadgeSizeContext.Provider value="lg">
                {badges}
              </InlineSelectBadgeSizeContext.Provider>
            </Group>
          ) : (
            heading
          )}
          {description ? <Text c="dimmed">{description}</Text> : null}
        </Stack>
        {actions ? <Group>{actions}</Group> : null}
      </Group>
    </Stack>
  );
}
