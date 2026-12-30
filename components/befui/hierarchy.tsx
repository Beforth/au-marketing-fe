import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { ChevronRightIcon } from './icons';
import { useDragLift } from './motion-hooks';

/**
 * befui's Hierarchy (from HRMS), trimmed to what the Domains tree needs: joined lines, square
 * open/close toggles, keyboard walking, and drag (or Alt + arrows) to reorder among siblings.
 * Not ported: search, tick boxes, selection, rolled-up totals. Every branch starts open.
 */
export interface HierarchyNode {
  id: string;
  /** Name used by screen readers. */
  label: string;
  /** Everything shown on the row. */
  content: React.ReactNode;
  children?: HierarchyNode[];
}

/** `id` goes before the sibling that was at `index`. */
export interface HierarchyMove { id: string; parent?: string; index: number }

interface Slot { over: string; after: boolean; parent?: string; index: number }

interface Row {
  node: HierarchyNode;
  level: number;
  parent?: string;
  index: number;
  siblings: number;
  /** One per level above: does that line continue below this row? */
  guides: boolean[];
}

/** Ids of the closed branches, kept in this browser under `key`. */
function readClosed(key?: string): Set<string> {
  try { return new Set(JSON.parse((key && localStorage.getItem(key)) || '[]')); } catch { return new Set(); }
}

export function Hierarchy({ nodes, movable, onMove, rememberAs, 'aria-label': label, className }: {
  nodes: HierarchyNode[];
  /** Keep what is open or closed after a refresh, under this name. */
  rememberAs?: string;
  movable?: (node: HierarchyNode) => boolean;
  onMove?: (move: HierarchyMove) => void;
  'aria-label': string;
  className?: string;
}) {
  const [closed, setClosed] = React.useState(() => readClosed(rememberAs));
  React.useEffect(() => {
    if (rememberAs) try { localStorage.setItem(rememberAs, JSON.stringify([...closed])); } catch { /* storage full or blocked: just not remembered */ }
  }, [closed, rememberAs]);
  const [focus, setFocus] = React.useState<string>();
  const root = React.useRef<HTMLUListElement>(null);

  const rows: Row[] = [];
  const walk = (list: HierarchyNode[], level: number, guides: boolean[], parent?: string) =>
    list.forEach((node, index) => {
      rows.push({ node, level, parent, index, siblings: list.length, guides });
      if (node.children?.length && !closed.has(node.id)) {
        walk(node.children, level + 1, level ? [...guides, index < list.length - 1] : guides, node.id);
      }
    });
  walk(nodes, 0, []);

  const toggle = (id: string) => setClosed((was) => {
    const next = new Set(was);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const go = (id?: string) => root.current?.querySelector<HTMLElement>(`[data-node="${id}"]`)?.focus();

  // which row is being dragged: a ref, because `locate` runs inside the hook that owns the drag state
  const held = React.useRef<string>(undefined);
  const { drag, start } = useDragLift<Slot>({
    locate: (x, y) => {
      const box = root.current!.getBoundingClientRect();
      if (x < box.left - 40 || x > box.right + 40) return null;
      const el = [...root.current!.querySelectorAll<HTMLElement>('[data-node]')].find((n) => { const b = n.getBoundingClientRect(); return y >= b.top && y < b.bottom; });
      const r = rows.find((q) => q.node.id === el?.dataset.node);
      const from = rows.find((q) => q.node.id === held.current);
      if (!el || !r || !from || r.parent !== from.parent || r.node.id === from.node.id || !movable?.(r.node)) return null;
      const b = el.getBoundingClientRect();
      const after = y > b.top + b.height / 2;
      return { over: r.node.id, after, parent: r.parent, index: r.index + (after ? 1 : 0) };
    },
    drop: (id, { parent, index }) => onMove?.({ id, parent, index }),
  });

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.target !== e.currentTarget || e.metaKey || e.ctrlKey) return; // buttons inside the row keep their keys
    const r = rows[i];
    const branch = !!r.node.children?.length;
    const open = branch && !closed.has(r.node.id);
    if (e.altKey) {
      if (!movable?.(r.node)) return;
      if (e.key === 'ArrowUp' && r.index > 0) onMove?.({ id: r.node.id, parent: r.parent, index: r.index - 1 });
      else if (e.key === 'ArrowDown' && r.index < r.siblings - 1) onMove?.({ id: r.node.id, parent: r.parent, index: r.index + 2 });
      else return;
    } else if (e.key === 'ArrowDown') go(rows[i + 1]?.node.id);
    else if (e.key === 'ArrowUp') go(rows[i - 1]?.node.id);
    else if (e.key === 'ArrowRight' && branch) { if (open) go(rows[i + 1]?.node.id); else toggle(r.node.id); }
    else if (e.key === 'ArrowLeft') { if (open) toggle(r.node.id); else go(r.parent); }
    else if ((e.key === 'Enter' || e.key === ' ') && branch) toggle(r.node.id);
    else return;
    e.preventDefault();
  };

  const line = 'border-slate-200 transition-colors group-hover/tree:border-slate-300';

  const renderList = (list: HierarchyNode[]) => list.map((node) => {
    const i = rows.findIndex((q) => q.node.id === node.id);
    const r = rows[i];
    const branch = !!node.children?.length;
    const open = branch && !closed.has(node.id);
    const canMove = !!movable?.(node);
    const slot = drag?.slot && drag.slot.over === node.id ? drag.slot : null;
    return (
      <li key={node.id} role="none">
        <div
          data-node={node.id}
          role="treeitem"
          aria-label={node.label}
          aria-level={r.level + 1}
          aria-expanded={branch ? open : undefined}
          tabIndex={node.id === (focus ?? rows[0]?.node.id) ? 0 : -1}
          onFocus={(e) => e.target === e.currentTarget && setFocus(node.id)}
          onKeyDown={(e) => onKey(e, i)}
          onClick={() => branch && toggle(node.id)}
          className={cn('group/row flex items-stretch outline-none transition-opacity', drag?.id === node.id && 'opacity-40')}
        >
          {r.guides.map((on, level) => (
            <span key={level} aria-hidden className="relative w-6 shrink-0">
              {on && <span className={cn('absolute inset-y-0 start-3 border-s', line)} />}
            </span>
          ))}
          {r.level > 0 && (
            <span aria-hidden className="relative w-6 shrink-0">
              <span className={cn('absolute start-3 top-0 h-1/2 w-3 rounded-es-lg border-b border-s', line)} />
              {r.index < r.siblings - 1 && <span className={cn('absolute bottom-0 start-3 top-[calc(50%-8px)] border-s', line)} />}
            </span>
          )}
          <span aria-hidden className="relative grid w-6 shrink-0 place-items-center">
            {branch && <span className={cn('absolute bottom-0 start-3 top-1/2 origin-top border-s transition-transform duration-300', !open && 'scale-y-0', line)} />}
            {branch ? (
              <span
                title={open ? 'Collapse' : 'Expand'}
                onClick={(e) => { e.stopPropagation(); toggle(node.id); }}
                className="relative grid size-[18px] cursor-pointer place-items-center rounded-[5px] border border-slate-300 bg-white text-slate-500 transition-all after:absolute after:-inset-2 hover:scale-115 hover:border-blue-600 hover:text-blue-600"
              >
                <ChevronRightIcon className={cn('size-3 transition-transform duration-300', open && 'rotate-90')} />
              </span>
            ) : (
              <span className="relative size-1.5 rounded-full bg-slate-300 transition-all group-hover/row:scale-150 group-hover/row:bg-blue-600" />
            )}
          </span>
          <div
            onPointerDown={canMove ? (e) => { held.current = node.id; start(node.id)(e); } : undefined}
            className={cn(
              'relative my-px flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 transition-colors group-hover/row:bg-secondary group-focus-visible/row:ring-2 group-focus-visible/row:ring-inset group-focus-visible/row:ring-ring/50',
              canMove && 'cursor-grab active:cursor-grabbing',
              'data-drag-ghost:bg-white',
            )}
          >
            {slot && <span aria-hidden className={cn('absolute inset-x-0 h-0.5 rounded-full bg-blue-600', slot.after ? '-bottom-0.5' : '-top-0.5')} />}
            {node.content}
          </div>
        </div>
        {/* the whole branch folds as one block, so its lines never come apart */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              role="group"
              initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
              animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }}
              exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderList(node.children!)}
            </motion.ul>
          )}
        </AnimatePresence>
      </li>
    );
  });

  return (
    <ul ref={root} role="tree" aria-label={label} className={cn('group/tree', className)}>
      {renderList(nodes)}
    </ul>
  );
}
