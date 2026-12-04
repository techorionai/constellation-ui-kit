import { renderWithProviders, screen, userEvent } from '../testing';
import { ActorBadge, type Actor } from './ActorBadge';

const cases: [Actor['type'], string, string][] = [
  ['user', 'gray', 'tabler-icon-user'],
  ['agent', 'violet', 'tabler-icon-robot'],
  ['service', 'gray', 'tabler-icon-server'],
  ['workflow', 'gray', 'tabler-icon-route'],
];

describe('ActorBadge', () => {
  // B-U8
  it.each(cases)('B-U8 shows the %s type with its color and icon', (type, color, iconClass) => {
    renderWithProviders(<ActorBadge actor={{ type, id: 'id-1', name: 'Name 1' }} />);
    const badge = screen.getByRole('img');
    expect(badge).toHaveTextContent('Name 1');
    expect(badge).toHaveAttribute('data-actor-type', type);
    expect(badge.getAttribute('aria-label')).toMatch(/Name 1$/);
    const bg = badge.style.getPropertyValue('--badge-bg');
    expect(bg).toContain(color);
    // Only the agent badge uses violet.
    if (type !== 'agent') expect(bg).not.toContain('violet');
    const icon = badge.querySelector('svg')!;
    expect(icon).toHaveClass(iconClass);
    expect(icon).toHaveAttribute('width', '16');
    expect(icon).toHaveAttribute('stroke-width', '1.75');
  });

  // B-U9
  it('B-U9 shows the type and a short ID with no name, and the full ID in the tooltip', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ActorBadge actor={{ type: 'user', id: '1a2b3c4d-5e6f' }} />);
    const badge = screen.getByRole('img', { name: 'User 1a2b3c4d-5e6f' });
    expect(badge).toHaveTextContent('User 1a2b3c4d');
    expect(badge).not.toHaveTextContent('5e6f');
    await user.hover(badge);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('1a2b3c4d-5e6f');
  });

  // B-U10
  it('B-U10 shows the for form and the approved form in order', () => {
    const agent: Actor = { type: 'agent', id: 'a-1', name: 'agent' };
    const person: Actor = { type: 'user', id: 'u-1', name: 'user' };
    const textOf = (word: string) =>
      [...screen.getByText(word).parentElement!.children].map((item) => item.textContent).join(' ');
    const { unmount } = renderWithProviders(<ActorBadge actor={agent} forActor={person} />);
    expect(textOf('for')).toBe('agent for user');
    unmount();
    renderWithProviders(<ActorBadge actor={agent} approvedBy={person} />);
    expect(textOf('approved')).toBe('user approved agent');
  });

  // B-U11
  it('B-U11 shows an unknown type with gray, a question mark, and a tooltip', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <ActorBadge actor={{ type: 'robot', id: 'r-123456789' }} />
        <ActorBadge actor={{ type: 'robot', id: 'r-2', name: 'R2' }} />
      </>,
    );
    const [noName, named] = screen.getAllByRole('img');
    for (const badge of [noName!, named!]) {
      expect(badge.style.getPropertyValue('--badge-bg')).toContain('gray');
      expect(badge.querySelector('svg')).toHaveClass('tabler-icon-question-mark');
      expect(badge).toHaveAttribute('data-actor-type', 'unknown');
    }
    expect(noName).toHaveTextContent('Unknown actor');
    expect(named).toHaveTextContent('R2');
    await user.hover(noName!);
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('Unknown actor');
    expect(tooltip).toHaveTextContent('r-123456789');
  });

  // Review finding R6 of PR #8.
  it('shows the unknown label and the ID for an unknown type with an empty name', () => {
    renderWithProviders(<ActorBadge actor={{ type: 'robot', id: 'r-3', name: '' }} />);
    const badge = screen.getByRole('img', { name: 'Unknown actor r-3' });
    expect(badge).toHaveTextContent('Unknown actor');
  });

  // Review finding R5 of PR #8. `tsc` in `npm run lint` checks the type error.
  it('does not accept forActor and approvedBy together', () => {
    const agent: Actor = { type: 'agent', id: 'a-1', name: 'agent' };
    const person: Actor = { type: 'user', id: 'u-1', name: 'user' };
    // @ts-expect-error The props accept one of forActor and approvedBy.
    const element = <ActorBadge actor={agent} forActor={person} approvedBy={person} />;
    expect(element).toBeTruthy();
  });
});
