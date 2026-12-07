# Components and API errors

All components must be inside `ConstellationProvider`.

## AppLayout

Application shell (guideline section 5.1). It has a header, a navbar with links, and the main area. On a small screen the navbar folds and a burger button opens it. The component does not depend on a router.

`AppLayout` renders a skip link "Skip to main content" as the first focus stop, before the header. It shows only when it has focus. When the user activates it, the focus moves to `main` and the URL does not change, so a router sees no new location. `main` has `id="main-content"` and `tabIndex={-1}`. The package exports the id as `MAIN_CONTENT_ID`. Do not add a second skip link and do not set another `id` on `main`.

The header is 48px high. The header items are in this order:

1. The `Burger`, below the `sm` breakpoint only.
2. `appIcon`.
3. The app name.
4. The `SpotlightButton`, when `withSpotlight` is `true`.
5. `headerRight`.
6. `ColorSchemeToggle`.
7. `userMenu`.

| Prop            | Type                       | Meaning                                                                                        |
| --------------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| `appName`       | `string`                   | Name in the header.                                                                            |
| `navItems`      | `{ label, path, icon? }[]` | Navigation links. `icon` is a `ReactNode`. Use a Tabler icon with `ICON_SM`, `ICON_STROKE_SM`. |
| `renderLink`    | `(item) => ReactNode`      | Renders one link. Use it for a router link. Default: plain `a`.                                |
| `appIcon`       | `ReactNode`                | The app icon before the name. Use a Tabler icon with `ICON_MD`, `ICON_STROKE_SM`.              |
| `withSpotlight` | `boolean`                  | Shows the `SpotlightButton`. Default: `false`. The app must mount its own `Spotlight`.         |
| `headerRight`   | `ReactNode`                | Slot for other header items, before `ColorSchemeToggle`.                                       |
| `userMenu`      | `ReactNode`                | Slot at the end of the header. Put `UserMenu` here.                                            |

```tsx
import { IconTicket } from '@tabler/icons-react';
import { ICON_MD, ICON_STROKE_SM } from '@techorionai/constellation-ui-kit';

<AppLayout
  appName="Helpdesk"
  appIcon={<IconTicket size={ICON_MD} stroke={ICON_STROKE_SM} aria-hidden="true" />}
  withSpotlight
  navItems={[{ label: 'Tickets', path: '/tickets' }]}
  renderLink={(item) => <NavLink to={item.path}>{item.label}</NavLink>}
  userMenu={<UserMenu />}
>
  {children}
</AppLayout>;
```

Upgrade from `v0.3.0`: move `UserMenu` from `headerRight` to `userMenu`. The header height changes from 60px to 48px, so the content of each page moves up by 12px.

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

- The icons have the size `ICON_SM` and the stroke `ICON_STROKE_SM`.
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

Title (`h1`), optional `description`, and an `actions` slot.

## ColorSchemeToggle

Button that changes the color scheme between light and dark. It has an accessible name that tells the next scheme. It shows the Tabler icon `IconMoon` in the light scheme and `IconSun` in the dark scheme, with the size `ICON_MD` and `aria-hidden`. It reads the color scheme in the first render. Use it in a single-page app that renders on the client only. Server-side rendering gives a hydration mismatch.

## LoadingState

Centered loader with a visible text and `role="status"`. Prop `text` (default "Loading").

## EmptyState

Use the Mantine core `EmptyState` for a list or a page with no data. The theme sets `size: 'md'` and `align: 'center'`. Give the title a heading level with `EmptyState.Title order`.

```tsx
import { Button, EmptyState } from '@mantine/core';
import { IconInbox } from '@tabler/icons-react';
import { ICON_XL } from '@techorionai/constellation-ui-kit';

<EmptyState icon={<IconInbox size={ICON_XL} />}>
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

Use Tabler icons from `@tabler/icons-react`. Import each icon by name. Use the size constants of the kit.

| Constant         | Value | Use                                                           |
| ---------------- | ----- | ------------------------------------------------------------- |
| `ICON_SM`        | 16    | `Button` and input sections, `Menu` items, `Badge`, `NavLink` |
| `ICON_MD`        | 20    | `ActionIcon` size `md`, `Alert` icon                          |
| `ICON_LG`        | 24    | `ThemeIcon` size `lg`, notification icon                      |
| `ICON_XL`        | 32    | `EmptyState` icon                                             |
| `ICON_STROKE_SM` | 1.75  | The stroke for `ICON_SM` and `ICON_MD`                        |
| `ICON_STROKE_LG` | 1.5   | The stroke for `ICON_LG` and `ICON_XL`                        |

```tsx
import { IconPlus } from '@tabler/icons-react';
import { ICON_SM, ICON_STROKE_SM } from '@techorionai/constellation-ui-kit';

<Button leftSection={<IconPlus size={ICON_SM} stroke={ICON_STROKE_SM} />}>New ticket</Button>;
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

`dataTableDefaults` is `{ withTableBorder: true, highlightOnHover: true, verticalSpacing: 'xs', minHeight: 150 }`.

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

Avatar with the initials of the user. The accessible name of the avatar button is "<initials> User menu", for example "TU User menu". The name starts with the visible initials (WCAG 2.5.3, Label in Name). The menu shows the name and the email, a link "Account security" to `<issuer>/account/security` (it opens on the identity origin), and "Log out". It renders nothing when no user is logged in. Use it for `userMenu` of `AppLayout`.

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
