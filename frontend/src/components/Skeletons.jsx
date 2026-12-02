export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 animate-pulse">
      <div className="flex justify-between mb-3">
        <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-6 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-36 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4" />
      <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800 mb-2" />
      <div className="h-5 w-1/2 rounded bg-slate-200 dark:bg-slate-800 mb-2" />
      <div className="h-3 w-1/3 rounded bg-slate-100 dark:bg-slate-800 mb-4" />
      <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="h-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 animate-pulse flex flex-col justify-between">
      <div className="flex justify-between">
        <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-7 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-44 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
    </div>
  )
}
