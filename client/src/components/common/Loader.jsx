export default function Loader({
  label = 'Loading...',
  fullHeight = false,
  compact = false,
  variant = 'skeleton',
}) {
  if (compact) {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-sm text-slate-500 dark:text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600 dark:border-slate-700 dark:border-t-brand-400" />
        <span>{label}</span>
      </div>
    );
  }

  if (variant === 'skeleton') {
    return (
      <div className="space-y-4 animate-fade-in" role="status" aria-label={label}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card-surface p-5">
              <div className="h-3.5 w-20 rounded-md animate-shimmer" />
              <div className="mt-3 h-7 w-14 rounded-lg animate-shimmer" />
              <div className="mt-3 h-3 w-28 rounded-md animate-shimmer" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="card-surface h-64 p-5">
            <div className="h-4 w-32 rounded-md animate-shimmer" />
            <div className="mt-6 h-44 w-full rounded-xl animate-shimmer" />
          </div>
          <div className="card-surface h-64 p-5">
            <div className="h-4 w-36 rounded-md animate-shimmer" />
            <div className="mt-6 h-44 w-full rounded-xl animate-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullHeight ? 'min-h-[320px]' : 'py-14'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-10 w-10 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-brand-100 dark:border-brand-900/60" />
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-transparent border-t-brand-600 dark:border-t-brand-400" />
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
