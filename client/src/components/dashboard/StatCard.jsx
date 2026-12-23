export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  onClick,
  delayClass = '',
}) {
  const accentMap = {
    blue: 'bg-blue-50 text-blue-600 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/25',
    amber:
      'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/25',
    cyan: 'bg-cyan-50 text-cyan-600 ring-cyan-100 dark:bg-cyan-500/15 dark:text-cyan-400 dark:ring-cyan-500/25',
    emerald:
      'bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/25',
    rose: 'bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/25',
    slate:
      'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  };

  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex w-full flex-col p-5 text-left animate-fade-up ${delayClass} ${
        onClick
          ? 'card-interactive focus:outline-none focus:ring-2 focus:ring-brand-500/30'
          : 'card-surface'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-110 ${
              accentMap[accent] || accentMap.blue
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {subtitle && (
        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">{subtitle}</p>
      )}
    </Component>
  );
}
