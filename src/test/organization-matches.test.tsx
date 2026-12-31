import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { OrganizationMatches } from '../../components/leads/OrganizationMatches';
import { marketingAPI } from '../../lib/marketing-api';

const org = (id: number, name: string, plant_names: string[] = []) => ({ id, name, plant_names, is_active: true });
const found = (...items: unknown[]) => vi.spyOn(marketingAPI, 'getOrganizations').mockResolvedValue({ items } as never);

describe('OrganizationMatches', () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it('shows the saved one with a warning, and picks it', async () => {
    const api = found(org(1, 'Ajanta Labs'), org(2, 'Ajanta Pharma Limited', ['Dahej']));
    const onPick = vi.fn();
    render(<OrganizationMatches name="Ajanta Pharma Ltd" onPick={onPick} onCreate={vi.fn()} />);
    expect(screen.queryByText(/create new/i)).toBeNull(); // not before the search has answered
    fireEvent.click(await screen.findByRole('button', { name: /Ajanta Pharma Limited/ }));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: 2 }));
    expect(api).toHaveBeenCalledWith(expect.objectContaining({ search: 'ajanta pharma' }));
    expect(screen.getByRole('status')).toHaveTextContent('already saved');
    expect(screen.getByText("It's a different company, create new")).toBeInTheDocument();
  });

  it('offers to create it when nothing matches', async () => {
    found();
    const onCreate = vi.fn();
    render(<OrganizationMatches name="Brand New Co" onPick={vi.fn()} onCreate={onCreate} />);
    fireEvent.click(await screen.findByText('Create new "Brand New Co"'));
    expect(onCreate).toHaveBeenCalled();
  });

  it('no create button without the permission, or when the search failed', async () => {
    found();
    const { unmount } = render(<OrganizationMatches name="Brand New Co" onPick={vi.fn()} />);
    expect(await screen.findByText(/No saved organization/)).toBeInTheDocument();
    expect(screen.queryByText(/create new/i)).toBeNull();
    unmount();
    vi.spyOn(marketingAPI, 'getOrganizations').mockRejectedValue(new Error('x'));
    render(<OrganizationMatches name="Brand New Co" onPick={vi.fn()} onCreate={vi.fn()} />);
    expect(await screen.findByText(/Could not search/)).toBeInTheDocument();
    expect(screen.queryByText(/create new/i)).toBeNull();
  });
});
