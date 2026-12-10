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
  NavLink,
  Notification,
  Paper,
  Radio,
  Select,
  Switch,
  Table,
  ThemeIcon,
  Tooltip,
  type MantineThemeComponents,
} from '@mantine/core';

/** The class of `global.css` that gives a control the `border-control` color. */
export const BORDER_CONTROL_CLASS = 'constellation-border-control';

/** The class of `global.css` that gives the notification description a passing text color. */
export const NOTIFICATION_DESCRIPTION_CLASS = 'constellation-notification-description';

/** The class of `global.css` that gives a Paper or a Card the surface background. */
export const SURFACE_CLASS = 'constellation-surface';

/** The class of `global.css` for a Card: the surface and the base edge (plan 009 decision ID4). */
export const CARD_CLASS = 'constellation-card';

/**
 * The sizes of a Badge (plan 009 decision UD2). `sm` is 20 px high with 12 px text. `lg` is 28 px
 * high with 14 px text and is only for the page header (decision UD9).
 */
const badgeVars = (_theme: unknown, props: { size?: unknown }) => {
  if (props.size === 'sm') {
    return {
      root: { '--badge-height': '20px', '--badge-fz': '12px', '--badge-padding-x': '8px' },
    };
  }
  if (props.size === 'lg') {
    return {
      root: { '--badge-height': '28px', '--badge-fz': '14px', '--badge-padding-x': '12px' },
    };
  }
  return { root: {} };
};

/** Component defaults of guideline section 3.7. Apps must not repeat these props. */
export const constellationComponentDefaults: MantineThemeComponents = {
  Badge: Badge.extend({
    defaultProps: { variant: 'light', size: 'sm', radius: 'sm', tt: 'none', fw: 500 },
    vars: badgeVars,
  }),
  ActionIcon: ActionIcon.extend({ defaultProps: { variant: 'subtle' } }),
  Card: Card.extend({
    defaultProps: { withBorder: true, padding: 'md' },
    classNames: { root: CARD_CLASS },
  }),
  Paper: Paper.extend({
    defaultProps: { withBorder: true, p: 'md' },
    classNames: { root: SURFACE_CLASS },
  }),
  NavLink: NavLink.extend({ defaultProps: { variant: 'light' } }),
  ThemeIcon: ThemeIcon.extend({ defaultProps: { variant: 'default', radius: 'md' } }),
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
  Checkbox: Checkbox.extend({
    defaultProps: { radius: 'sm' },
    classNames: { input: BORDER_CONTROL_CLASS },
  }),
  Radio: Radio.extend({ classNames: { radio: BORDER_CONTROL_CLASS } }),
  Switch: Switch.extend({ classNames: { track: BORDER_CONTROL_CLASS } }),
};
