import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '../../lib/utils';

const tones = [
  'bg-blue-500/15 text-blue-800',
  'bg-emerald-500/15 text-emerald-800',
  'bg-violet-500/15 text-violet-800',
  'bg-amber-500/15 text-amber-800',
  'bg-rose-500/15 text-rose-800',
  'bg-cyan-500/15 text-cyan-800',
];

function toneFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return tones[h % tones.length];
}

const TITLE_WORDS = /^(mr|mrs|ms|miss|dr|prof|shri|smt)\.?$/i;
/** First letters of the first two words, without "Mr." and the like. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((p) => /^[\p{L}\p{N}]/u.test(p) && !TITLE_WORDS.test(p))
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?';

const sizes = { xs: 'size-6 text-[10px]', sm: 'size-8 text-xs', md: 'size-10 text-sm' };

/** Colored initials from `name` (befui avatar, without the picture and online dot). `shape="square"` for companies. */
export function Avatar({ name, size = 'sm', shape = 'circle', className }: {
  name: string;
  size?: keyof typeof sizes;
  shape?: 'circle' | 'square';
  className?: string;
}) {
  return (
    <AvatarPrimitive.Root
      aria-hidden
      className={cn('inline-flex shrink-0 select-none overflow-hidden font-semibold', shape === 'circle' ? 'rounded-full' : 'rounded-[22%]', sizes[size], className)}
    >
      <AvatarPrimitive.Fallback className={cn('grid size-full place-items-center', toneFor(name))}>
        {initials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
