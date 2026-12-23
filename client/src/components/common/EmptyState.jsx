import { Inbox, Plus, Sparkles } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No tasks found',
  description = 'Get started by creating your first task or adjusting your filters.',
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  mockActionLabel,
  onMockAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center animate-fade-up dark:border-slate-700 dark:bg-slate-900/60">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 animate-float-subtle dark:bg-brand-500/15 dark:text-brand-400 dark:ring-brand-500/20">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {(actionLabel || secondaryLabel || mockActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              <Plus className="h-4 w-4" />
              {actionLabel}
            </button>
          )}
          {mockActionLabel && onMockAction && (
            <button
              type="button"
              onClick={onMockAction}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
            >
              <Sparkles className="h-4 w-4" />
              {mockActionLabel}
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 transition hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
