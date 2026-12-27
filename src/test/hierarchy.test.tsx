import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Hierarchy, type HierarchyNode } from '../../components/befui/hierarchy';

const node = (id: string, children?: HierarchyNode[]): HierarchyNode => ({ id, label: id, content: <span>{id}</span>, children });

describe('Hierarchy', () => {
  it('starts open, closes on click, and reorders siblings with Alt+arrows', () => {
    const onMove = vi.fn();
    render(<Hierarchy aria-label="tree" nodes={[node('d1', [node('r1'), node('r2')])]} movable={(n) => n.id.startsWith('r')} onMove={onMove} />);
    const row = (name: string) => screen.getByRole('treeitem', { name });

    fireEvent.keyDown(row('r1'), { key: 'ArrowDown', altKey: true });
    expect(onMove).toHaveBeenCalledWith({ id: 'r1', parent: 'd1', index: 2 });
    fireEvent.keyDown(row('r2'), { key: 'ArrowUp', altKey: true });
    expect(onMove).toHaveBeenCalledWith({ id: 'r2', parent: 'd1', index: 0 });

    expect(row('d1')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(row('d1'));
    expect(row('d1')).toHaveAttribute('aria-expanded', 'false');
  });
});
