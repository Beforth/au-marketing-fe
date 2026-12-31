import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { MatchPanel } from '../ui/MatchPanel';
import { SuggestionRow } from '../ui/SearchSuggestion';
import { searchWords } from '../../lib/audit-details';
import { orgSearchText, sameOrgName } from '../../lib/duplicate-check';
import { marketingAPI, type Organization } from '../../lib/marketing-api';

/** Saved organizations matching the typed name, listed in the page under the box, with "Create new" when it is not one of them. */
export const OrganizationMatches: React.FC<{
  name: string;
  onPick: (org: Organization) => void;
  /** Leave out when the person may not create organizations */
  onCreate?: () => void;
}> = ({ name, onPick, onCreate }) => {
  /** Results and the name they were searched for */
  const [found, setFound] = useState<{ name: string; items: Organization[]; failed?: boolean } | null>(null);
  const typed = name.trim();
  const longEnough = typed.length >= 2;

  useEffect(() => {
    if (!longEnough) return;
    let stale = false;
    const timer = setTimeout(() => {
      marketingAPI.getOrganizations({ page: 1, page_size: 100, search: orgSearchText(typed), is_active: true })
        .then((res) => {
          // the same organization first, then a short list of similar ones
          const items = [...res.items].sort((a, b) => Number(sameOrgName(b.name, typed)) - Number(sameOrgName(a.name, typed))).slice(0, 20);
          if (!stale) setFound({ name: typed, items });
        })
        .catch(() => { if (!stale) setFound({ name: typed, items: [], failed: true }); });
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [typed, longEnough]);

  if (!longEnough) return null;
  const ready = found?.name === typed;
  const items = found?.items ?? [];
  const words = searchWords(orgSearchText(typed));
  const alreadySaved = items.some((o) => sameOrgName(o.name, typed));

  return (
    <MatchPanel
      icon={Building2}
      warn={alreadySaved}
      title={alreadySaved ? 'This organization is already saved. Click it to use it.'
        : items.length ? 'Is it one of these saved organizations?'
        : !ready ? 'Searching…'
        : found?.failed ? 'Could not search. Check your connection and type again.'
        : `No saved organization matches "${typed}".`}
      createLabel={alreadySaved ? "It's a different company, create new" : `Create new "${typed}"`}
      onCreate={ready && !found?.failed ? onCreate : undefined}
      className="mt-2"
    >
      {items.map((org) => (
        <SuggestionRow
          key={org.id}
          company
          words={words}
          title={org.name}
          subtitle={org.plant_names?.length ? `Plants: ${org.plant_names.join(', ')}` : 'No plants yet'}
          match={sameOrgName(org.name, typed) ? 'Already saved' : undefined}
          onClick={() => onPick(org)}
        />
      ))}
    </MatchPanel>
  );
};
