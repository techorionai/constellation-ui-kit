import type { ReactNode } from 'react';
import { Grid, Tabs } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { FOCUS_CLASS } from '../theme/theme';
import classes from './components.module.css';

/** The media query below the `md` breakpoint of the theme (62em). The CSS module uses the same value. */
export const BELOW_MD_QUERY = '(max-width: 61.99em)';

interface RecordDetailLayoutBase {
  /** The page header. Normally a `PageHeader` with `breadcrumbs` and `badges`. */
  header: ReactNode;
  /** The main column, for example the description and the activity. */
  main: ReactNode;
  /** The side panel, for example the properties and the timers. */
  side: ReactNode;
  /** The accessible name of the side panel, for example "Record details". */
  sideLabel: string;
  /**
   * A summary node for the `tabs` mode below `md`, for example a triage card. It shows above the
   * tab list. From `md` up, it does not show.
   */
  mobileSummary?: ReactNode;
}

export type RecordDetailLayoutProps = RecordDetailLayoutBase &
  (
    | {
        /** Below `md`, the side panel comes after the main column. This is the default. */
        sideBelow?: 'stack';
        mainLabel?: never;
      }
    | {
        /** Below `md`, the layout shows two tabs. */
        sideBelow: 'tabs';
        /** The name of the main tab, for example "Conversation". */
        mainLabel: string;
      }
  );

/**
 * The record detail template of guideline section 5.8: a header, a main column, and a side panel.
 * From `md` up, the side panel sticks below the header of `AppLayout` and scrolls by itself when
 * it is higher than the viewport. Below `md`, it comes after the main column (`stack`), or the
 * layout shows two tabs (`tabs`).
 */
export function RecordDetailLayout(props: RecordDetailLayoutProps) {
  const { header, main, side, sideLabel } = props;
  // Read the query in the first render, so that a small screen does not render the large layout.
  const belowMd = useMediaQuery(BELOW_MD_QUERY, false, { getInitialValueInEffect: false });
  if (props.sideBelow === 'tabs' && belowMd) {
    return (
      <>
        {header}
        {props.mobileSummary}
        <Tabs defaultValue="main" keepMounted>
          <Tabs.List mb="md">
            <Tabs.Tab value="main">{props.mainLabel}</Tabs.Tab>
            <Tabs.Tab value="side">{sideLabel}</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="main">{main}</Tabs.Panel>
          <Tabs.Panel value="side">
            <aside aria-label={sideLabel}>{side}</aside>
          </Tabs.Panel>
        </Tabs>
      </>
    );
  }
  return (
    <>
      {header}
      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 8 }} miw={0}>
          {main}
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }} miw={0}>
          <aside
            aria-label={sideLabel}
            className={`${classes.recordSide} ${FOCUS_CLASS}`}
            // The aside scrolls from `md` up. A keyboard user must reach it (WCAG 2.1.1).
            tabIndex={belowMd ? undefined : 0}
          >
            {side}
          </aside>
        </Grid.Col>
      </Grid>
    </>
  );
}
