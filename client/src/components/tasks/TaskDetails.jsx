import { useEffect } from 'react';
import { X, Calendar, Clock, Pencil, Trash2, AlertCircle, Flag, FlaskConical, Mail, Download, ExternalLink } from 'lucide-react';
import {
  TASK_STATUSES,
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatDate,
  formatDateTime,
  isTaskOverdue,
  getDueRelativeLabel,
  isMockTask,
} from '../../utils/taskUtils';
import { buildGoogleCalendarUrl, buildGmailComposeUrl, downloadICSFile } from '../../utils/integrations';

export default function TaskDetails({ task, onClose, onEdit, onDelete, onStatusChange }) {
  useEffect(() => {
    if (!task) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [task, onClose]);

  if (!task) return null;

  const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
  const sStyle = STATUS_STYLES[task.status] || STATUS_STYLES.Pending;
  const overdue = isTaskOverdue(task);
  const dueLabel = getDueRelativeLabel(task);
  const mock = isMockTask(task);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-details-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl ring-1 ring-slate-200 animate-slide-in-right dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Task Details
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close task details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${pStyle.badge}`}
            >
              <Flag className="h-3 w-3" />
              {task.priority} Priority
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sStyle.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${sStyle.dot}`} />
              {task.status}
            </span>
            {overdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30">
                <AlertCircle className="h-3 w-3" />
                Overdue
              </span>
            )}
            {mock && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-medium text-cyan-700 ring-1 ring-inset ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30">
                <FlaskConical className="h-3 w-3" />
                Mock Data
              </span>
            )}
          </div>

          <h2
            id="task-details-title"
            className="mt-4 text-xl font-bold leading-snug text-slate-900 dark:text-white"
          >
            {task.title}
          </h2>

          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </h3>
            <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
              {task.description || 'No description added for this task.'}
            </p>
          </div>

          <div className="mt-6">
            <label
              htmlFor="details-status-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Update Status
            </label>
            <select
              id="details-status-select"
              value={task.status}
              onChange={(e) => onStatusChange?.(task._id, e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Calendar className="h-4 w-4 text-slate-400" />
                Due Date
              </span>
              <span
                className={`font-medium ${
                  overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                {task.dueDate ? `${formatDate(task.dueDate)} (${dueLabel})` : 'Not set'}
              </span>
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800" />

            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Clock className="h-4 w-4 text-slate-400" />
                Created
              </span>
              <span className="font-medium text-slate-900 dark:text-white">
                {formatDateTime(task.createdAt)}
              </span>
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800" />

            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Clock className="h-4 w-4 text-slate-400" />
                Last Updated
              </span>
              <span className="font-medium text-slate-900 dark:text-white">
                {formatDateTime(task.updatedAt)}
              </span>
            </div>
          </div>

          {/* Schedule & Share Tool Shortcuts */}
          <div className="mt-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Schedule &amp; Share
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={buildGoogleCalendarUrl(task, true)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2 py-2 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
              >
                <Calendar className="h-3.5 w-3.5" />
                GCal
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
              <button
                type="button"
                onClick={() =>
                  downloadICSFile(
                    `${task.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'task'}.ics`,
                    [task]
                  )
                }
                className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                .ics
              </button>
              <a
                href={buildGmailComposeUrl(task)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2 py-2 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <Mail className="h-3.5 w-3.5" />
                Gmail
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={() => onEdit?.(task)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            <Pencil className="h-4 w-4" />
            Edit Task
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(task)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-rose-600 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-50 dark:bg-slate-800 dark:text-rose-400 dark:ring-rose-500/30 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </aside>
    </div>
  );
}
