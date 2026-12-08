import { act } from '@testing-library/react';
import { notifications, notificationsStore } from '@mantine/notifications';
import { renderWithProviders, screen, userEvent } from './testing';
import { notifyError, notifySuccess, notifyUndo } from './notify';

describe('notification helpers', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    act(() => notifications.clean());
    vi.useRealTimers();
  });

  // #15-U11
  it('#15-U11 shows Undo and calls onUndo one time', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onUndo = vi.fn();
    renderWithProviders(<p>Page</p>);
    act(() => void notifyUndo('Status changed', 'Now Pending.', onUndo));
    expect(await screen.findByText('Status changed')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(notificationsStore.getState().notifications).toHaveLength(0);
  });

  // #15-U36
  it('#15-U36 closes success after 4 seconds and keeps an error open', async () => {
    renderWithProviders(<p>Page</p>);
    act(() => {
      notifySuccess('Saved');
      notifyError('Not saved', 'Try again.');
    });
    expect(notificationsStore.getState().notifications).toHaveLength(2);
    expect(notificationsStore.getState().notifications.map((item) => item.color)).toEqual([
      'green',
      'red',
    ]);
    await act(async () => void vi.advanceTimersByTime(4600));
    expect(notificationsStore.getState().notifications.map((item) => item.title)).toEqual([
      'Not saved',
    ]);
    await act(async () => void vi.advanceTimersByTime(60_000));
    expect(notificationsStore.getState().notifications).toHaveLength(1);
  });

  // #15-U36
  it('#15-U36 stops the Undo timer while the focus is in the notification', async () => {
    renderWithProviders(<p>Page</p>);
    act(() => void notifyUndo('Status changed', 'Now Pending.', () => {}));
    const undo = await screen.findByRole('button', { name: 'Undo' });
    await act(async () => undo.focus());
    await act(async () => void vi.advanceTimersByTime(9000));
    expect(notificationsStore.getState().notifications).toHaveLength(1);
    await act(async () => undo.blur());
    await act(async () => void vi.advanceTimersByTime(7000));
    expect(notificationsStore.getState().notifications).toHaveLength(1);
    await act(async () => void vi.advanceTimersByTime(1500));
    expect(notificationsStore.getState().notifications).toHaveLength(0);
  });

  // #15-R6
  it('#15-R6 stops the Undo timer while the pointer is on the notification', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithProviders(<p>Page</p>);
    act(() => void notifyUndo('Status changed', 'Now Pending.', () => {}));
    const title = await screen.findByText('Status changed');
    const card = title.closest('[role="alert"]') as HTMLElement;
    await user.hover(card);
    await act(async () => void vi.advanceTimersByTime(20_000));
    expect(notificationsStore.getState().notifications).toHaveLength(1);
    await user.unhover(card);
    await act(async () => void vi.advanceTimersByTime(8500));
    expect(notificationsStore.getState().notifications).toHaveLength(0);
  });
});
