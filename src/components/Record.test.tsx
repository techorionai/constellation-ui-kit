import { readFileSync } from 'node:fs';
import { DEFAULT_THEME } from '@mantine/core';
import { renderWithProviders, screen, userEvent } from '../testing';
import { AppLayout, APP_HEADER_HEIGHT } from './AppLayout';
import { PageHeader } from './PageHeader';
import { BELOW_MD_QUERY, RecordDetailLayout } from './RecordDetailLayout';
import { PersonLabel } from './PersonLabel';
import { TimerProgress } from './TimerProgress';
import { timerState } from '../time/timer';

function withBelowMd<T>(run: () => T): T {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    ...original(query),
    matches: query.includes('max-width'),
  })) as typeof window.matchMedia;
  try {
    return run();
  } finally {
    window.matchMedia = original;
  }
}

describe('PageHeader', () => {
  // #15-U1
  it('#15-U1 shows the breadcrumb before the title and the badges after it', () => {
    renderWithProviders(
      <PageHeader title="#1 Title" breadcrumbs={<a href="/">Records</a>} badges={<b>Open</b>} />,
    );
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const heading = screen.getByRole('heading', { level: 1 });
    expect(nav.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(heading.compareDocumentPosition(screen.getByText('Open'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  // U31
  it('U31 puts the h1 and the actions in one row and the badges in a row after it', () => {
    renderWithProviders(
      <PageHeader title="T" badges={<b>Open</b>} actions={<button type="button">Act</button>} />,
    );
    const titleRow = screen.getByRole('heading', { level: 1 }).parentElement!;
    expect(titleRow).toContainElement(screen.getByRole('button', { name: 'Act' }));
    const tagRow = screen.getByText('Open').parentElement!;
    expect(titleRow).not.toContainElement(tagRow);
    expect(titleRow.compareDocumentPosition(tagRow)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  // #15-U1
  it('#15-U1 keeps the old output with no new props', () => {
    const { container } = renderWithProviders(<PageHeader title="T" description="D" />);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(container.querySelector('h1')!.parentElement!.children).toHaveLength(1);
    expect(screen.getByText('D')).toBeInTheDocument();
  });
});

describe('RecordDetailLayout', () => {
  const parts = {
    header: <h1>Head</h1>,
    main: <p>Main text</p>,
    side: <p>Side text</p>,
    sideLabel: 'Record details',
  };

  // #15-U2
  it('#15-U2 shows the main column and a sticky aside with the side label', () => {
    renderWithProviders(<RecordDetailLayout {...parts} />);
    const aside = screen.getByRole('complementary', { name: 'Record details' });
    expect(aside).toHaveTextContent('Side text');
    expect(aside.className).toContain('recordSide');
    expect(aside).toHaveAttribute('tabindex', '0');
    // #15-R10: the sticky rule is in the CSS module (jsdom does not apply it, E2 checks it).
    const rule = cssRule(readCss(), '.recordSide', 'min-width: $mantine-breakpoint-md');
    expect(rule).toMatch(/position:\s*sticky/);
    expect(rule).toMatch(/top:\s*calc\(var\(--constellation-header-height, 0px\)/);
    expect(rule).toMatch(/max-height:\s*calc\(\s*100dvh/);
    expect(rule).toMatch(/overflow-y:\s*auto/);
    expect(screen.getByText('Main text')).toBeInTheDocument();
  });

  // #15-U3
  it('#15-U3 puts the aside after the main column in the stack mode', () => {
    withBelowMd(() => {
      renderWithProviders(<RecordDetailLayout {...parts} />);
      const main = screen.getByText('Main text');
      const aside = screen.getByRole('complementary');
      expect(main.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(aside).not.toHaveAttribute('tabindex');
    });
  });

  // #15-U3
  it('#15-U3 shows two tabs in the tabs mode', async () => {
    const user = userEvent.setup();
    await withBelowMd(async () => {
      renderWithProviders(
        <RecordDetailLayout {...parts} sideBelow="tabs" mainLabel="Conversation" />,
      );
      expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
        'Conversation',
        'Record details',
      ]);
      expect(screen.getByText('Main text')).toBeVisible();
      await user.click(screen.getByRole('tab', { name: 'Record details' }));
      expect(screen.getByText('Side text')).toBeVisible();
    });
  });

  // #15-U37
  it('#15-U37 uses the header height variable of AppLayout and a 0px fallback', () => {
    const { container } = renderWithProviders(
      <AppLayout appName="App" navItems={[]}>
        <RecordDetailLayout {...parts} />
      </AppLayout>,
    );
    expect(APP_HEADER_HEIGHT).toBe(52);
    const root = container.querySelector('.mantine-AppShell-root') as HTMLElement;
    expect(root.style.getPropertyValue('--constellation-header-height')).toBe('52px');
    // The sticky rule is in the CSS module. It has the `0px` fallback.
    const css = readCss();
    expect(css).toContain('var(--constellation-header-height, 0px)');
  });

  // #15-R8
  it('#15-R8 uses the md breakpoint of the theme in the CSS and in BELOW_MD_QUERY', () => {
    const md = DEFAULT_THEME.breakpoints.md;
    expect(md).toBe('62em');
    expect(BELOW_MD_QUERY).toBe('(max-width: 61.99em)');
    expect(readCss()).toContain('@media (min-width: $mantine-breakpoint-md)');
    expect(readFileSync('postcss.config.cjs', 'utf8')).toContain(
      `'mantine-breakpoint-md': '${md}'`,
    );
  });

  // #15-R7
  it('#15-R7 renders the small layout in the first render, with no tabindex on the aside', () => {
    withBelowMd(() => {
      const seen: (string | null)[] = [];
      function Probe() {
        return (
          <RecordDetailLayout
            {...parts}
            side={
              <p
                ref={(node) =>
                  void seen.push(node?.closest('aside')?.getAttribute('tabindex') ?? null)
                }
              >
                Side
              </p>
            }
          />
        );
      }
      renderWithProviders(<Probe />);
      expect(seen.every((value) => value === null)).toBe(true);
    });
  });
});

/** Gives the text of the first rule of `selector` inside the block that starts with `media`. */
function cssRule(css: string, selector: string, media: string): string {
  const start = css.indexOf(media);
  const open = css.indexOf(`${selector} {`, start);
  return css.slice(open, css.indexOf('}', open));
}

function readCss(): string {
  return readFileSync('src/components/components.module.css', 'utf8');
}

describe('PersonLabel', () => {
  // #15-U12
  it('#15-U12 shows initials and the name, or the type and a short ID', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <>
        <PersonLabel id="u-1" name="Ada Lovelace" />
        <PersonLabel id="1a2b3c4d-5e6f" />
      </>,
    );
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('AL')).toBeInTheDocument();
    const short = screen.getByText('User 1a2b3c4d');
    await user.hover(short);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('1a2b3c4d-5e6f');
    expect(container.querySelector('.mantine-Badge-root')).toBeNull();
  });

  // #15-U39
  it('#15-U39 uses the gray light avatar', () => {
    const { container } = renderWithProviders(<PersonLabel id="u-1" name="Ada Lovelace" />);
    const avatar = container.querySelector('.mantine-Avatar-root')!;
    expect(avatar).toHaveAttribute('aria-hidden', 'true');
    expect(avatar).toHaveAttribute('data-variant', 'light');
    expect(avatar.getAttribute('style')).toContain('gray');
    expect(avatar.getAttribute('style')).not.toContain('initials');
  });
});

describe('TimerProgress', () => {
  // #15-U24
  it('#15-U24 gives the text to the progress bar', () => {
    const state = timerState({
      dueAt: Date.now() + 20 * 60_000,
      totalMs: 8 * 3_600_000,
      now: Date.now(),
    });
    renderWithProviders(<TimerProgress label="First response" state={state} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-label', state.text);
    expect(bar).toHaveAttribute('aria-valuetext', state.text);
    expect(screen.getByText('First response')).toBeInTheDocument();
  });

  // #15-U28
  it('#15-U28 shows No target with no bar', () => {
    renderWithProviders(<TimerProgress label="Resolution" state={null} />);
    expect(screen.getByText('No target')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
