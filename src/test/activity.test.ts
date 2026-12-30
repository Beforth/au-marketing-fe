import { describe, it, expect } from 'vitest';
import { describePopup, describeSave } from '../../lib/activity';

const said = (method: string, path: string, result?: unknown) => describeSave({ method, path, result })?.text ?? null;

describe("Who's Online wording", () => {
  it('names leads, contacts, customers, organizations and events', () => {
    expect(said('POST', '/api/leads/', { contact: { first_name: 'Ravi', organization: { name: 'Acme Corp' } } })).toBe('Created lead Acme Corp');
    expect(said('PUT', '/api/customers/4', { company_name: 'Zen Labs' })).toBe('Updated customer Zen Labs');
    expect(said('PUT', '/api/contacts/4', { title: 'Mr.', first_name: 'Ravi', last_name: 'Shah' })).toBe('Updated contact Ravi Shah');
    expect(said('POST', '/api/leads/3/won', { customer: { company_name: 'Zen Labs' } })).toBe('Won lead Zen Labs');
    expect(said('POST', '/api/events/7/end', { name: 'Pharma Expo' })).toBe('Ended event Pharma Expo');
  });

  it('gives no detail for anything else', () => {
    expect(said('PUT', '/api/orders/12', { name: 'PO 55', value: 900000 })).toBe('Updated an order');
    expect(said('POST', '/dsr/12/update/', { name: 'Private' })).toBe('Updated a DSR');
    expect(said('POST', '/expense/create/', { total: 4000 })).toBe('Created an expense report');
    expect(said('DELETE', '/api/leads/3')).toBe('Deleted a lead');
  });

  it('understands approvals and other steps', () => {
    expect(said('POST', '/api/orders/1/work-orders/2/approval/approve')).toBe('Approved a work order');
    expect(said('POST', '/api/orders/1/work-orders/2/approval/send')).toBe('Sent a work order for approval');
    expect(said('POST', '/api/orders/1/terms/send-back')).toBe('Sent order terms back');
    expect(said('PUT', '/api/reports/od-plans/2026/12')).toBe('Updated an OD plan');
  });

  it('stays silent for requests that are not a save people care about', () => {
    for (const path of ['/api/presence/ws-ticket', '/api/notifications/5/read', '/api/series/2/generate-next?preview=1', '/api/saved-dashboards/execute-widget', '/todo/3/update/'])
      expect(said('POST', path)).toBeNull();
  });

  it('describes popups without names of people or regions', () => {
    expect(describePopup('Add Contact')).toBe('Creating a contact');
    expect(describePopup('Edit order')).toBe('Editing an order');
    expect(describePopup('Create DSR from lead activity')).toBe('Creating a DSR');
    expect(describePopup('Add employee to West Region')).toBe('Creating an employee');
    expect(describePopup('Revision history')).toBeNull();
  });
});
