import { describe, it, expect } from 'vitest';
import { lockedKeys, setLine } from '../../lib/job-spec';
import type { WoFormatDefinition } from '../../lib/marketing-api';

const def = { sections: [{ title: 'P', fields: [
  { key: 'moc', label: 'MOC', type: 'select', options: ['AP_01', 'Other'], fills: { AP_01: { inner_body: 'SS304' } } },
  { key: 'inner_body', label: 'Inner body', type: 'text' },
] }], documentation: [], instructions: [], signoff: [] } as WoFormatDefinition;

describe('Other MOC', () => {
  it('locks the body for a model code, clears and unlocks it for Other', () => {
    const picked = setLine(def, {}, 'moc', 'AP_01');
    expect(picked.inner_body).toBe('SS304');
    expect(lockedKeys(def, picked)).toContain('inner_body');
    const other = setLine(def, picked, 'moc', 'Other');
    expect(other.inner_body).toBe('');
    expect(lockedKeys(def, other)).not.toContain('inner_body');
  });
});
