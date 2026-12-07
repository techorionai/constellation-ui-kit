import {
  ActionIcon,
  Autocomplete,
  Badge,
  Card,
  Checkbox,
  Drawer,
  EmptyState,
  Input,
  Loader,
  Menu,
  Modal,
  MultiSelect,
  Notification,
  Paper,
  Radio,
  Select,
  Switch,
  Table,
  Tooltip,
  type MantineThemeComponents,
} from '@mantine/core';

/** The class of `global.css` that gives a control the `border-control` color. */
export const BORDER_CONTROL_CLASS = 'constellation-border-control';

/** The class of `global.css` that gives the notification description a passing text color. */
export const NOTIFICATION_DESCRIPTION_CLASS = 'constellation-notification-description';

/** Component defaults of guideline section 3.7. Apps must not repeat these props. */
export const constellationComponentDefaults: MantineThemeComponents = {
  Badge: Badge.extend({ defaultProps: { variant: 'light', size: 'sm' } }),
  ActionIcon: ActionIcon.extend({ defaultProps: { variant: 'subtle' } }),
  Card: Card.extend({ defaultProps: { withBorder: true, padding: 'md' } }),
  Paper: Paper.extend({ defaultProps: { withBorder: true, p: 'md' } }),
  Table: Table.extend({ defaultProps: { highlightOnHover: true, verticalSpacing: 'xs' } }),
  Tooltip: Tooltip.extend({ defaultProps: { withArrow: true, openDelay: 300 } }),
  Modal: Modal.extend({
    defaultProps: { centered: true, overlayProps: { backgroundOpacity: 0.55 } },
  }),
  Drawer: Drawer.extend({ defaultProps: { position: 'right', size: 'lg' } }),
  Menu: Menu.extend({ defaultProps: { withinPortal: true, shadow: 'md' } }),
  Select: Select.extend({ defaultProps: { comboboxProps: { shadow: 'md' } } }),
  MultiSelect: MultiSelect.extend({ defaultProps: { comboboxProps: { shadow: 'md' } } }),
  Autocomplete: Autocomplete.extend({ defaultProps: { comboboxProps: { shadow: 'md' } } }),
  Notification: Notification.extend({
    defaultProps: { withBorder: true, closeButtonProps: { 'aria-label': 'Close notification' } },
    classNames: { description: NOTIFICATION_DESCRIPTION_CLASS },
  }),
  Loader: Loader.extend({ defaultProps: { type: 'oval' } }),
  EmptyState: EmptyState.extend({ defaultProps: { size: 'md', align: 'center' } }),
  Input: Input.extend({ classNames: { input: BORDER_CONTROL_CLASS } }),
  Checkbox: Checkbox.extend({ classNames: { input: BORDER_CONTROL_CLASS } }),
  Radio: Radio.extend({ classNames: { radio: BORDER_CONTROL_CLASS } }),
  Switch: Switch.extend({ classNames: { track: BORDER_CONTROL_CLASS } }),
};
