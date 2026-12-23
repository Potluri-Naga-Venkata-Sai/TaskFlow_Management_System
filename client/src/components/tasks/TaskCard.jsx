import { Calendar, Pencil, Trash2, AlertCircle, Check } from 'lucide-react';
import {
  TASK_STATUSES,
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatDate,
  isTaskOverdue,
  isMockTask,
} from '../../utils/taskUtils';

export default function TaskCard({ task, onSelect, onEdit, onDelete, onStatusChange }) {
  const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
  const sStyle = STATUS_STYLES[task.status] || STATUS_STYLES.Pending;
  const overdue = isTaskOverdue(task);
  const isCompleted = task.status === 'Completed';
  const mock = isMockTask(task);

  return (
    <article className="card-interactive group flex flex-col justify-between p-5 animate-fade-up">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStatusChange?.(task._id, isCompleted ? 'Pending' : 'Completed')}
              className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all duration-150 ${
                isCompleted
                  ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                  : 'border-slate-300 bg-white hover:border-brand-500 dark:border-slate-600 dark:bg-slate-800'
              }`}
              title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
              aria-label={isCompleted ? `Reopen ${task.title}` : `Complete ${task.title}`}
            >
              {isCompleted && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </button>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${pStyle.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${pStyle.dot}`} />
              {task.priority}
            </span>
            {mock && (
              <span className="rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-700 ring-1 ring-inset ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30">
                Mock
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onEdit?.(task)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/15 dark:hover:text-brand-400"
              title="Edit task"
              aria-label={`Edit ${task.title}`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(task)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
              title="Delete task"
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelect?.(task)}
          className="mt-3 block w-full text-left focus:outline-none"
        >
          <h3
            className={`line-clamp-2 text-[15px] font-semibold leading-snug transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400 ${
              isCompleted
                ? 'text-slate-400 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-slate-600'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {task.title}
          </h3>
          {task.description ? (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {task.description}
            </p>
          ) : (
            <p className="mt-1.5 text-xs italic text-slate-400">No description provided</p>
          )}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <select
          aria-label={`Change status for ${task.title}`}
          value={task.status}
          onChange={(e) => onStatusChange?.(task._id, e.target.value)}
          className={`cursor-pointer rounded-full border-0 py-1 pl-2.5 pr-6 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${sStyle.badge}`}
        >
          {TASK_STATUSES.map((status) => (
            <option
              key={status}
              value={status}
              className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              {status}
            </option>
          ))}
        </select>

        {task.dueDate ? (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {overdue ? (
              <AlertCircle className="h-3.5 w-3.5" />
            ) : (
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
            )}
            {formatDate(task.dueDate)}
          </span>
        ) : (
          <span className="text-xs text-slate-400">No deadline</span>
        )}
      </div>
    </article>
  );
}
