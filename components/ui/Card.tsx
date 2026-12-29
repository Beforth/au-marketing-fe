
import React from 'react';
import { GripVertical, Maximize2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Card as BefCard, CardHeader, CardTitle, CardDescription } from '../befui/card';

interface CardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
  onClick?: () => void;
  isDraggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  showHandle?: boolean;
  onResize?: () => void;
  noPadding?: boolean;
  maxHeight?: string;
  contentClassName?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  children,
  className,
  headerAction,
  onClick,
  isDraggable,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  showHandle,
  onResize,
  noPadding = false,
  maxHeight = 'none',
  contentClassName
}) => {
  return (
    <BefCard
      draggable={isDraggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'h-full transition-[box-shadow,border-color,background-color,transform] duration-200 relative group/card flex flex-col min-h-[140px]',
        onClick && 'cursor-pointer hover:shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12)] hover:border-blue-200/70 hover:-translate-y-0.5',
        noPadding && 'overflow-clip', // content touches the edges: keep its square corners inside the rounded ones (clip, not hidden, so sticky table heads still work)
        isDraggable && 'cursor-move active:scale-[0.98] active:rotate-[0.5deg]',
        className
      )}
      style={{ maxHeight }}
      onClick={onClick}
    >
      {/* Removed absolute-positioned handles div to prevent overlap */}

      {(title || description || headerAction || showHandle) && (
        <CardHeader className="flex-row justify-between items-center">
          <div className="min-w-0 pr-6">
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover/card:opacity-100 transition-opacity">
            {headerAction}
            {showHandle && (
              <div className="flex items-center gap-1 border-l border-slate-100 pl-1.5 ml-0.5">
                {onResize && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onResize(); }}
                    className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                    title="Toggle size"
                  >
                    <Maximize2 size={12} />
                  </button>
                )}
                <div className="text-slate-300 cursor-move p-1.5 hover:text-slate-500" title="Drag to reorder">
                  <GripVertical size={14} />
                </div>
              </div>
            )}
          </div>
        </CardHeader>
      )}

      <div
        className={cn(
          'flex-1 group/content relative',
          !noPadding && 'p-5',
          maxHeight !== 'none' && 'overflow-y-auto scrollbar-hide',
          contentClassName
        )}
      >
        <div className="animate-in fade-in duration-500 h-full">
          {children}
        </div>
      </div>
    </BefCard>
  );
};
