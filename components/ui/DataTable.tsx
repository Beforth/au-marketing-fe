import React from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown, Database } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../befui/table';

export interface Column<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  resizable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
  render?: (item: T, value: any) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowKey: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  getRowClassName?: (item: T) => string;
  sortConfig?: { key: string; direction: 'asc' | 'desc' };
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  isLoading?: boolean;
  dense?: boolean;
  resizable?: boolean;
  showVerticalLines?: boolean;
  hideHeader?: boolean;
  className?: string;
  bordered?: boolean;
}

function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className={cn('px-4 py-3', i === 0 && 'pl-6')}>
          <div
            className="h-3 rounded-sm bg-slate-100 animate-pulse"
            style={{ width: `${55 + (i * 17) % 35}%` }}
          />
        </td>
      ))}
    </tr>
  );
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  getRowClassName,
  sortConfig,
  onSort,
  isLoading = false,
  dense = false,
  showVerticalLines = false,
  hideHeader = false,
  className,
  bordered = false,
}: DataTableProps<T>) {
  // Guards a caller passing undefined/null (e.g. from a not-yet-loaded or malformed
  // API response) so a bad `data` value degrades to an empty table instead of a crash.
  const rows = Array.isArray(data) ? data : [];

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig?.key === key && sortConfig.direction === 'asc') direction = 'desc';
    onSort?.(key, direction);
  };

  const cellPy = dense ? 'py-2' : 'py-3';

  return (
    <Table
      wrapperClassName={cn(
        'overflow-auto customize-scrollbar',
        bordered && 'border rounded-xl bg-card shadow-[0_1px_2px_rgb(0_0_0/0.03)]',
        className
      )}
      className="text-left"
    >

        {/* ── Header ───────────────────────────────────────────────── */}
        {!hideHeader && (
          <TableHeader className="sticky top-0 z-20">
            <TableRow className="hover:bg-transparent">
              {columns.map((col, idx) => {
                const colKey = String(col.key);
                const isSortable = col.sortable !== false && !!onSort;
                const isActive = sortConfig?.key === colKey;
                const isFirst = idx === 0;
                const isLast = idx === columns.length - 1;

                return (
                  <TableHead
                    key={colKey}
                    id={`th-${colKey}`}
                    className={cn(
                      'select-none relative bg-card shadow-[inset_0_-1px_0_var(--color-border)]',
                      isFirst && 'pl-5',
                      // sortable
                      isSortable && 'cursor-pointer hover:text-foreground transition-colors duration-150 group',
                      col.headerClassName
                    )}
                    style={{
                      width: col.width
                        ? typeof col.width === 'number' ? `${col.width}px` : col.width
                        : 'auto',
                    }}
                    onClick={() => isSortable && handleSort(colKey)}
                  >
                    <div
                      className={cn(
                        'inline-flex items-center gap-1.5 transition-colors duration-150',
                        col.align === 'center' && 'justify-center w-full',
                        col.align === 'right' && 'justify-end w-full',
                      )}
                    >
                      <span className="truncate">{col.label}</span>

                      {isSortable && (
                        <span className="shrink-0 transition-opacity duration-150">
                          {isActive ? (
                            sortConfig?.direction === 'asc'
                              ? <ArrowUp size={10} className="text-blue-600" strokeWidth={2.5} />
                              : <ArrowDown size={10} className="text-blue-600" strokeWidth={2.5} />
                          ) : (
                            <ArrowUpDown
                              size={10}
                              className="text-slate-300 group-hover:text-slate-400"
                              strokeWidth={2}
                            />
                          )}
                        </span>
                      )}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
        )}

        {/* ── Body ─────────────────────────────────────────────────── */}
        <TableBody className="relative bg-card">

          {/* Loading skeleton — shown when no data yet */}
          {isLoading && rows.length === 0 ? (
            <>
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonRow key={i} cols={columns.length} />
              ))}
            </>
          ) : rows.length === 0 ? (
            /* Empty state */
            <tr>
              <td colSpan={columns.length} className="py-16 text-center bg-white">
                <div className="flex flex-col items-center gap-2">
                  <div className="grid size-10 place-items-center rounded-full bg-secondary text-muted-foreground">
                    <Database size={16} />
                  </div>
                  <p className="font-hand text-[22px] leading-none text-muted-foreground">
                    No data found
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            <>
              {/* Overlay spinner when refreshing existing data */}
              {isLoading && (
                <tr className="absolute inset-0 z-30 pointer-events-none">
                  <td>
                    <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
                    </div>
                  </td>
                </tr>
              )}

              {rows.map((item) => {
                return (
                  <TableRow
                    key={String(rowKey(item))}
                    onClick={() => onRowClick?.(item)}
                    className={cn(
                      onRowClick && 'cursor-pointer active:bg-accent',
                      getRowClassName?.(item)
                    )}
                  >
                    {columns.map((col, idx) => (
                      <TableCell
                        key={String(col.key)}
                        className={cn(
                          'font-normal text-foreground truncate',
                          cellPy,
                          idx === 0 && 'pl-5',
                          col.align === 'center' && 'text-center',
                          col.align === 'right' && 'text-right',
                          col.cellClassName
                        )}
                      >
                        {col.render
                          ? col.render(item, (item as any)[col.key])
                          : String((item as any)[col.key] ?? '')}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </>
          )}
        </TableBody>
    </Table>
  );
}
