# Theme

## ConstellationProvider

`ConstellationProvider` wraps `MantineProvider` with `constellationTheme` and the color scheme `auto`. It also adds `Notifications` at the position `top-right` with a limit of 5 notifications. Put it at the root of your application.

Each notification close button has the accessible name "Close notification". A `closeButtonProps` value in an app replaces this default, so it must keep the `aria-label`. The description of a notification with a title uses `--mantine-color-dimmed` (4.5:1 or more). A notification with no title keeps the Mantine text color.

```tsx
// Define the overrides one time, outside the component.
const themeOverride: MantineThemeOverride = { primaryColor: 'teal' };

<ConstellationProvider theme={themeOverride}>
  <App />
</ConstellationProvider>;
```

Give a stable object to the `theme` prop: a module constant, or a value of `useMemo`. The provider merges the overrides and calculates the variant colors one time for each `theme` object. An inline object (for example `theme={{ primaryColor: 'teal' }}`) is a new object at each render. Then the provider merges the theme and calculates the variant colors again at each render.

| Prop       | Type                    | Meaning                                                                                                                 |
| ---------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `theme`    | `MantineThemeOverride`  | Optional. The kit merges it with `constellationTheme` with `mergeThemeOverrides`. Your values win. Use a stable object. |
| `env`      | `'default'` or `'test'` | Optional. The default is `default`. Use `test` in unit tests. It turns off transitions and portals.                     |
| `children` | `ReactNode`             | The application.                                                                                                        |

The provider sets these CSS variables. Then the text has a contrast of 4.5:1 or more in the two color schemes.

| Variable                 | Light                         | Dark                          |
| ------------------------ | ----------------------------- | ----------------------------- |
| `--mantine-color-dimmed` | `var(--mantine-color-gray-7)` | `var(--mantine-color-dark-1)` |
| `--mantine-color-error`  | `var(--mantine-color-red-8)`  | `var(--mantine-color-red-3)`  |

The error color is the `danger-text` token. Mantine uses it for the error text and the error border of inputs.

## Provider tree

The kit has no provider helper for the full tree. `QueryClientProvider` of TanStack Query goes between `ConstellationProvider` and `DatesProvider`, and TanStack Query is not a peer of the kit. Put the providers in `src/App.tsx` in this sequence. The outer provider is first.

```tsx
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import {
  ConstellationProvider,
  constellationDatesSettings,
} from '@techorionai/constellation-ui-kit';

<ConstellationProvider>
  <QueryClientProvider client={queryClient}>
    <DatesProvider settings={constellationDatesSettings}>
      <ModalsProvider>
        <AuthProvider config={authConfig}>
          <BrowserRouter>
            <AppSpotlight />
            <AppLayout
              navItems={navItems}
              renderLink={renderLink}
              withSpotlight
              userMenu={<UserMenu />}
            >
              <ErrorBoundary>
                <Routes>{/* pages */}</Routes>
              </ErrorBoundary>
            </AppLayout>
          </BrowserRouter>
        </AuthProvider>
      </ModalsProvider>
    </DatesProvider>
  </QueryClientProvider>
</ConstellationProvider>;
```

- `constellationDatesSettings` is `{ locale: 'en', firstDayOfWeek: 1 }`.
- `AppLayout` renders the one `NavigationProgress` of the app. Do not add a second one. See [components.md](components.md).
- `ModalsProvider` must be inside `QueryClientProvider`. Then a modal can use queries.
- Do not add a second `MantineProvider`. Use `MantineThemeProvider` for a subtree that needs different theme values.
- For unit tests, use `renderWithProviders` of `@techorionai/constellation-ui-kit/testing`. See [development.md](development.md).

## constellationTheme

The theme follows section 3 of the UI guidelines of the platform.

| Value                    | Setting                                                                           |
| ------------------------ | --------------------------------------------------------------------------------- |
| `primaryColor`           | `constellation`, shade 7                                                          |
| `colors`                 | `constellation`, and custom `red`, `green`, and `orange` tuples                   |
| `autoContrast`           | `true`, with `luminanceThreshold` 0.3                                             |
| `variantColorResolver`   | `constellationVariantResolver`. See "Variant colors".                             |
| `defaultRadius`          | `md`                                                                              |
| `focusRing`              | `auto`                                                                            |
| `focusClassName`         | `constellation-focus`. See "Focus".                                               |
| `respectReducedMotion`   | `true`                                                                            |
| `cursorType`             | `pointer`                                                                         |
| `fontFamily`, `headings` | The system font stack. Headings have the font weight 700.                         |
| `shadows`                | `xs` to `xl`. Only floating layers use shadows. Static surfaces use `withBorder`. |
| `components`             | `constellationComponentDefaults`. See "Component defaults".                       |

In the `red`, `green`, and `orange` tuples, shades 0 to 4 are the Mantine values. Shades 5 to 9 are darker, so that white text on shade 7 has a contrast of 4.5:1 or more. Use `orange` for warnings. Do not use `yellow` for text or for a filled background.

### Variant colors

`constellationVariantResolver` calculates the text color of each variant from the WCAG 2.2 contrast ratio (success criterion 1.4.3). Each variant text has a contrast of 4.5:1 or more on its background and on its hover background. This applies in the light scheme and in the dark scheme. A fixed shade cannot pass for all colors, so the resolver calculates a value for each color of `theme.colors`.

- Variants: `filled`, `light`, `subtle`, `outline`, `transparent`, and `white`. The `gradient` and `default` variants are the Mantine result.
- Backgrounds: the backgrounds are the Mantine values. A `subtle`, `transparent`, or `outline` text must also pass on the page surfaces: `#ffffff` in the light scheme, and `#242424` and `#2e2e2e` in the dark scheme. The resolver blends a background with alpha (for example the `outline` hover) over each surface first.
- `light`, `subtle`, and `transparent`: one text value. In the light scheme, the resolver tries shade 8, shade 9, and then `darken(shade 9, n * 0.05)` with n = 1 to 20. In the dark scheme, it tries shade 3, 2, 1, 0, and then `lighten(shade 0, n * 0.05)` with n = 1 to 20. It uses the first value that passes.
- `outline`: the text and the border use the same search. The search starts at the Mantine outline shade (shade 7 in the light scheme and shade 3 in the dark scheme).
- `white`: the background is `#ffffff` in the two schemes. The text uses the light scheme search, from shade 7.
- `filled`: the background is the primary shade (shade 7) and the hover is the next shade. The text is white or black (`autoContrast`). The resolver selects the text with the primary shade of each scheme. If the text does not pass, the resolver uses the first darker background where white text passes. The hover is then 10% darker than that background. With the default theme, this changes `blue` (shade 8), `cyan` (shade 9), and `teal` (shade 9). The resolver gives the background, the hover, and the text as explicit values of one calculation. The calculation uses the `autoContrast` prop of the component, or the theme value if the prop is not set.
- If no value passes, the resolver uses the value with the highest contrast.
- A value is `var(--mantine-color-<color>-<shade>)` when it is a shade, or an `rgb()` value.
- With no color, the resolver uses the primary color. A virtual color (Mantine `virtualColor`) gets the values of its source color in each scheme. A color that is not a key of `theme.colors` (for example `red.5` or a CSS color) keeps the Mantine result.

`ConstellationProvider` sets the Mantine variant CSS variables to the same values: `--mantine-color-<color>-light-color`, `--mantine-color-<color>-outline`, `--mantine-color-<color>-filled`, and `--mantine-color-<color>-filled-hover`, for each color and each scheme. The `--mantine-primary-color-*` variables refer to them. Components and app CSS that read these variables get the same values as the resolver. The `-filled` and `-filled-hover` variables use the `autoContrast` value of the theme. Do not read a shade variable (for example `--mantine-color-blue-8`) for variant text.

The text of the `light`, `subtle`, and `transparent` variants for the semantic colors:

| Color           | Light scheme       | Dark scheme       |
| --------------- | ------------------ | ----------------- |
| `constellation` | `constellation.9`  | `constellation.3` |
| `green`         | `green.8`          | `green.3`         |
| `orange`        | `orange.8`         | `orange.3`        |
| `red`           | `red.9`            | `red.3`           |
| `gray`          | `gray.8`           | `gray.3`          |
| `violet`        | `rgb(90, 58, 186)` | `violet.2`        |

### Focus

The kit `styles.css` defines the class `constellation-focus`. Keyboard focus shows a 2px outline with `constellation.7` in the light scheme and `constellation.4` in the dark scheme. Mouse focus shows no outline. Text and select inputs (`TextInput`, `Select`, `MultiSelect`, `PasswordInput` and other inputs with the class `constellation-border-control`) show the same 2px outline with `:focus` and `:focus-within`, because a non-searchable `Select` is a readonly input and some inputs use a wrapper. Checkboxes, radios, buttons and links keep `:focus-visible`.

### Component defaults

`constellationComponentDefaults` sets these defaults. Do not repeat these props on each component.

| Component                               | Default props                                                                                                                                              |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Badge`                                 | `variant: 'light'`, `size: 'sm'`                                                                                                                           |
| `ActionIcon`                            | `variant: 'subtle'`                                                                                                                                        |
| `Card`                                  | `withBorder: true`, `padding: 'md'`                                                                                                                        |
| `Paper`                                 | `withBorder: true`, `p: 'md'`                                                                                                                              |
| `Table`                                 | `highlightOnHover: true`, `verticalSpacing: 'xs'`                                                                                                          |
| `Tooltip`                               | `withArrow: true`, `openDelay: 300`                                                                                                                        |
| `Modal`                                 | `centered: true`, `overlayProps: { backgroundOpacity: 0.55 }`                                                                                              |
| `Drawer`                                | `position: 'right'`, `size: 'lg'`                                                                                                                          |
| `Menu`                                  | `withinPortal: true`, `shadow: 'md'`                                                                                                                       |
| `Select`, `MultiSelect`, `Autocomplete` | `comboboxProps: { shadow: 'md' }`                                                                                                                          |
| `Notification`                          | `withBorder: true`, `closeButtonProps: { 'aria-label': 'Close notification' }`, and the class `constellation-notification-description` on the description. |
| `Loader`                                | `type: 'oval'`                                                                                                                                             |
| `EmptyState`                            | `size: 'md'`, `align: 'center'`                                                                                                                            |
| `Input`, `Checkbox`, `Radio`, `Switch`  | The class `constellation-border-control`. See "Control borders".                                                                                           |

### Control borders

The Mantine border of an input has a contrast of 1.5:1 on white. A control border must have 3:1 (WCAG 1.4.11). The kit gives the class `constellation-border-control` to the `input` part of `Input`, the `input` part of `Checkbox`, the `radio` part of `Radio`, and the `track` part of `Switch`. The color is `gray.6` in the light scheme and `dark.2` in the dark scheme.

- The border rule changes only the default state. The error, success, focus, checked, indeterminate, and disabled states keep the Mantine border colors. The focus state of a text or select input also shows the focus outline (see "Focus").
- For an input, the rule sets the Mantine variable `--input-bd`.
- The Mantine `Switch` track has no border. The rule draws the edge of an unchecked track with an inset shadow. The size of the track does not change.

## Color scheme script

The first paint must use the right color scheme. If it does not, the page flashes. The kit gives a static script that does this work before React renders. The script:

1. Reads the Mantine color scheme value from `localStorage`.
2. Resolves `auto` with `matchMedia('(prefers-color-scheme: dark)')`.
3. Sets `data-mantine-color-scheme` on the `html` element.
4. Catches all storage errors.

Use it in one of two ways:

- Vite plugin (recommended). Add `constellationColorScheme()` from `@techorionai/constellation-ui-kit/vite` to the Vite plugins. The plugin emits `color-scheme.js` as a build asset. It adds `<script src>` as the first element of `head`. The script has no `defer`, so it runs before the first paint.
- Static file. Copy `@techorionai/constellation-ui-kit/color-scheme.js` to your public folder. Add `<script src="/color-scheme.js"></script>` as the first element of `head`.

The kit does not use the inline `ColorSchemeScript` of Mantine. An inline script needs `script-src 'unsafe-inline'`.

## Fonts and icons

The theme uses the system font stack. The kit loads no web font and calls no CDN. This follows the rule that the platform sends traffic only to services that the admin configures.

The kit uses Tabler icons from `@tabler/icons-react`. The icons are a peer dependency, so the application bundle has one copy. Components take icons as `ReactNode` props. See "Icons" in [components.md](components.md) for the size constants.

## Content Security Policy

The kit works with this policy:

```txt
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

Scripts have no `unsafe-inline` and no `unsafe-eval`.

`style-src` has `'unsafe-inline'` for this reason: `MantineProvider` adds `<style>` elements with the theme CSS variables at run time. Mantine components also set inline `style` attributes with CSS variables. A nonce does not cover `style` attributes. Thus `'unsafe-inline'` is necessary for styles. Inline scripts are the main risk of cross-site scripting, and the policy blocks them.

An application that uses the login adds `connect-src 'self' <issuer>`, so the kit can call the token, revoke, and userinfo endpoints of identity. See [login.md](login.md).

The integration test of the kit runs a consumer application with this policy and checks that the page has zero violations.
