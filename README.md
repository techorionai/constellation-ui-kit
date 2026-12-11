# constellation-ui-kit

The shared UI kit of the Constellation platform. It has the Mantine theme, the provider, shared React components, and the parser for API errors (RFC 9457). Applications such as the helpdesk UI use it.

## Install

The kit is not in a package registry. Each release has a tarball. Add the tarball URL to `package.json` of your application:

```json
{
  "dependencies": {
    "@techorionai/constellation-ui-kit": "https://github.com/techorionai/constellation-ui-kit/releases/download/v0.8.0/techorionai-constellation-ui-kit-0.8.0.tgz"
  }
}
```

Install the required peers with exact versions. All `@mantine/*` packages must have the same version as the kit (`9.9.0`):

```sh
npm install --save-exact react react-dom @mantine/core@9.9.0 @mantine/hooks@9.9.0 \
  @mantine/notifications@9.9.0 @mantine/form@9.9.0 @mantine/dates@9.9.0 @mantine/modals@9.9.0 \
  @mantine/spotlight@9.9.0 @mantine/nprogress@9.9.0 @tabler/icons-react dayjs
npm install --save-dev --save-exact postcss postcss-preset-mantine postcss-simple-vars
```

Then run `npm install`. npm writes the `integrity` hash to `package-lock.json`. See [docs/install.md](docs/install.md) for the peer dependencies, the PostCSS setup, and the update steps.

## Use

Import the style files one time, in the sequence of [docs/install.md](docs/install.md). Use the Vite plugin so the color scheme is set before the first paint.

```ts
// vite.config.ts
import { constellationColorScheme } from '@techorionai/constellation-ui-kit/vite';

export default defineConfig({ plugins: [react(), constellationColorScheme()] });
```

```tsx
// main.tsx
import '@techorionai/constellation-ui-kit/font.css';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/nprogress/styles.css';
import '@techorionai/constellation-ui-kit/styles.css';
import { DatesProvider } from '@mantine/dates';
import { ModalsProvider } from '@mantine/modals';
import {
  AppLayout,
  ConstellationProvider,
  constellationDatesSettings,
  PageHeader,
} from '@techorionai/constellation-ui-kit';

function App() {
  return (
    <ConstellationProvider>
      <DatesProvider settings={constellationDatesSettings}>
        <ModalsProvider>
          <AppLayout appName="Helpdesk" navItems={[{ label: 'Tickets', path: '/tickets' }]}>
            <PageHeader title="Tickets" />
          </AppLayout>
        </ModalsProvider>
      </DatesProvider>
    </ConstellationProvider>
  );
}
```

## Login

Applications log in users through the identity service. The kit has no login form. It sends the user to the hosted login of identity.

```tsx
import {
  AuthCallback,
  AuthProvider,
  RequireAuth,
  UserMenu,
} from '@techorionai/constellation-ui-kit';

<AuthProvider
  issuer="https://id.example.com"
  clientId="helpdesk-ui"
  scopes={['helpdesk:ticket:read']}
  appName="Helpdesk"
>
  <AppLayout appName="Helpdesk" navItems={[]} userMenu={<UserMenu />}>
    {/* Render AuthCallback at /auth/callback. Put protected pages in RequireAuth. */}
  </AppLayout>
</AuthProvider>;
```

See [docs/login.md](docs/login.md) for the client registration, the callback route, step-up, and logout.

## Documentation

- [Install](docs/install.md)
- [Theme, provider tree, color scheme, and Content Security Policy](docs/theme.md)
- [Login on identity](docs/login.md)
- [Components, icons, data tables, and API errors](docs/components.md)
- [Development, tests, the testing entry, and release](docs/development.md)

## License

MIT
