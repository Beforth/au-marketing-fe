import React, { useEffect, useState } from 'react';

/** Spinner whose line changes every ~1.5s so it is clear something is happening; parks on the last line. */
export const CyclingLoader: React.FC<{ steps: string[] }> = ({ steps }) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= steps.length - 1) return;
    const t = setTimeout(() => setI(i + 1), 1500);
    return () => clearTimeout(t);
  }, [i, steps.length]);
  return (
    <div className="py-10 text-center">
      <div className="inline-block animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
      <p className="mt-3 text-slate-500 text-sm font-medium">{steps[i]}</p>
    </div>
  );
};
