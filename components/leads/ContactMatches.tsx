import React from 'react';
import { User } from 'lucide-react';
import { MatchPanel } from '../ui/MatchPanel';
import { SuggestionRow } from '../ui/SearchSuggestion';
import { searchWords } from '../../lib/audit-details';
import { properName } from '../../lib/duplicate-check';
import type { Contact } from '../../lib/marketing-api';

/** Saved contacts matching what is typed. "New contact" hides the similar ones, but the same phone or email still warns. */
export const ContactMatches: React.FC<{
  contacts: Contact[];
  /** The text being looked up and how far that search is; null = nothing to search */
  search: { text: string; status: 'searching' | 'done' | 'failed' } | null;
  nameOf: (c: Contact) => string;
  matchOf: (c: Contact) => string | undefined;
  onPick: (c: Contact) => void;
  onNearEnd?: () => void;
  /** Set once "new contact" was clicked: the same-phone/email contacts to add again anyway (empty = only similar names were hidden) */
  addedAnyway: number[] | null;
  /** Leave out when the person may not create contacts */
  onNew?: (addedAnyway: number[]) => void;
}> = ({ contacts, search, nameOf, matchOf, onPick, onNearEnd, addedAnyway, onNew }) => {
  const same = contacts.filter((c) => matchOf(c) && !addedAnyway?.includes(c.id));
  const listed = addedAnyway ? same : [...same, ...contacts.filter((c) => !matchOf(c))];
  if (!listed.length && (!search || addedAnyway)) return null;
  const words = searchWords(search?.text ?? '');
  const warn = same.length > 0;

  return (
    <MatchPanel
      icon={User}
      warn={warn}
      title={warn ? 'This contact is already saved. Click it to use it.'
        : listed.length ? 'Is it one of these saved contacts?'
        : search?.status === 'searching' ? 'Searching…'
        : search?.status === 'failed' ? 'Could not search. Check your connection and type again.'
        : `No saved contact matches "${search?.text}".`}
      onNearEnd={addedAnyway ? undefined : onNearEnd}
      createLabel={warn ? 'Add as a new contact anyway' : 'Create new contact'}
      onCreate={search?.status === 'searching' ? undefined : onNew && (() => onNew([...(addedAnyway ?? []), ...same.map((c) => c.id)]))}
      className="col-span-12"
    >
      {listed.map((c) => (
        <SuggestionRow
          key={c.id}
          words={words}
          title={properName(nameOf(c))}
          subtitle={c.organization?.name || 'No organization'}
          rightText={[c.contact_phone, c.contact_email].filter(Boolean).join(' · ')}
          match={matchOf(c)}
          onClick={() => onPick(c)}
        />
      ))}
    </MatchPanel>
  );
};
