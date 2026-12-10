import type { ReactNode } from 'react';
import classes from './components.module.css';

export interface PropertyListItem {
  label: string;
  /** The value. It can be an inline edit control. */
  value: ReactNode;
}

export interface PropertyListProps {
  items: PropertyListItem[];
}

/**
 * Metadata for a side panel in two columns: a label of 12 px (dimmed) and a value of 14 px. The
 * label column is 80 px or more, as wide as the longest label, and 120 px or less. A value wraps
 * and breaks at any character, so no text is hidden (plan 009 decisions UD29 and UD33).
 */
export function PropertyList({ items }: PropertyListProps) {
  return (
    <dl className={classes.propertyList}>
      {items.map((item, index) => (
        <div key={`${index}-${item.label}`} className={classes.propertyRow}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
