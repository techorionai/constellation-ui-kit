/**
 * Default props for `DataTable` of `mantine-datatable` (guideline sections 9.1 and 9.3).
 * Spread them on each table: `<DataTable {...dataTableDefaults} ... />`.
 * The kit does not import `mantine-datatable`. `docs/components.md` gives the tested version.
 */
export const dataTableDefaults = {
  withTableBorder: true,
  borderRadius: 'md',
  highlightOnHover: true,
  verticalSpacing: 'xs',
  minHeight: 150,
} as const;
