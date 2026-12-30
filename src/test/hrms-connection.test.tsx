import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { marketingAPI } from '../../lib/marketing-api';

vi.mock('../../App', () => ({ useApp: () => ({ showToast: vi.fn() }) }));
import { HrmsConnectionSetting } from '../../components/settings/HrmsConnectionSetting';

test('shows our address, saves the pasted key and clears it from the screen', async () => {
  vi.spyOn(marketingAPI, 'getHrmsConnection').mockResolvedValue({ connected: false });
  const save = vi.spyOn(marketingAPI, 'saveHrmsConnection').mockResolvedValue({ connected: true, secret_end: '9f3a' });
  render(<HrmsConnectionSetting />);
  expect(await screen.findByText('Not connected')).toBeTruthy();
  expect(screen.getByText(/\/api\/hrms\/webhook$/)).toBeTruthy();
  const box = screen.getByLabelText('Secret key') as HTMLInputElement;
  fireEvent.change(box, { target: { value: 'k'.repeat(64) } });
  fireEvent.click(screen.getByText('Save'));
  expect(await screen.findByText(/ends in 9f3a/)).toBeTruthy();
  expect(save).toHaveBeenCalledWith('k'.repeat(64));
  expect(box.value).toBe('');
  expect(screen.getByText('Waiting for a test')).toBeTruthy();
});
