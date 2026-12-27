import React from 'react';
import { Rise } from './Rise';
import { StarPerformerTile } from './StarPerformerCard';

/** Star performer: a full-width strip under the greeting on every role dashboard. */
export const StarPerformerSlot: React.FC<{ index?: number }> = ({ index = 1 }) => (
  <Rise index={index} className="min-w-0 md:col-span-2 lg:col-span-12 empty:hidden">
    <StarPerformerTile />
  </Rise>
);
