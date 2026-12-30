import React from 'react';
import { FileText, Upload } from 'lucide-react';
import { cn } from '../../lib/utils';

/** One-line dashed blue file chooser; turns green and shows the name once a file is picked. */
export const FilePicker: React.FC<{ file: File | null; onPick: (file: File | null) => void; accept?: string; 'aria-label': string }> = ({ file, onPick, accept, 'aria-label': label }) => (
  <label
    className={cn(
      'group/file flex h-11 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-dashed ps-1.5 pe-3 transition-colors focus-within:ring-3 focus-within:ring-blue-500/20',
      file ? 'border-solid border-emerald-300 bg-emerald-50' : 'border-blue-300 bg-blue-50/60 hover:border-blue-500 hover:bg-blue-50'
    )}
  >
    <span className={cn('grid size-8 shrink-0 place-items-center rounded-md text-white', file ? 'bg-emerald-600' : 'bg-blue-600')}>
      {file ? <FileText size={16} /> : <Upload size={16} className="transition-transform motion-safe:group-hover/file:-translate-y-0.5" />}
    </span>
    <span className="truncate text-sm font-semibold text-slate-900">{file ? file.name : 'Choose file'}</span>
    <span className="ml-auto shrink-0 text-xs text-slate-500">{file ? 'Click to replace' : 'PDF, Word, Excel or image'}</span>
    <input type="file" accept={accept} aria-label={label} className="sr-only" onClick={(e) => { e.currentTarget.value = ''; /* the same file can be picked again */ }} onChange={(e) => onPick(e.target.files?.[0] ?? null)} />
  </label>
);
