import { render, screen } from '@testing-library/react';
import {
  Checkbox,
  defaultVariantColorsResolver,
  Radio,
  Switch,
  TextInput,
  useMantineEnv,
  useMantineTheme,
  type MantineTheme,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { act } from 'react';
import { ConstellationProvider } from './ConstellationProvider';
import { constellationTheme } from './theme';
import { constellationVariantResolver } from './variantResolver';
import { renderWithProvider } from '../test/render';
import { mergeMantineTheme, DEFAULT_THEME } from '@mantine/core';

const theme: MantineTheme = mergeMantineTheme(DEFAULT_THEME, constellationTheme);

function defaults(name: string): Record<string, unknown> {
  return (theme.components[name]?.defaultProps ?? {}) as Record<string, unknown>;
}

describe('constellationTheme', () => {
  // A-U1
  it('A-U1 has the colors and the values of guideline section 3.1', () => {
    let read: MantineTheme | undefined;
    function Probe() {
      read = useMantineTheme();
      return null;
    }
    render(
      <ConstellationProvider>
        <Probe />
      </ConstellationProvider>,
    );
    expect(read?.colors.red[7]).toBe('#e31212');
    expect(read?.colors.green[7]).toBe('#288238');
    expect(read?.colors.orange[7]).toBe('#bf5005');
    expect(read?.autoContrast).toBe(true);
    expect(read?.luminanceThreshold).toBe(0.3);
    expect(read?.respectReducedMotion).toBe(true);
    expect(read?.cursorType).toBe('pointer');
    expect(read?.focusClassName).toBe('constellation-focus');
    expect(read?.headings.fontWeight).toBe('700');
    expect(read?.shadows).toEqual({
      xs: '0 1px 2px rgba(0, 0, 0, 0.06)',
      sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
      md: '0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06)',
      lg: '0 12px 28px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.06)',
      xl: '0 24px 48px rgba(0, 0, 0, 0.16)',
    });
    expect(read?.variantColorResolver).toBe(constellationVariantResolver);
  });

  // A-U4
  it('A-U4 has the component defaults of guideline section 3.7', () => {
    expect(defaults('Badge')).toEqual({ variant: 'light', size: 'sm' });
    expect(defaults('ActionIcon')).toEqual({ variant: 'subtle' });
    expect(defaults('Card')).toEqual({ withBorder: true, padding: 'md' });
    expect(defaults('Paper')).toEqual({ withBorder: true, p: 'md' });
    expect(defaults('Table')).toEqual({ highlightOnHover: true, verticalSpacing: 'xs' });
    expect(defaults('Tooltip')).toEqual({ withArrow: true, openDelay: 300 });
    expect(defaults('Modal')).toEqual({
      centered: true,
      overlayProps: { backgroundOpacity: 0.55 },
    });
    expect(defaults('Drawer')).toEqual({ position: 'right', size: 'lg' });
    expect(defaults('Menu')).toEqual({ withinPortal: true, shadow: 'md' });
    for (const name of ['Select', 'MultiSelect', 'Autocomplete']) {
      expect(defaults(name)).toEqual({ comboboxProps: { shadow: 'md' } });
    }
    expect(defaults('Notification')).toEqual({ withBorder: true });
    expect(defaults('Loader')).toEqual({ type: 'oval' });
    expect(defaults('EmptyState')).toEqual({ size: 'md', align: 'center' });
  });

  // A-U5
  it('A-U5 puts the border-control class on the input parts', () => {
    renderWithProvider(
      <>
        <TextInput label="Name" />
        <Checkbox label="Agree" />
        <Radio label="One" />
        <Switch label="On" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveClass(
      'constellation-border-control',
    );
    expect(screen.getByRole('checkbox', { name: 'Agree' })).toHaveClass(
      'constellation-border-control',
    );
    expect(screen.getByRole('radio', { name: 'One' })).toHaveClass('constellation-border-control');
    const track = document.querySelector('.mantine-Switch-track');
    expect(track).toHaveClass('constellation-border-control');
  });
});

describe('constellationVariantResolver', () => {
  const input = { theme, gradient: undefined, autoContrast: undefined } as const;

  // A-U2
  it('A-U2 gives a darker text for the light variant and keeps the background', () => {
    const result = constellationVariantResolver({ ...input, variant: 'light', color: 'red' });
    const base = defaultVariantColorsResolver({ ...input, variant: 'light', color: 'red' });
    expect(result.color).toBe('light-dark(var(--mantine-color-red-8), var(--mantine-color-red-3))');
    expect(result.background).toBe(base.background);
    expect(result.hover).toBe(base.hover);
  });

  // A-U3
  it('A-U3 does not change the filled variant', () => {
    const result = constellationVariantResolver({ ...input, variant: 'filled', color: 'red' });
    expect(result).toEqual(
      defaultVariantColorsResolver({ ...input, variant: 'filled', color: 'red' }),
    );
  });

  // A-U14
  it('A-U14 changes the subtle variant and uses the primary color with no color', () => {
    const subtle = constellationVariantResolver({ ...input, variant: 'subtle', color: 'red' });
    expect(subtle.color).toBe('light-dark(var(--mantine-color-red-8), var(--mantine-color-red-3))');
    const noColor = constellationVariantResolver({
      ...input,
      variant: 'light',
      color: undefined as unknown as string,
    });
    expect(noColor.color).toBe(
      'light-dark(var(--mantine-color-constellation-8), var(--mantine-color-constellation-3))',
    );
    const shade = constellationVariantResolver({ ...input, variant: 'light', color: 'red.5' });
    expect(shade).toEqual(
      defaultVariantColorsResolver({ ...input, variant: 'light', color: 'red.5' }),
    );
  });
});

describe('ConstellationProvider props', () => {
  // A-U11
  it('A-U11 passes env="test" to MantineProvider', () => {
    let env: string | undefined;
    function Probe() {
      env = useMantineEnv();
      return null;
    }
    render(
      <ConstellationProvider env="test">
        <Probe />
      </ConstellationProvider>,
    );
    expect(env).toBe('test');
  });

  // A-U13
  it('A-U13 shows notifications at the top right with a limit of 5', () => {
    render(<ConstellationProvider env="test" />);
    act(() => {
      for (let i = 1; i <= 7; i += 1) {
        notifications.show({ message: `Message ${i}`, autoClose: false });
      }
    });
    const container = document.querySelector('[data-position="top-right"]');
    expect(container).not.toBeNull();
    expect(container?.querySelectorAll('.mantine-Notification-root')).toHaveLength(5);
    act(() => notifications.clean());
  });
});
