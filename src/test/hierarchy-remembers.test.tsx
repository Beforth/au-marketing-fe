import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Hierarchy } from '../../components/befui/hierarchy';

const nodes = [{ id: 'd1', label: 'Domestic', content: 'Domestic', children: [{ id: 'r1', label: 'W2', content: 'W2' }] }];
const show = (rememberAs?: string) => { cleanup(); render(<Hierarchy aria-label="t" nodes={nodes} rememberAs={rememberAs} />); };
const isOpen = () => document.querySelector('[data-node="d1"]')!.getAttribute('aria-expanded');

test('a closed branch stays closed after a refresh, and opens again the same way', () => {
  localStorage.clear();
  show('k');
  expect(isOpen()).toBe('true');
  fireEvent.click(screen.getByTitle('Collapse'));
  show('k');
  expect(isOpen()).toBe('false');
  fireEvent.click(screen.getByTitle('Expand'));
  show('k');
  expect(isOpen()).toBe('true');
});

test('unreadable saved value is ignored', () => {
  localStorage.setItem('k', '{oops');
  show('k');
  expect(isOpen()).toBe('true');
});
