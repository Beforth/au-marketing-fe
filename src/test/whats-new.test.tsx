import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { toRelease } from '../../components/VersionsModal';
import { UpdateBrief } from '../../components/ui/update-brief';

describe("What's new box", () => {
  it('shows a version with its date in words, bold starts and no leftover ** or `', () => {
    const release = toRelease({
      id: 1, version: '1.6.6', release_date: 'December 30, 2026', title: 'One budget', created_at: '',
      sections: [{ title: 'Budget', intro: 'Read **this** first.', items: ['**Excel** has a Summary tab.', 'New **Budget** button.', 'Plain point.'] }],
    });
    const { container } = render(<UpdateBrief releases={[release]} />);
    expect(screen.getByText('v1.6.6')).toBeInTheDocument();
    expect(screen.getByText('30 December 2026')).toBeInTheDocument();
    expect([...container.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['Excel has a Summary tab.', 'New Budget button.', 'Plain point.']);
    expect([...container.querySelectorAll('strong')].map((b) => b.textContent)).toEqual(['this', 'Excel', 'Budget']);
    expect(container.textContent).not.toMatch(/\*\*|`/);
  });

  it('writes work spread over several days as a span', () => {
    const date = (release_date: string) => toRelease({ id: 1, version: '1', release_date, sections: [], created_at: '' }).date;
    expect(date('December 27, 2026 to December 30, 2026')).toBe('27 – 30 December 2026');
    expect(date('November 28, 2026 to December 3, 2026')).toBe('28 November – 3 December 2026');
    expect(date('December 28, 2026 to January 4, 2027')).toBe('28 December 2026 – 4 January 2027');
    expect(date('Coming soon')).toBe('Coming soon');
  });
});
