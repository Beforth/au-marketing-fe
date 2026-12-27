/**
 * Pagination bar: page size selector + "X–Y of Z" + befui page numbers
 */
import React from 'react';
import { Select } from '../befui/adapters';
import { Pagination as PageNumbers } from '../befui/pagination';

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  className = '',
}) => {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-slate-500">Rows per page</span>
        <Select
          options={pageSizeOptions.map((n) => ({ value: n, label: String(n) }))}
          value={pageSize}
          onChange={(v) => v !== undefined && onPageSizeChange(Number(v))}
          containerClassName="w-20"
          clearable={false}
          searchable={false}
        />
        <span className="text-xs text-slate-500">
          {total === 0 ? '0' : `${start}–${end}`} of {total}
        </span>
      </div>
      <PageNumbers page={page} pageCount={totalPages || 1} onPageChange={onPageChange} />
    </div>
  );
};
