import React from 'react';
import { FileText, Upload } from 'lucide-react';
import { cn } from '../../lib/utils';

/** One-line dashed file chooser; turns green and shows the name once a file is picked. */
export const FilePicker: React.FC<{ file: File | null; onPick: (file: File | null) => void; accept?: string; 'aria-label': string }> = ({ file, onPick, accept, 'aria-label': label }) => (
  <label
    className={cn(
      'flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 transition-colors focus-within:ring-3 focus-within:ring-blue-500/20',
      file ? 'border-solid border-emerald-300 bg-emerald-50' : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/50'
    )}
  >
    {file ? <FileText size={16} className="shrink-0 text-emerald-700" /> : <Upload size={16} className="shrink-0 text-blue-600" />}
    <span className="truncate text-sm font-semibold text-slate-800">{file ? file.name : 'Choose file'}</span>
    <span className="ml-auto shrink-0 text-xs text-slate-500">{file ? 'Click to replace' : 'PDF, Word, Excel or image'}</span>
    <input type="file" accept={accept} aria-label={label} className="sr-only" onChange={(e) => onPick(e.target.files?.[0] ?? null)} />
  </label>
);
