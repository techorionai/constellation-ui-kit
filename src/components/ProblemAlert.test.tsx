import { vi } from 'vitest';
import type { Problem } from '../api/problem';
import { renderWithProviders, screen, userEvent } from '../testing';
import { ProblemAlert } from './ProblemAlert';

function problemOf(status: number): Problem {
  return { type: 'about:blank', title: `Status ${status}`, status, code: 'failed' };
}

describe('ProblemAlert retry', () => {
  // B-U14
  it.each([503, 429, 0])('B-U14 shows "Try again" for the status %i', async (status) => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    renderWithProviders(<ProblemAlert problem={problemOf(status)} onRetry={onRetry} />);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it.each([403, 422])('B-U14 shows no "Try again" for the status %i', (status) => {
    renderWithProviders(<ProblemAlert problem={problemOf(status)} onRetry={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('shows no "Try again" without onRetry', () => {
    renderWithProviders(<ProblemAlert problem={problemOf(503)} />);
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });
});
