# Development

## Commands

| Command                    | Use                                                        |
| -------------------------- | ---------------------------------------------------------- |
| `npm ci`                   | Install the dependencies.                                  |
| `npm run lint`             | `tsc --noEmit`, ESLint, and `prettier --check`.            |
| `npm test`                 | Unit tests (Vitest, jsdom, Testing Library, `vitest-axe`). |
| `npm run build`            | Vite library build to `dist/`.                             |
| `npm run test:integration` | Integration test. See below.                               |
| `npm run playground`       | Mockup playground. See "Mockup playground".                |
| `npm run playground:shots` | Screenshots of the mockup folder. See "Mockup playground". |

The first run of the integration test needs a browser: `npx playwright install --with-deps chromium`.

## Integration test

`tests/integration/run.mjs` does these steps:

1. Packs the kit with `npm pack`. The `prepack` script builds `dist/`. The runner checks the file list of the tarball (with `dist/testing.js` and `dist/testing.d.ts`) and checks that `dist/index.js` has no URL import and no copy of React, Mantine, or `oauth4webapi`. `@tabler/icons-react` must be an external import, and no file of `dist/` may have the SVG path data of `IconSun` or `IconMoon` (A-I1). The packed `package.json` must list `oauth4webapi` with an exact version in `dependencies` (I14).
2. Installs the tarball in `testdata/consumer-app/` with `npm install --no-save`, then runs `tsc` and `vite build`. The consumer app has its own committed `package-lock.json`. It does not list the kit, so a new tarball hash does not change a committed file.
3. Runs the release pack script with a good tag and a bad tag.
4. Serves the consumer app with `vite preview`. The preview server sends the Content Security Policy of [theme.md](theme.md).
5. Runs the Playwright tests of the pages (`consumer-app.spec.ts`). The tests check the render, the color scheme at `DOMContentLoaded`, the network requests, and the CSP violations. They also check the accessibility with `@axe-core/playwright` in both schemes (color contrast included) and the burger button. The tests A-I2 to A-I4 check the keyboard focus outline, the `mantine-datatable` page `/table`, and the control border colors in both schemes. B-I3 opens the Spotlight with Ctrl+K and runs an action. B-I4 runs axe on the `ActorBadge` forms, the Spotlight button, and the `ProblemAlert` with `onRetry` in both schemes, and checks the 52px header. `consumer-app-record.spec.ts` runs the tests E1 to E13 on the page `/record` of the consumer app (the record detail template). They check the axe rules in both schemes, the sticky side panel, the layout at 375px, the keyboard paths of the in-place fields, the Undo notification (also with the keyboard focus), the read only mode (`?readonly=1`), the loading and error states (`?state=loading` and `?state=error`), the save error below a header badge, the scroll of the side panel with the keyboard, the response target with `DurationInput`, and the absolute time in a tooltip.

The consumer app uses the same Mantine version as the kit, the PostCSS setup, the CSS import sequence, and the provider tree of [theme.md](theme.md). It is the app template of the kit.

`consumer-app-theme.spec.ts` checks theme v2: the Inter font from the same origin (I2), the header height (I5), the canvas and surface backgrounds (I6), the burger (I7), the navbar counts (I11), the error and focus borders of inputs (I12), and the focus order of the shell (E2). Step 1 also checks that the tarball has `dist/font.css` and that `dist/index.js` has no CSS import. Step 2 checks that the build output has the font files as separate files, not `data:` URLs, and runs `vitest run` in the consumer app (I10). The test `src/kit.test.tsx` of the consumer app imports the kit from `node_modules` with the default Vitest configuration.

### Login tests

After step 5, the runner starts PostgreSQL (`postgres:18.7-alpine`), Valkey (`valkey/valkey:9.0.7-alpine`), and the identity image (`ghcr.io/techorionai/constellation-identity:0.6.0`) with testcontainers for Node.js. The tests need Docker. The code is in `tests/integration/identity.mjs`.

1. The runner selects a free host port and maps the identity port to it, because `IDENTITY_ISSUER` must be `http://localhost:<port>` before the start. The container gets the clients file with the public client `ui-kit-demo` (app `identity`, redirect URI `http://127.0.0.1/auth/callback`, any port). The rate limits are off, because the tests make many logins from one address.
2. The runner runs `identity setup-link` in the container and completes the setup page with Playwright. The first admin is `admin@example.com`. MFA for admins is off in this container.
3. The runner compares the server metadata of the kit with the discovery document of identity (I13). It builds the consumer app with `VITE_ISSUER` and `VITE_CLIENT_ID` into a temporary folder and serves it with `vite preview` on `127.0.0.1`. The app and identity are on different origins, as in production.
4. `playwright test login.spec` runs I1 to I9, I11, I12, B-I1, and B-I2. B-I1 and B-I2 check the granted scopes and the `ScopeGate` items of the protected page, before and after a refresh.
5. The runner stops the containers and starts a second set (own PostgreSQL, own Valkey, and own identity) with `IDENTITY_MFA__REQUIRE_FOR_ADMINS=true`. `playwright test login-mfa.spec` runs I10. It reads the TOTP secret from the `<code>` element of `/account/totp` and computes the codes with `tests/integration/totp.mjs` (RFC 6238, SHA-1, 6 digits, 30 seconds, on `node:crypto`). A unit test checks the helper with the vectors of RFC 6238 appendix B.
6. The runner stops all containers, also after a failure.

The time limit of the `integration` job is 45 minutes (`integration-timeout-minutes` in `ci.yml`). The job pulls three images and runs two identity instances. The default limit of `frontend.yml` is 30 minutes.

To run only the login tests of an existing build, use the `UI_KIT_*` variables that `run.mjs` sets for Playwright. The easier way is `npm run test:integration`.

## Mockup playground

The playground renders mockups with the real theme, so the design phase of an issue can check a page before it writes the code. It is a Vite app in `playground/`. It uses `src/` of the kit through an alias, so it needs no build. The folder of the mockups is outside the repository.

| Command                                               | Use                                                                                 |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `MOCKUP_DIR=<absolute path> npm run playground`       | Starts the playground. Each `*.tsx` file of the folder is a page at `/<file name>`. |
| `MOCKUP_DIR=<absolute path> npm run playground:shots` | Writes the screenshots to `<MOCKUP_DIR>/../shots/`.                                 |

A mockup file has a default export, a React component. It imports the kit by its package name (`@techorionai/constellation-ui-kit`, and `@techorionai/constellation-ui-kit/testing` for `TestAuthProvider`). It can import React, Mantine, and Tabler icons. The playground uses one copy of each package. It copies the provider tree and the CSS import order of the consumer app (`font.css`, the Mantine styles, and the kit styles). The pages need no router. `playground:shots` starts the playground and uses Chromium of Playwright. For each page it writes `<page>-1280-light.png`, `<page>-1280-dark.png`, `<page>-375-light.png`, and `<page>-375-dark.png` (full page), and the same names with `-viewport` (first screen). The playground is not in the package files.

The repository has the example `playground/examples/record.tsx`. It is a record detail page with the v2 read views of `InlineSelect` (`display="dot"`, `display="priority"`, and `variant="property"`). Show it with `MOCKUP_DIR=<kit>/playground/examples npm run playground`, then open `/record`. A unit test renders it, so it stays valid. A design phase can copy it as the base of a new mockup.

## Testing entry

The entry `@techorionai/constellation-ui-kit/testing` is for the unit tests of an application. The source is `src/testing/index.tsx`. The build writes `dist/testing.js` and `dist/testing.d.ts` from `src/testing.ts`. Testing Library is external in the build.

`renderWithProviders(ui, options)` renders `ui` in this tree: `ConstellationProvider env="test"`, then the `wrapper` option, then `DatesProvider` with `constellationDatesSettings`, then `ModalsProvider`. Use `wrapper` for `QueryClientProvider` and the router of the application. The other options are the render options of Testing Library. The entry also exports all functions of `@testing-library/react` and `userEvent`.

```tsx
import { renderWithProviders, screen, userEvent } from '@techorionai/constellation-ui-kit/testing';

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

renderWithProviders(<TicketsPage />, { wrapper: Wrapper });
await userEvent.setup().click(screen.getByRole('button', { name: 'New ticket' }));
```

Install `@testing-library/react`, `@testing-library/dom`, and `@testing-library/user-event` as dev dependencies of the application. The unit tests A-U9 and A-U10 of the kit test the entry.

### Test auth

A `vi.mock` of the package entry does not change the `useAuth` call inside the kit bundle. Use the `auth` option of `renderWithProviders`, or `TestAuthProvider`, to give a fixed login state to `useAuth`, `ScopeGate`, `RequireAuth`, and `UserMenu`.

| Field    | Default                                   |
| -------- | ----------------------------------------- |
| `status` | `'authenticated'`                         |
| `user`   | `{ sub: 'test-user', name: 'Test User' }` |
| `scopes` | `[]`                                      |

With `auth`, the tree puts `TestAuthProvider` inside `ModalsProvider` and around `ui`. This is the position of `AuthProvider` in guideline section 2.4. Without `auth`, the tree does not change.

The test controller makes no network call. `login`, `logout`, and `stepUp` resolve and do nothing. `getAccessToken` resolves with `'test-token'`. `hasScope` gives `false` when `status` is not `authenticated`.

```tsx
import { renderWithProviders, screen } from '@techorionai/constellation-ui-kit/testing';

renderWithProviders(<TicketActions />, { auth: { scopes: ['helpdesk:ticket:read'] } });
expect(screen.queryByRole('button', { name: 'Edit ticket' })).not.toBeInTheDocument();
expect(screen.getByText('You can only read tickets.')).toBeVisible();
```

`TestAuthProvider` takes the same fields as props. Use it in a `wrapper` when the test needs another order.

## CI

`.github/workflows/ci.yml` calls `frontend.yml` of `constellation-ci`. The workflow runs `npm ci`, lint, unit tests, and the build. The `integration` job runs the integration command.

## Release

The `release-module` skill makes a tag `vX.Y.Z` and a GitHub release. The workflow `.github/workflows/release.yml` runs when the release is published. It has two jobs:

- `build` has read access only. It checks out the tag, runs `npm ci`, lint, tests, and `node scripts/release-pack.mjs "$TAG" out/`, and stores `out/`.
- `upload` can write to the release. It checks out no code and runs no npm command. It downloads the files and runs `gh release upload`.

`scripts/release-pack.mjs <tag> <out-dir>` accepts only `vX.Y.Z` and `vX.Y.Z-rc.N`. For other tags it exits with code 1 before it changes a file. It sets the version with `npm version --no-git-tag-version`, runs `npm pack`, writes `<tarball>.sha256`, and restores `package.json` and `package-lock.json`. The version in the repository stays `0.0.0-development`.

### Release session steps

After `gh release create`, do these steps:

1. Wait for the run of `release.yml` for the tag: `gh run list --workflow release.yml --limit 1`, then `gh run watch <run-id> --exit-status`.
2. Check the assets: `gh release view <tag> --json assets`. The release must have the tarball and the `.sha256` file.
3. If the run fails because of the workflow, fix the workflow on `main` with a PR. Then run `gh run rerun <run-id>` for the same tag. Do not move or delete the tag. Do not make a new tag for an asset problem.

## Dependencies

All dependencies have exact versions. `oauth4webapi` is the only run-time dependency of the kit. The dev dependencies have each required Mantine peer at `9.9.0`. The kit does not install the optional Mantine peers, because the kit code does not use them. `postcss.config.cjs` has the PostCSS setup of [install.md](install.md). ESLint is at version 9 because `eslint-plugin-jsx-a11y` does not support ESLint 10 yet.
