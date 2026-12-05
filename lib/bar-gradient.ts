/** Fill colour of a progress bar by % of target. Shared by the Domains quarter bars and the dashboard Monthly Target bar. */
export const getBarGradient = (pct: number): string => {
  if (pct === 0) return "from-slate-300 to-slate-400";
  if (pct < 25) return "from-sky-500 to-blue-600";
  if (pct < 50) return "from-blue-600 via-blue-500 to-purple-600";
  if (pct < 75) return "from-purple-600 via-fuchsia-500 to-rose-500";
  if (pct < 100) return "from-rose-500 via-orange-500 to-amber-500";
  return "from-emerald-500 via-teal-400 to-yellow-400 animate-pulse";
};
