import React from 'react';
import { highlightParts } from '../../lib/audit-details';

/** Text with the searched words marked in yellow. */
export const Marked: React.FC<{ text: string; words: string[] }> = ({ text, words }) => (
  <>
    {highlightParts(text, words).map((p, i) =>
      p.hit
        ? <mark key={i} className="rounded-sm bg-amber-100 px-0.5 text-slate-900">{p.text}</mark>
        : <React.Fragment key={i}>{p.text}</React.Fragment>
    )}
  </>
);
