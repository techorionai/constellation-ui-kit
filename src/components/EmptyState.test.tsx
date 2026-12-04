import { screen } from '@testing-library/react';
import { renderWithProvider } from '../test/render';
import { EmptyState } from './EmptyState';

describe('EmptyState (deprecated wrapper)', () => {
  // A-U7
  it('A-U7 renders a level 2 heading, the text, and the action by default', () => {
    renderWithProvider(
      <EmptyState
        title="No tickets"
        text="Make a ticket to start."
        action={<button>New</button>}
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No tickets' })).toBeInTheDocument();
    expect(screen.getByText('Make a ticket to start.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New' })).toBeInTheDocument();
    expect(document.querySelector('.mantine-EmptyState-root')).not.toBeNull();
  });

  // A-U8
  it('A-U8 renders the heading level of titleOrder', () => {
    renderWithProvider(<EmptyState title="No users" titleOrder={3} />);
    expect(screen.getByRole('heading', { level: 3, name: 'No users' })).toBeInTheDocument();
  });
});
