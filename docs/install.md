# Install

## Tarball URL

Each GitHub release has two files:

- `techorionai-constellation-ui-kit-<version>.tgz`
- `techorionai-constellation-ui-kit-<version>.tgz.sha256`

Use the tarball URL as the version of the package in `package.json`:

```json
"@techorionai/constellation-ui-kit": "https://github.com/techorionai/constellation-ui-kit/releases/download/v0.8.0/techorionai-constellation-ui-kit-0.8.0.tgz"
```

A public GitHub release needs no account, no token, and no registry login.

## Lock file integrity

`npm install` writes the `integrity` hash of the tarball to `package-lock.json`. `npm ci` checks the hash. If the file at the URL changes, the install fails.

## Update to a new version

1. Change the release tag and the version in the tarball URL in `package.json`.
2. Run `npm install`. This updates the `integrity` value in the lock file.
3. Run the lint, the tests, and the build of your application.

## Peer dependencies

The kit does not include React, Mantine, the icons, or `dayjs`. Your application must have one copy of each. Install each required peer with an exact version. All `@mantine/*` packages must have the same version. Use the Mantine version of the kit: `9.9.0`. Each Mantine package pins the exact version of its Mantine peers, so a different version gives an `ERESOLVE` error.

| Package                                                                        | Range     | Required |
| ------------------------------------------------------------------------------ | --------- | -------- |
| `react`, `react-dom`                                                           | `^19.2.0` | Yes      |
| `@mantine/core`, `@mantine/hooks`                                              | `^9.9.0`  | Yes      |
| `@mantine/notifications`, `@mantine/form`, `@mantine/dates`, `@mantine/modals` | `^9.9.0`  | Yes      |
| `@mantine/spotlight`, `@mantine/nprogress`                                     | `^9.9.0`  | Yes      |
| `@tabler/icons-react`                                                          | `^3.0.0`  | Yes      |
| `dayjs`                                                                        | `^1.11.0` | Yes      |
| `@mantine/charts`, `@mantine/dropzone`, `@mantine/code-highlight`              | `^9.9.0`  | No       |
| `@mantine/tiptap`, `@mantine/schedule`                                         | `^9.9.0`  | No       |
| `@testing-library/react`                                                       | `^16.0.0` | No       |
| `@testing-library/dom`                                                         | `^10.0.0` | No       |
| `@testing-library/user-event`                                                  | `^14.0.0` | No       |
| `vite`                                                                         | `>=6`     | No       |

If you do not install a required peer, npm installs it at a version that you did not select. Install an optional peer only if your application uses it. npm checks the version of an optional peer when it is installed.

- `vite` is a peer dependency only for the `@techorionai/constellation-ui-kit/vite` plugin.
- The Testing Library packages are peer dependencies only for the `@techorionai/constellation-ui-kit/testing` entry. Install them as dev dependencies.
- `mantine-datatable` is not a peer dependency. See "Data tables" in [components.md](components.md).

A new Mantine major version is a new minor version of the kit before `v1.0.0`.

## PostCSS

Install `postcss`, `postcss-preset-mantine`, and `postcss-simple-vars` as dev dependencies. Add `postcss.config.cjs` to the root of your application. The breakpoints must be the same as `theme.breakpoints`.

```js
module.exports = {
  plugins: {
    'postcss-preset-mantine': {},
    'postcss-simple-vars': {
      variables: {
        'mantine-breakpoint-xs': '36em',
        'mantine-breakpoint-sm': '48em',
        'mantine-breakpoint-md': '62em',
        'mantine-breakpoint-lg': '75em',
        'mantine-breakpoint-xl': '88em',
      },
    },
  },
};
```

Use the extension `.cjs` if `package.json` has `"type": "module"`.

## Style files

Import the style files one time, in `src/main.tsx`, in this sequence:

1. `@techorionai/constellation-ui-kit/font.css`, for the Inter font.
2. `@mantine/core/styles.css`.
3. The styles of each other Mantine package that your application uses, for example `@mantine/dates/styles.css`, `@mantine/notifications/styles.css`, `@mantine/spotlight/styles.css`, and `@mantine/nprogress/styles.css`. `AppLayout` renders the `NavigationProgress` of `@mantine/nprogress`, so each app needs `@mantine/nprogress/styles.css`. An app with `withSpotlight` needs `@mantine/spotlight/styles.css`.
4. `mantine-datatable/styles.css`, if your application uses it.
5. `@techorionai/constellation-ui-kit/styles.css`.
6. The global CSS of your application, if it has one.

```ts
import '@techorionai/constellation-ui-kit/font.css';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/nprogress/styles.css';
import 'mantine-datatable/styles.css';
import '@techorionai/constellation-ui-kit/styles.css';
```

`font.css` loads the Inter font. Import it in the entry file, before `styles.css`. If you do not import it, the system font stack shows. The kit styles must load after the Mantine styles. The kit styles change the border color of the controls and add the focus outline. Do not import `styles.css` and `styles.layer.css` of the same package.

If you use TypeScript, add `/// <reference types="vite/client" />` to a `.d.ts` file. Then TypeScript accepts the style imports.

## Upgrade from v0.7.0

1. Change the tarball URL to `v0.8.0`.
2. No API break. `InlineSelect` has the new variant `property`, the new prop `display` for the `badge` variant, the new props `searchable` and `searchPlaceholder`, and the new option field `priorityLevel`. `InlineSelectVariant`, `InlineSelectDisplay`, and `UserMenuProps` are exported.
3. `PropertyList`: the label now aligns with the first line of the value, not with its center. A value with 2 lines or more has its label at the top.
4. `PageHeader`: the `badges` are now on a row of their own below the title, and the `actions` stay on the title row. The error text of a failed badge is a line below all badges, in the flow of the page. Tests that look for the badges next to the `h1` must look in the next row.
5. `TimerProgress`: the label and the text are on one row, and the text has the color of the timer state. In dark, the bar has the shade 3 of the color.
6. The dropdown of `InlineSelect` has the raised surface and a control border. The option list scrolls at 220px.

## Upgrade from v0.6.0

1. Change the tarball URL to `v0.7.0`.
2. Import `@techorionai/constellation-ui-kit/font.css` in the entry file, before `@techorionai/constellation-ui-kit/styles.css`. No CSP change is necessary. No Vitest configuration change is necessary, because the kit JavaScript has no CSS import.
3. `UserMenu` shows in the navbar footer. Keep it in the `userMenu` prop of `AppLayout`. Tests that look for the user menu in the header (the `banner` landmark) must look in the navbar. The accessible name of the button is now the name, the email, and "User menu", for example "Maya Andersen maya.andersen@example.com User menu".
4. The header is 52px high (it was 48px). The navbar is 220px wide (it was 240px). `APP_HEADER_HEIGHT` is 52. Page padding is 32px from the `sm` breakpoint up. The main area has the canvas background and the navbar, header, cards, and panels have the surface background.
5. `renderLink` gets a second argument: `renderLink(item, { rightSection })`. Give `rightSection` to the `rightSection` prop of your `NavLink`. A `renderLink` with one parameter still works, but it shows no count. `NavItem` has the new optional fields `section`, `count`, `countColor`, and `countLabel`.
6. The icon constants changed. `ICON_MD` is 18px (it was 20px), and `ICON_LG` is 20px (it was 24px). New: `ICON_XS` (14px) and `ICON_STROKE` (1.5). `ICON_XL`, `ICON_STROKE_SM`, and `ICON_STROKE_LG` are deprecated, and a later minor release removes them.
7. The theme has a new primary color (mulberry), the Inter font, a type scale, new `gray` and `dark` tuples, and the surface variables `--constellation-*`. Remove local CSS that sets the same values, for example a surface background on a side panel, a card, or a table. Use the variables of [theme.md](theme.md) instead.
8. New parts: `PriorityLabel`, `StatusDot`, `PropertyList`, `ConstellationMark`, `UserMenu` `menuItems`, and `RecordDetailLayout` `mobileSummary`. `TimerProgress` shows a full green bar for a met timer.

## Upgrade from v0.5.0

1. Change the tarball URL to `v0.6.0`, or to `v0.8.0` and then do the steps of "Upgrade from v0.6.0" and "Upgrade from v0.7.0".
2. No breaking change. All new parts are additive. Application code and tests need no change.
3. New parts: `RecordDetailLayout`, `InlineSelect`, `InlineText`, `PersonLabel`, `TimerProgress`, `DurationInput`, `notifySuccess`, `notifyUndo`, `notifyError`, `timerState`, `formatDurationLong`, `splitMinutes`, `formatListRange`, and `APP_HEADER_HEIGHT`. `PageHeader` has the new props `breadcrumbs` and `badges`. See [components.md](components.md).
4. `AppLayout` sets the CSS variable `--constellation-header-height` on its root element.
5. You can remove local copies of a duration format, a timer state, an Undo notification, and a person label.

## Upgrade from v0.4.2

1. Change the tarball URL to `v0.5.0`.
2. No change of application code is necessary. Tests can need a change (step 3).
3. The first Tab stop of each page is now the skip link "Skip to main content". A test that expects a button as the first Tab stop must press Tab one more time.
4. The close button of a notification has the name "Close notification". A `closeButtonProps` value in an app replaces this default, so it must keep the `aria-label`.
5. Text and select inputs show a 2px focus outline. The description of a notification with a title has a higher contrast.
6. Remove local fixes for these problems, for example your own skip link, a close button name, or an input focus style.

## Upgrade from v0.4.1

1. Change the tarball URL to `v0.4.2`, or to `v0.6.0` and then do the steps of "Upgrade from v0.4.2".
2. No change of application code is necessary. Tests can need a change (step 3). The accessible name of the `UserMenu` button changes from "User menu" to "<initials> User menu", for example "TU User menu". See "UserMenu" in [components.md](components.md).
3. A test that finds the button with the full name "User menu" must use a part match, for example `getByRole('button', { name: /User menu/ })`. Playwright role queries match a part of the name by default. Testing Library queries match the full name by default.
4. Remove an axe exclusion of `[aria-label="User menu"]`. The button does not cause the `label-content-name-mismatch` violation now.

## Upgrade from v0.4.0

1. Change the tarball URL to `v0.4.1`, or to `v0.4.2`, `v0.5.0`, or `v0.6.0` and then do the steps of "Upgrade from v0.4.1" (and of "Upgrade from v0.4.2" for `v0.5.0` and later).
2. No code change is necessary. The kit calculates the variant colors so that each variant text has a contrast of 4.5:1 or more. See "Variant colors" in [theme.md](theme.md). These values change with the default theme:
   - `light` and `subtle` text: in the light scheme, the text stays shade 8 for `gray`, `green`, and `orange`. It becomes shade 9 or darker for the other colors. In the dark scheme, the text stays shade 3, but it becomes shade 2 for `violet` and `yellow`, and shade 1 for `dark`.
   - `transparent` text and the CSS variable `--mantine-color-<color>-light-color`: these were the Mantine values, shade 9 in the light scheme and shade 0 in the dark scheme. They now have the value of the `light` text. In the light scheme, the text becomes lighter (shade 8) for `gray`, `green`, and `orange`, and darker for `violet`, `indigo`, `blue`, `cyan`, `teal`, `lime`, and `yellow`. In the dark scheme, the text becomes darker (shade 3, 2, or 1).
   - `outline` text and border, and the CSS variable `--mantine-color-<color>-outline`: in the light scheme, they become darker than shade 7 for `red`, `pink`, `blue`, `cyan`, `teal`, `lime`, `yellow`, and `orange`. In the dark scheme, `dark` becomes shade 1.
   - `white` text: it becomes darker than shade 7 for `pink`, `blue`, `cyan`, `teal`, `lime`, and `yellow`.
   - `filled` background and the CSS variables `--mantine-color-<color>-filled` and `--mantine-color-<color>-filled-hover`: the background of `blue` becomes shade 8, and the background of `cyan` and `teal` becomes shade 9. The resolver gives the `filled` background, hover, and text as explicit values. They do not read the `-filled` CSS variables.
   - A virtual color (Mantine `virtualColor`) gets the values of its source color in each scheme.
   - `ConstellationProvider` sets the CSS variables of this list for each color of `theme.colors`. App CSS that reads them gets the new values.

## Upgrade from v0.3.0

1. Change the tarball URL to `v0.4.0`, or to `v0.4.1` or `v0.4.2` and then do the steps of "Upgrade from v0.4.0" (and of "Upgrade from v0.4.1" for `v0.4.2`).
2. Import `@mantine/spotlight/styles.css` and `@mantine/nprogress/styles.css` in the sequence of "Style files".
3. Move `UserMenu` from `headerRight` to the new `userMenu` prop of `AppLayout`. The header height changes from 60px to 48px.
4. Remove your own `NavigationProgress`. `AppLayout` renders it.
5. Optional: add `appIcon` and `withSpotlight` to `AppLayout`, and mount a `Spotlight`. See [components.md](components.md).
6. Use `hasScope` or `ScopeGate` for the scope checks of the UI. See "Scopes" in [login.md](login.md).

## Upgrade from v0.2.0

1. Change the tarball URL to `v0.3.0`, or to `v0.4.0` and then do the steps of "Upgrade from v0.3.0".
2. Set all `@mantine/*` packages to `9.9.0`.
3. Set `react` and `react-dom` to version `19.2.0` or a later `19.x` version. The peer range changes from `^19.0.0` to `^19.2.0`, because `@mantine/core` 9.9.0 needs React `^19.2.0`.
4. Install the new required peers with exact versions: `@mantine/form`, `@mantine/dates`, `@mantine/modals`, `@mantine/spotlight`, `@mantine/nprogress`, `@tabler/icons-react`, and `dayjs`.
5. Add the PostCSS setup. See "PostCSS".
6. Put the style imports in the sequence of "Style files".
7. Put `DatesProvider` and `ModalsProvider` in the provider tree. See "Provider tree" in [theme.md](theme.md).
8. The kit `EmptyState` is deprecated. It still works. Move to the Mantine core `EmptyState`. See "EmptyState" in [components.md](components.md).
9. The theme sets new component defaults. Remove the props that are now defaults, for example `withBorder` on `Paper` and `Card`. See "Component defaults" in [theme.md](theme.md).
10. Run `npm install`, the lint, the tests, and the build of your application.
