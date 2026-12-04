import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProvider } from '../test/render';
import { ColorSchemeToggle } from './ColorSchemeToggle';

describe('ColorSchemeToggle', () => {
  beforeEach(() => window.localStorage.setItem('mantine-color-scheme-value', 'light'));
  afterEach(() => window.localStorage.clear());

  // U3
  it('U3 changes the color scheme from light to dark and back', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ColorSchemeToggle />);
    const root = document.documentElement;
    expect(root).toHaveAttribute('data-mantine-color-scheme', 'light');
    await user.click(screen.getByRole('button', { name: /switch to dark/i }));
    expect(root).toHaveAttribute('data-mantine-color-scheme', 'dark');
    await user.click(screen.getByRole('button', { name: /switch to light/i }));
    expect(root).toHaveAttribute('data-mantine-color-scheme', 'light');
  });

  // A-U6
  it('A-U6 shows the Tabler moon icon, then the sun icon, with aria-hidden', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ColorSchemeToggle />);
    const button = screen.getByRole('button', { name: 'Switch to dark color scheme' });
    let icon = button.querySelector('svg');
    expect(icon).toHaveClass('tabler-icon-moon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('width', '20');
    await user.click(button);
    const next = screen.getByRole('button', { name: 'Switch to light color scheme' });
    icon = next.querySelector('svg');
    expect(icon).toHaveClass('tabler-icon-sun');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });
});
