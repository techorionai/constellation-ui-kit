# Components and API errors

All components must be inside `ConstellationProvider`.

## AppLayout

Application shell (guideline section 5.1). It has a header, a navbar with links, and the main area. On a small screen the navbar folds and a burger button opens it. The component does not depend on a router.

`AppLayout` renders a skip link "Skip to main content" as the first focus stop, before the header. It shows only when it has focus. When the user activates it, the focus moves to `main` and the URL does not change, so a router sees no new location. `main` has `id="main-content"` and `tabIndex={-1}`. The package exports the id as `MAIN_CONTENT_ID`. Do not add a second skip link and do not set another `id` on `main`.

The header is 52px high (`APP_HEADER_HEIGHT`). The navbar is 220px wide. The header and the navbar have one inset of 16px, so the product mark, the navbar icons, the section labels, and the user avatar start at the same x position. The header items are in this order:

1. The `Burger`, below the `sm` breakpoint only.
2. The product mark: the `ConstellationMark` tile (28px) and the app name. `appIcon` replaces the tile. `productMark` replaces the tile and the name.
3. The `SpotlightButton`, when `withSpotlight` is `true`.
4. `headerRight`.
5. `ColorSchemeToggle`.

The navbar has the links, grouped by `section`, and the `userMenu` in its footer. The main area has the canvas background. The header, the navbar, the cards, and the panels have the surface background.

| Prop            | Type                                    | Meaning                                                                                                                     |
| --------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `appName`       | `string`                                | Name in the header.                                                                                                         |
| `navItems`      | `NavItem[]`                             | Navigation links. See "NavItem".                                                                                            |
| `renderLink`    | `(item, { rightSection }) => ReactNode` | Renders one link. Use it for a router link. Give `rightSection` to the `rightSection` prop of the link. Default: plain `a`. |
| `appIcon`       | `ReactNode`                             | The app icon in place of the `ConstellationMark` tile. Use a Tabler icon with `ICON_MD`, `ICON_STROKE`.                     |
| `productMark`   | `ReactNode`                             | The product mark and name in place of the default.                                                                          |
| `withSpotlight` | `boolean`                               | Shows the `SpotlightButton`. Default: `false`. The app must mount its own `Spotlight`.                                      |
| `headerRight`   | `ReactNode`                             | Slot for other header items, before `ColorSchemeToggle`.                                                                    |
| `userMenu`      | `ReactNode`                             | Slot in the navbar footer. Put `UserMenu` here.                                                                             |

### NavItem

| Field        | Type              | Meaning                                                                                                                          |
| ------------ | ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `label`      | `string`          | The text of the link.                                                                                                            |
| `path`       | `string`          | The target of the link.                                                                                                          |
| `icon`       | `ReactNode`       | A Tabler icon with `ICON_MD` and `ICON_STROKE`.                                                                                  |
| `section`    | `string`          | The section label. The navbar groups the items in the order of `navItems` and shows an overline label before each new `section`. |
| `count`      | `number`          | A count at the right of the link. No count shows if it is not set.                                                               |
| `countColor` | `'gray' \| 'red'` | The color of the count. Default: `gray`. Use `red` for a view of breached work. A count of 0 is gray, also with `red`.           |
| `countLabel` | `string`          | A visually hidden text after the count, for example "tickets". The accessible name of the link is then "My tickets 12 tickets".  |

The app sets `active` on its own link. In an active link, a gray count has the colors of the `light` primary variant, and the link has the rail (a 3px bar in the primary color at the left edge of the navbar). A `renderLink` with one parameter still works, but it shows no count.

```tsx
import { IconTicket } from '@tabler/icons-react';
import { ICON_MD, ICON_STROKE } from '@techorionai/constellation-ui-kit';

<AppLayout
  appName="Helpdesk"
  withSpotlight
  navItems={[
    {
      label: 'Tickets',
      path: '/tickets',
      icon: <IconTicket size={ICON_MD} stroke={ICON_STROKE} aria-hidden="true" />,
      count: 142,
      countLabel: 'tickets',
    },
  ]}
  renderLink={(item, { rightSection }) => (
    <NavLink
      component={Link}
      to={item.path}
      label={item.label}
      leftSection={item.icon}
      rightSection={rightSection}
    />
  )}
  userMenu={<UserMenu />}
>
  {children}
</AppLayout>;
```

Upgrade from `v0.6.0`: `userMenu` shows in the navbar footer, not in the header. The header is 52px high (it was 48px), and the navbar is 220px wide (it was 240px). See "Upgrade from v0.6.0" in [install.md](install.md).

### Navigation progress

`AppLayout` renders the one `NavigationProgress` of `@mantine/nprogress` for the app. Do not mount a second `NavigationProgress`. Start and complete the bar with `nprogress` of `@mantine/nprogress`, for example at a route change:

```tsx
import { nprogress } from '@mantine/nprogress';

nprogress.start();
// ...
nprogress.complete();
```

Import `@mantine/nprogress/styles.css` (see [install.md](install.md)).

## SpotlightButton

The header button that opens the Spotlight of the app (guideline sections 5.1 and 5.6). `AppLayout` shows it when `withSpotlight` is `true`. You can also use it alone.

- At the `sm` breakpoint and above, it is a `Button` with `IconSearch`, the text "Search", and the `Kbd` hint of the `mod+K` shortcut: "⌘ K" on macOS and iOS, and "Ctrl K" on other systems.
- Its `aria-keyshortcuts` is `Meta+K` on macOS and iOS, and `Control+K` on other systems.
- Below the `sm` breakpoint, it is an `ActionIcon` with `IconSearch` and the accessible name "Search".
- It calls `spotlight.open()` of `@mantine/spotlight`.

Each app mounts its own `Spotlight` with its own actions, one time, outside `AppLayout`. Without a `Spotlight`, the button does nothing. Import `@mantine/spotlight/styles.css`.

```tsx
import { Spotlight } from '@mantine/spotlight';

<>
  <Spotlight actions={actions} shortcut="mod + K" nothingFound="Nothing found" />
  <AppLayout appName="Helpdesk" withSpotlight navItems={navItems}>
    {children}
  </AppLayout>
</>;
```

## ActorBadge

Shows the actor of a change (guideline section 13.3). The `actor` prop is `{ type, id, name? }`. The badge variant and size come from the theme defaults.

| Type       | Color    | Icon               |
| ---------- | -------- | ------------------ |
| `user`     | `gray`   | `IconUser`         |
| `agent`    | `violet` | `IconRobot`        |
| `service`  | `gray`   | `IconServer`       |
| `workflow` | `gray`   | `IconRoute`        |
| Other      | `gray`   | `IconQuestionMark` |

- The icons have the size `ICON_SM` and the stroke `ICON_STROKE`.
- The label is the `name`. Without a `name`, the label is the type word and the first 8 characters of `id`, for example "User 1a2b3c4d". A tooltip then shows the full `id`.
- An unknown type does not cause an error. The label is the `name`, or "Unknown actor" when the `name` is absent or empty. The tooltip shows "Unknown actor" and the `id`.
- The badge has the role `img` and an accessible name with the type and the name or the full `id`.
- The kit does not get user names from identity. The app gives the `name`.

The three forms. The props type does not accept `forActor` and `approvedBy` together.

| Form     | Props                 | Text                            |
| -------- | --------------------- | ------------------------------- |
| Single   | `actor`               | `<actor>`                       |
| For      | `actor`, `forActor`   | `<actor> for <forActor>`        |
| Approved | `actor`, `approvedBy` | `<approvedBy> approved <actor>` |

```tsx
<ActorBadge
  actor={{ type: 'agent', id: agentId, name: 'Triage agent' }}
  forActor={{ type: 'user', id: sub, name: userName }}
/>
```

Use `forActor` when a call has a subject and an actor (`sub` and `act`). Use `approvedBy` when a user approved a call that an agent proposed.

## PageHeader

Title (`h1`, 24px), optional `description`, and an `actions` slot. The title row has the `h1` and the `actions`, with no wrap, and a minimum height of 36px, with and without `actions`, so the content below it does not move when the action goes away. At 375px, the `actions` stay on the title row. Two optional props are for a record page (guideline section 5.8):

- `breadcrumbs`: a node above the title row (the title and the `actions`), for example Mantine `Breadcrumbs` with the links of the app. The kit puts it in a `nav` element with the name "Breadcrumb". The kit has no router, so the app gives the link nodes.
- `badges`: a node on a row of its own below the title, for example the status and the priority of a record. Use `InlineSelect` with `variant="badge"` for a tag that the user can change. The tag row has a column gap of 12px and a row gap of 4px. The error text of a failed tag is a line of its own below all tags, with the full width of the row. It wraps there, so it never covers the record body.

Put the ID prefix in the title, for example "#1042 Printer is offline". The `description` shows below the tags.

## RecordDetailLayout

The record detail template of guideline section 5.8. It has a `header`, a `main` column, and a `side` panel.

```tsx
<RecordDetailLayout
  header={<PageHeader title="#1042 Printer is offline" breadcrumbs={crumbs} badges={badges} />}
  main={<Conversation />}
  side={<Properties />}
  sideLabel="Record details"
/>
```

- From the `md` breakpoint up, `main` has 8 columns and `side` has 4 columns. The `side` panel is an `aside` element with the name `sideLabel`. It is a panel with a border and the surface background in both schemes. It sticks below the header of `AppLayout` and scrolls by itself when it is higher than the viewport. The `aside` has `tabIndex={0}`, so a keyboard user can scroll it.
- `AppLayout` sets the CSS variable `--constellation-header-height` (`APP_HEADER_HEIGHT`, 52 pixels). The sticky panel uses it. Without `AppLayout`, the fallback is `0px`.
- The optional prop `mobileSummary` is a node for the `tabs` mode. Below `md`, it shows above the tab list, for example a card with the triage fields. From `md` up, it does not show.
- Below `md`, `sideBelow="stack"` (default) puts the side panel after the main column. `sideBelow="tabs"` shows two tabs. The `tabs` mode needs `mainLabel`, for example "Conversation". The name of the second tab is `sideLabel`.
- The layout has no loading state. Put `Skeleton` nodes in the three slots, so the loading page has the shape of the page.

## InlineSelect

A field that saves on change (guideline sections 5.8 and 7.8). The app owns the request. `onChange` is called at once with the new value. The app saves, and shows `notifyUndo`.

| Prop                | Meaning                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`             | The name of the field. It is the label above the value.                                                                                                                                                                                                                                                                                                                                 |
| `value`             | The selected value, or `null`.                                                                                                                                                                                                                                                                                                                                                          |
| `data`              | The options: `{ value, label, color?, priorityLevel? }`. `color` is the dot color of `display="dot"` and the badge color. It is a Mantine color name (`orange` or `orange.6`) or a CSS color (for example `#2f9e44`). `priorityLevel` (`urgent`, `high`, `normal`, `low`) is for `display="priority"`. There is no fallback level: an option with no level shows its text with no icon. |
| `onChange`          | Called with the new value. It is called with `null` only by the clear button.                                                                                                                                                                                                                                                                                                           |
| `canEdit`           | `true` when the user has the write scope. Use `useAuth().hasScope(...)`. Without it, the field shows the read view.                                                                                                                                                                                                                                                                     |
| `pending`           | `true` while the app saves. The field is read only, shows a loader, and has `aria-busy`.                                                                                                                                                                                                                                                                                                |
| `error`             | The error text of the last save. The field keeps the old value.                                                                                                                                                                                                                                                                                                                         |
| `renderValue`       | Renders a value in the read view and in the options of the `field` variant, for example with `PersonLabel`. The `badge` and `property` variants do not use it. In the `property` variant, use `renderLeft`.                                                                                                                                                                             |
| `renderLeft`        | Renders a part before the value, for example `PersonAvatar`. `field`: in the input. `property`: before the button in the read view (not in it), and before the name in each option. For a `null` value, the `property` variant shows an empty avatar (a dashed ring with a person icon) before `emptyText`.                                                                             |
| `emptyText`         | The text for a `null` value. Default "None". It is also the placeholder.                                                                                                                                                                                                                                                                                                                |
| `clearable`         | `field`: shows the clear button. `property`: adds `emptyText` as the first option. Both call `onChange(null)` once and do nothing if the value is already `null`. `badge`: no effect. Default `false`.                                                                                                                                                                                  |
| `variant`           | `field` (default), `badge`, or `property`.                                                                                                                                                                                                                                                                                                                                              |
| `display`           | Only for `variant="badge"`. `badge` (default) is a `light` badge. `dot` is a `StatusDot` with the `color` of the option. `priority` is a tag with a `PriorityLabel`.                                                                                                                                                                                                                    |
| `badgeSize`         | `sm` or `lg`. The size of the tag of the `badge` variant. The default is `lg` inside the `badges` slot of `PageHeader` and `sm` elsewhere.                                                                                                                                                                                                                                              |
| `searchable`        | `field`: the search of the Mantine `Select`. `property`: a search field at the top of the dropdown. It keeps the options whose label contains the text, with no difference between uppercase and lowercase. With no match, "No results" shows (in an element with the role `status`, outside the listbox). `badge`: no effect.                                                          |
| `searchPlaceholder` | The placeholder of the search field of the `property` variant. The default is "Search <label in lowercase>", for example "Search team". The name of the search field is always "Search <label in lowercase>".                                                                                                                                                                           |

- The read view of the `field` variant has the label above the value, with no colon. It has the same height as the edit field, so the layout does not move. The `property` variant has no label of its own. Its `PropertyList` row gives the label.
- The kit does not disable a control. A disabled control with no reason is not allowed (guideline section 7.8).
- `variant="badge"` is for the header of a record. The read view is a `Badge` with the `color` of the option. With `canEdit`, the badge is in a button with a chevron icon and the name "<label>: <value>. Change <label>". The button opens a list. The arrow keys move, `Enter` or `Space` selects or opens, and `Escape` closes the list and keeps the focus on the badge. With `error`, a small red text shows below all tags of the header (see `PageHeader`). The button has `aria-describedby` with the `id` of this text. Without `canEdit`, the plain badge has the label as visually hidden text, for example "Status: Open".
- `variant="badge"` with `display="dot"` shows a `StatusDot` (size `lg` in the header) with a chevron. The options are plain rows with the dot and the text. With `display="priority"`, the read view is a tag with the same box as `StatusDot`, with `PriorityLabel` and a chevron, and the options are `PriorityLabel` rows. A `null` value shows the tag box with `emptyText` in the dimmed color, with no dot and no icon. Without `canEdit`, the tag has no border, no background, no chevron, and no button. A failed tag has a red border (`--mantine-color-error`).
- `variant="property"` is for a value in a `PropertyList` row. The read view is a button with the role `combobox` (`aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls` while open). It shows the value and a chevron. The chevron shows on hover, on focus, and while open. On a touch screen (`(hover: none)`), the chevron always shows. The name is "<label>: <value>. Change <label in lowercase>", for example "Team: Tier 2. Change team". The control saves on change. While it saves, a 10px loader replaces the chevron, the control is read only (`aria-busy`), and it is not disabled. With `error`, a red text shows below the value. Without `canEdit`, it shows the plain value text (and the avatar of `renderLeft`), with no button.
- The option list of the `field`, `badge`, and `property` variants has a maximum height of 220px and scrolls. In the `property` variant, the search field stays above the list. The dropdown has the raised surface and a 1px control border in both color schemes.

```tsx
<InlineSelect
  variant="badge"
  label="Status"
  value={status}
  data={STATUS_OPTIONS}
  canEdit={hasScope('helpdesk:ticket:write')}
  pending={mutation.isPending}
  error={mutation.error?.message}
  onChange={(next) => save(next)}
/>
```

```tsx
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
          canEdit={hasScope('helpdesk:ticket:write')}
          searchable
          searchPlaceholder="Search people"
          clearable
          emptyText="Unassigned"
          renderLeft={(value) => <PersonAvatar name={nameOf(value)} size="sm" />}
          onChange={(next) => save(next)}
        />
      ),
    },
  ]}
/>
```

`display="dot"` and `display="priority"` for the header of a record:

```tsx
<InlineSelect variant="badge" display="dot" label="Status" value={status} data={STATUS} canEdit onChange={save} />
<InlineSelect variant="badge" display="priority" label="Priority" value={priority} data={PRIORITY} canEdit onChange={save} />
```

The example `playground/examples/record.tsx` shows all views (see [development.md](development.md)).

## InlineText

A text field with a read view and an edit view (guideline sections 5.8 and 7.8).

| Prop        | Meaning                                                                       |
| ----------- | ----------------------------------------------------------------------------- |
| `label`     | The name of the field. It is the label above the value.                       |
| `value`     | The saved text.                                                               |
| `onSave`    | `(value) => Promise<void>`. A rejection keeps the edit view open.             |
| `canEdit`   | `true` when the user has the write scope.                                     |
| `multiline` | Use a `Textarea`.                                                             |
| `validate`  | `(value) => string \| null`. A text is an error text. `onSave` is not called. |
| `emptyText` | The text for an empty value, for example "No description".                    |

- The read view shows the text and an "Edit <label>" button. The edit view has the input, "Save", and "Cancel". `Escape` cancels. After "Save" or "Cancel", the focus goes back to the "Edit" button.
- "Save" is never disabled. With no change, "Save" closes the edit view and does not call `onSave`. While `onSave` runs, "Save" shows a loader.
- When `onSave` rejects, the field stays in the edit view, keeps the new text, and shows the `message` of the error below the input. Without a message, the text is "The change was not saved. Try again." The input has `aria-invalid` and the focus.

## Notification helpers

`notifySuccess(title, message?)`, `notifyUndo(title, message, onUndo)`, and `notifyError(title, message?)` use `@mantine/notifications`, which `ConstellationProvider` mounts (guideline section 10.2).

| Helper          | Color   | Closes                                                                                                                                                   |
| --------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notifySuccess` | `green` | After 4 seconds.                                                                                                                                         |
| `notifyUndo`    | `green` | After 8 seconds. The timer stops while the notification has the pointer or the keyboard focus. It starts again when both leave. It has an "Undo" button. |
| `notifyError`   | `red`   | Never by itself.                                                                                                                                         |

A click on "Undo" calls `onUndo` one time and closes the notification. Each field that saves on change is also a path to undo with the keyboard, because the user can select the old value again.

## PersonLabel

An avatar and a name for a person in a list, a field, or a conversation (guideline section 13.10). Props: `id`, `name?`, `type?` (default `user`), and `size?` (`sm` or `md`). `PersonAvatar` is the avatar alone (props `name?`, `type?`, `size?`), for example for `InlineSelect` `renderLeft`. The avatar is gray and has the initials of the name, or the icon of the type when there is no name. With no name, the text is the type word and the first 8 characters of `id`, for example "User 1a2b3c4d", and a tooltip shows the full `id`. The avatar is `aria-hidden`. It is not a `Badge`. Use `ActorBadge` for the attribution of a change.

## PriorityLabel

`<PriorityLabel level="urgent" label="Urgent" />`. The `level` is `urgent`, `high`, `normal`, or `low`. It shows a 16px Tabler icon and a 14px text with the weight 400. Only the icon has the color of the level (red, orange, and then dimmed for `normal` and `low`). The text has the text color. All icon colors have 3:1 or more on the canvas, the surface, and the raised surface in both schemes.

## StatusDot

`<StatusDot color="green">Resolved</StatusDot>`. A `Badge` of the `dot` variant. `color` is the color of the dot, for example the result of the `statusColor()` function of the app. Only the dot has the color. The text has the text color. Props: `size` (`sm`, or `lg` for the page header of a record) and `rightSection` (for example a chevron).

## PropertyList

`<PropertyList items={[{ label: 'Team', value: 'Tier 2' }]} />`. Metadata for a side panel as a description list in two columns: a label of 12px (dimmed) and a value of 14px. The label column is 80px or more, as wide as the longest label, and 120px or less. A value wraps and breaks at any character, so no text is hidden. The label aligns with the first line of the value (padding of 4px at the top), and the value cell is 24px high or more. A `value` can be an inline edit control, for example `InlineSelect` with `variant="property"`.

## ConstellationMark

`<ConstellationMark size={28} />`. The product mark of the platform: a tile in the primary color with four white stars on an arc and a four-point lead star. The tile color is `--constellation-mark` (`constellation.7` in the light scheme and `constellation.6` in the dark scheme). The SVG has `aria-hidden`, so the app name gives the name. `AppLayout` shows it when `appIcon` and `productMark` are not set.

## timerState and TimerProgress

`timerState({ dueAt, totalMs?, now, completedAt?, stoppedAt?, breached?, pausedAt? })` returns `{ status, text, color, progress? }` (guideline section 12.5). The kit has no domain data, so the app gives `totalMs`, the total time of the target. Without `totalMs`, the helper uses only the 1 hour rule and gives no `progress`. A time value that is not a valid date throws a `RangeError`, so that bad data does not show as a state.

The inputs apply in this order: `stoppedAt`, `completedAt`, `pausedAt`, `dueAt`. The first input that applies gives the status. A target is breached if `breached` is `true`, or if the time of the status (stop, completion, pause, or `now`) is after `dueAt`. A breached target is `red` in all statuses. `due_soon` starts when 25 percent or less of `totalMs` remains, or when strictly less than 1 hour remains.

| Inputs                                     | Status      | Color    | Text                   |
| ------------------------------------------ | ----------- | -------- | ---------------------- |
| `stoppedAt`                                | `stopped`   | `gray`   | "Stopped"              |
| `stoppedAt`, breached                      | `stopped`   | `red`    | "Stopped, breached"    |
| `completedAt`                              | `completed` | `green`  | "Met"                  |
| `completedAt`, breached                    | `completed` | `red`    | "Met, breached"        |
| `pausedAt`                                 | `paused`    | `gray`   | "Paused, 2 hours left" |
| `pausedAt`, breached                       | `paused`    | `red`    | "Paused, breached"     |
| `dueAt` in the past                        | `breached`  | `red`    | "Breached 2 hours ago" |
| `dueAt`, 25% or less, or under 1 hour left | `due_soon`  | `orange` | "Due in 20 minutes"    |
| `dueAt`, other                             | `on_track`  | `gray`   | "Due in 3 hours"       |

`TimerProgress` takes a `label` and a `state` (the result of `timerState`, or `null`). It shows the label and the text on one row (the row wraps if it has no space), and a `Progress` bar below. The text has the color of the timer state: orange, red, and green use the shade 8 in light and the shade 3 in dark. Gray uses the text color. A paused or stopped timer and "No target" use the dimmed color. In dark, the bar uses the shade 3 too, so the text and the bar have one hue. The bar has `aria-label` and `aria-valuetext` with the text, so the color is also in the text. With `null`, it shows "No target" and no bar. The bar is 6px high. A met timer (completed, not breached) shows a full green bar.

## formatDurationLong and splitMinutes

`formatDurationLong(ms)` gives a duration in words with a maximum of 2 units. Each unit rounds down, and the units after the second are dropped. Examples: "less than 1 minute", "20 minutes", "1 hour", "1 day 3 hours", "7 days". `splitMinutes(minutes)` returns `{ value, unit }` with the largest unit (`days`, `hours`, or `minutes`) that divides the value with no remainder. 10080 gives 7 days, 1500 gives 25 hours, and 90 gives 90 minutes.

## DurationInput

A duration in minutes with a number input and a unit select (minutes, hours, days) in one `Fieldset` (guideline section 12.5). The user never sees raw minutes.

| Prop               | Meaning                                                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `label`            | The name of the field.                                                                                                              |
| `value`            | The duration in minutes, or `null` for no target.                                                                                   |
| `onChange`         | Called with `null` (empty) or with minutes from `min` to `max`. A value out of range does not call it.                              |
| `onBlur`           | Called when the focus leaves the number input. The app can save here.                                                               |
| `onUnitChange`     | Called after the user selects a unit, with the new minutes (or `null`). The app can save here. Not called for a value out of range. |
| `onValidityChange` | Called with `false` when the range error shows, and with `true` when it goes away. It is called only when the state changes.        |
| `min`, `max`       | The range in minutes.                                                                                                               |
| `required`         | An empty value is an error.                                                                                                         |
| `pending`, `error` | As for `InlineSelect`. The error text shows below the field.                                                                        |

- The unit is internal state. The input picks it with `splitMinutes` on mount, and when a new `value` is not the last value that it sent with `onChange`. The unit does not change while the user types.
- A value out of range shows an error text in words, for example "Enter a value from 1 minute to 365 days." The inputs have `aria-invalid` and `aria-errormessage`. The fieldset has `aria-describedby` with the error text, which has `role="alert"`. With `required`, the number input has `aria-required`. A parent with a "Save" button reads `onValidityChange`, because the parent keeps the last valid value.

## formatListRange

`formatListRange(first, count, total?)` gives the range text of a list page (guideline section 9.7). `formatListRange(1, 25, 140)` gives "1 to 25 of 140". With no `total`, it gives "26 to 50". With `count` 0, it gives an empty string.

## ColorSchemeToggle

Button that changes the color scheme between light and dark. It has an accessible name that tells the next scheme. It shows the Tabler icon `IconMoon` in the light scheme and `IconSun` in the dark scheme, with the size `ICON_MD` and `aria-hidden`. It reads the color scheme in the first render. Use it in a single-page app that renders on the client only. Server-side rendering gives a hydration mismatch.

## LoadingState

Centered loader with a visible text and `role="status"`. Prop `text` (default "Loading").

## EmptyState

Use the Mantine core `EmptyState` for a list or a page with no data. The theme sets `size: 'md'` and `align: 'center'`. Give the title a heading level with `EmptyState.Title order`.

```tsx
import { Button, EmptyState } from '@mantine/core';
import { IconInbox } from '@tabler/icons-react';
import { ICON_LG } from '@techorionai/constellation-ui-kit';

<EmptyState icon={<IconInbox size={ICON_LG} />}>
  <EmptyState.Title order={2}>No tickets</EmptyState.Title>
  <EmptyState.Description>Make a ticket to start.</EmptyState.Description>
  <EmptyState.Actions>
    <Button>New ticket</Button>
  </EmptyState.Actions>
</EmptyState>;
```

### Kit EmptyState (deprecated)

The kit export `EmptyState` is deprecated. A later minor release deletes it. It renders the core `EmptyState`.

| Prop         | Maps to                                          |
| ------------ | ------------------------------------------------ |
| `icon`       | `icon`                                           |
| `title`      | `EmptyState.Title`                               |
| `titleOrder` | `EmptyState.Title order` (2, 3, or 4, default 2) |
| `text`       | `EmptyState.Description`                         |
| `action`     | `EmptyState.Actions`                             |

## Icons

Use Tabler icons from `@tabler/icons-react`. Import each icon by name. Use the size constants of the kit. All icons have the stroke `ICON_STROKE`.

| Constant                           | Value | Use                                                                       |
| ---------------------------------- | ----- | ------------------------------------------------------------------------- |
| `ICON_XS`                          | 14    | Chevrons and selector icons                                               |
| `ICON_SM`                          | 16    | In an input, a table header, a badge, a menu item                         |
| `ICON_MD`                          | 18    | The navbar, action icons, and the input status                            |
| `ICON_LG`                          | 20    | A stat or an empty state                                                  |
| `ICON_STROKE`                      | 1.5   | The stroke of all icons                                                   |
| `ICON_XL`                          | 32    | Deprecated. The kit does not use it. A later minor release removes it.    |
| `ICON_STROKE_SM`, `ICON_STROKE_LG` | 1.5   | Deprecated. Aliases of `ICON_STROKE`. A later minor release removes them. |

`ICON_MD` and `ICON_LG` keep their meaning (medium and large), but the sizes changed from 20 and 24 to 18 and 20 in `v0.7.0`.

```tsx
import { IconPlus } from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE } from '@techorionai/constellation-ui-kit';

<Button leftSection={<IconPlus size={ICON_SM} stroke={ICON_STROKE} />}>New ticket</Button>;
```

## Data tables

Decision: use `mantine-datatable` for rows from the API with paging, sort, selection, or row expansion. Use the Mantine `Table` for fewer than 50 rows with no paging and no selection.

| Item                         | Value                                              |
| ---------------------------- | -------------------------------------------------- |
| Tested `mantine-datatable`   | `9.8.5`                                            |
| Tested Mantine               | `9.9.0`                                            |
| Peers of `mantine-datatable` | `@mantine/core`, `@mantine/hooks`, `clsx`, `react` |

The integration test A-I3 runs a `DataTable` in the consumer app (page `/table`) with the Content Security Policy of [theme.md](theme.md). It sorts two columns, goes to page 2, and runs axe in the light and the dark scheme. The test has no CSP violation, no console error, and no axe violation.

The kit does not import `mantine-datatable`. Your application installs `mantine-datatable` and `clsx` with exact versions and imports `mantine-datatable/styles.css` (see [install.md](install.md)). Spread `dataTableDefaults` on each table:

```tsx
import { DataTable } from 'mantine-datatable';
import { dataTableDefaults } from '@techorionai/constellation-ui-kit';

<DataTable {...dataTableDefaults} columns={columns} records={records} />;
```

`dataTableDefaults` is `{ withTableBorder: true, borderRadius: 'md', highlightOnHover: true, verticalSpacing: 'xs', minHeight: 150 }`. The value `verticalSpacing: 'xs'` does not change in `v0.7.0` (rows of approximately 57px with a two-line cell).

A sortable header of `mantine-datatable` has the role `button`. A click on a new column keeps the sort direction. A second click on the same column changes the direction.

## ProblemAlert

Shows a `Problem`: the title, the detail, the field errors as a list, and the request ID with a copy button. It never shows a stack or a raw body.

The optional `onRetry` prop adds a "Try again" button (guideline section 8.3). The button shows only for the status 0, 408, 429, and 500 to 599. For other statuses, for example 403 and 422, a retry gives the same error, so the button does not show.

```tsx
if (query.isError) return <ProblemAlert problem={query.error} onRetry={query.refetch} />;
```

## ConfirmAction

Button that opens a modal with a text, a "Cancel" button, and a "Continue" button.

| Prop           | Meaning                                     |
| -------------- | ------------------------------------------- |
| `label`        | Text of the button that opens the modal.    |
| `title`        | Title of the modal. Default: the label.     |
| `message`      | Text of the modal.                          |
| `onConfirm`    | Function that returns a promise or nothing. |
| `danger`       | If true, the "Continue" button is red.      |
| `confirmLabel` | Text of the "Continue" button.              |

While the promise runs, "Continue" shows a loader and the two buttons are disabled. A second click does not call `onConfirm` again. If the promise rejects with a `Problem`, the modal shows it with `ProblemAlert`. If it rejects with another value, the modal shows a general `Problem` ("Request failed") with the status 0 and no error text. The status 0 is not an HTTP status. It means that no response exists.

## NotFoundPage

Text "Page not found" and a link to the home page. Props `homePath` (default `/`) and `homeLabel`.

## ErrorBoundary

React error boundary. It shows a general message and a "Reload" button. It does not show the error text. The optional `onError` callback gets the error one time.

## Login components

These components are inside `AuthProvider`. See [login.md](login.md) for the flow, the props, and the hooks.

### LoginPage

The page for a user who is not logged in. It shows the `appName` of `AuthProvider` (the optional prop `appName` replaces it), the last login error, and a "Log in" button. It has no form field. The login steps are on the hosted pages of identity.

### UserMenu

The user button of the navbar footer and its menu. Give it to `userMenu` of `AppLayout`. The button shows a gray avatar (32px, the initials), the name (14px, weight 500), the email (12px, dimmed), and a selector icon. With no name, the first line is the email. With no email, it is the `sub`. The two lines have an ellipsis. The accessible name is the visible text and "User menu", for example "Maya Andersen maya.andersen@example.com User menu". It starts with the visible text (WCAG 2.5.3, Label in Name).

The menu opens above the button. It shows "Signed in as <email>", a link "Account security" to `<issuer>/account/security` (it opens on the identity origin), the items of the optional prop `menuItems`, a divider, and "Log out". `menuItems` is a `ReactNode` for app items. It renders nothing when no user is logged in.

### ScopeGate

Shows its children only when the user has the scopes. See "Scopes" in [login.md](login.md).

### RequireAuth

Renders its children only when `status` is `authenticated`. It shows `LoadingState` while `status` is `loading`. In all other cases it shows `LoginPage`, or the element of the `loginPage` prop of `AuthProvider`.

### AuthCallback

The component of the callback route (`redirectPath`). It checks the response, exchanges the code, deletes `code` and `state` from the address with `history.replaceState`, and calls `navigate` with the return path. For an authorization error (for example `access_denied` or `invalid_scope`), it shows the error and a "Try again" button.

## Problem, isProblem, and parseProblem

`Problem` is the type of an API error (RFC 9457). The field names follow `lib/errors.tsp` of `constellation-contracts`.

```ts
interface Problem {
  type: string;
  title: string;
  status: number;
  code: string;
  detail?: string;
  instance?: string;
  requestId?: string;
  traceId?: string;
  errors?: { field: string; code: string; message: string }[];
  missingScopes?: string[];
}
```

`isProblem(value)` is a type guard. It is true for an object with a string `title`, a number `status`, and a string `code`.

`parseProblem(response)` reads a `Response` and returns a `Problem`:

- If the content type is `application/problem+json`, or `application/json` with a string `title` and a number `status`, the result has the fields of the body that have the right type.
- A field error or a scope that has a wrong type is dropped.
- A missing or wrong `code` becomes `request_failed`. A missing or wrong `type` becomes `about:blank`.
- `status` is always the HTTP status of the response.
- In all other cases the result is `{ type: "about:blank", title: "Request failed", status, code: "request_failed" }`. It has no body text.
- The function never throws for a bad body.

```ts
const response = await fetch('/api/tickets');
if (!response.ok) {
  const problem = await parseProblem(response);
  setProblem(problem);
}
```
