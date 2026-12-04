import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@mantine/core';
import { useDatesContext } from '@mantine/dates';
import { modals } from '@mantine/modals';
import { renderWithProviders, screen, userEvent } from './index';

const AppContext = createContext('missing');

function AppWrapper({ children }: { children: ReactNode }) {
  return <AppContext.Provider value="from wrapper">{children}</AppContext.Provider>;
}

function Probe() {
  const value = useContext(AppContext);
  const dates = useDatesContext();
  return (
    <>
      <p>context: {value}</p>
      <p>
        dates: {dates.locale} {dates.firstDayOfWeek}
      </p>
      <Button onClick={() => modals.open({ title: 'Details', children: <p>Modal body</p> })}>
        Open
      </Button>
    </>
  );
}

describe('renderWithProviders', () => {
  // A-U9
  it('A-U9 renders the wrapper, the dates settings, and the modals with no transition', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Probe />, { wrapper: AppWrapper });
    expect(screen.getByText('context: from wrapper')).toBeInTheDocument();
    expect(screen.getByText('dates: en 1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog', { name: 'Details' })).toBeVisible();
    expect(screen.getByText('Modal body')).toBeVisible();
  });

  // A-U10
  it('A-U10 re-exports screen and userEvent', () => {
    expect(typeof screen.getByRole).toBe('function');
    expect(typeof userEvent.setup).toBe('function');
    expect(typeof renderWithProviders).toBe('function');
  });
});
