import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { contactMatch, orgSearchText, sameOrgName, properName } from '../../lib/duplicate-check';
import { ContactMatches } from '../../components/leads/ContactMatches';

describe('same organization', () => {
  it.each([
    ['Ajanta Pharma Ltd.', 'AJANTA PHARMA LIMITED', true],
    ['Megafine Pharma (P) Ltd.', 'Megafine Pharma Private Limited', true],
    ['Akums Drugs & Pharmaceuticals Limited', 'Akums Drugs And Pharmaceuticals Limited', true],
    ['Om Biomedic Pvt.Ltd', 'Om Biomedic Private Limited', true],
    ['Glenmark Pharmaceuticals Ltd.', 'Den Mark Pharmaceuticals Pvt.Ltd.', false],
    ['', '', false],
  ])('%s / %s -> %s', (a, b, same) => expect(sameOrgName(a, b)).toBe(same));

  it('searches without the legal words, also half-typed ones', () => {
    expect(orgSearchText('Ajanta Pharma Limi')).toBe('ajanta pharma');
    expect(orgSearchText('Ajanta Pharma Pvt. Ltd.')).toBe('ajanta pharma');
    expect(orgSearchText('Limited')).toBe('limited');
  });
});

describe('same contact', () => {
  const saved = { contact_phone: '+91 99986 35564', contact_email: 'Jateen@Exemed.com' };
  it('matches the phone however it is spaced, or the email', () => {
    expect(contactMatch(saved, { contact_phone: '+91 9998635564' })).toBe('Same phone');
    expect(contactMatch(saved, { contact_phone: '+91 ', contact_email: ' jateen@exemed.com' })).toBe('Same email');
    expect(contactMatch(saved, { contact_phone: '+91 99986' })).toBeUndefined();
  });
  it('empty boxes never match empty contacts', () => {
    expect(contactMatch({ contact_phone: '+91 ', contact_email: '' }, { contact_phone: '+91 ', contact_email: '' })).toBeUndefined();
  });
});

describe('ContactMatches', () => {
  const saved = [{ id: 1, contact_person_name: 'Ajay' }, { id: 2, contact_person_name: 'Kishore' }] as never[];
  const Form = ({ same, onPick }: { same: number[]; onPick?: () => void }) => {
    const [anyway, setAnyway] = React.useState<number[] | null>(null);
    return <ContactMatches contacts={saved} search={{ text: 'ku', status: 'done' }} nameOf={(c) => c.contact_person_name!} matchOf={(c) => (same.includes(c.id) ? 'Same phone' : undefined)}
      onPick={onPick ?? vi.fn()} addedAnyway={anyway} onNew={setAnyway} />;
  };
  it('lists the same contact first, with a warning, and picks it', () => {
    const onPick = vi.fn();
    render(<Form same={[2]} onPick={onPick} />);
    expect(screen.getByRole('status')).toHaveTextContent('already saved');
    expect(screen.getAllByRole('button')[0]).toHaveTextContent('Kishore');
    fireEvent.click(screen.getByText('Kishore'));
    expect(onPick).toHaveBeenCalledWith(saved[1]);
  });
  it('says it is searching, then that nothing matches; no create button until it has searched', () => {
    const props = { contacts: [], nameOf: () => '', matchOf: () => undefined, onPick: vi.fn(), addedAnyway: null, onNew: vi.fn() };
    const { rerender } = render(<ContactMatches {...props} search={{ text: 'zed', status: 'searching' }} />);
    expect(screen.getByRole('status')).toHaveTextContent('Searching…');
    expect(screen.queryByText('Create new contact')).toBeNull();
    rerender(<ContactMatches {...props} search={{ text: 'zed', status: 'done' }} />);
    expect(screen.getByRole('status')).toHaveTextContent('No saved contact matches "zed".');
    expect(screen.getByText('Create new contact')).toBeInTheDocument();
    rerender(<ContactMatches {...props} search={null} />);
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('"Create new contact" hides similar names, but a same phone typed later still warns until added anyway', () => {
    const { rerender } = render(<Form same={[]} />);
    fireEvent.click(screen.getByText('Create new contact'));
    expect(screen.queryByText('Ajay')).toBeNull();
    rerender(<Form same={[2]} />);
    expect(screen.getByText('Kishore')).toBeInTheDocument();
    expect(screen.queryByText('Ajay')).toBeNull();
    fireEvent.click(screen.getByText('Add as a new contact anyway'));
    expect(screen.queryByText('Kishore')).toBeNull();
  });
});

it('shows names properly and marks the typed letters', () => {
  expect(properName('Mr. . tanishq  JASWANI')).toBe('Mr. Tanishq Jaswani');
  expect(properName('AK McDonald')).toBe('AK McDonald');
  render(<ContactMatches contacts={[{ id: 1 }] as never[]} search={{ text: 'adi', status: 'done' }} nameOf={() => 'aditya badgujar'} matchOf={() => undefined} onPick={vi.fn()} addedAnyway={null} />);
  expect(screen.getByText('Adi').tagName).toBe('MARK');
  expect(screen.getByRole('button')).toHaveTextContent('Aditya Badgujar');
});
