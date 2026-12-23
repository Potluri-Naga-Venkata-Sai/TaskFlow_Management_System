import { Eye, Pencil, Trash2, Calendar, AlertCircle, Check } from 'lucide-react';
import {
  TASK_STATUSES,
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatDate,
  isTaskOverdue,
  isMockTask,
} from '../../utils/taskUtils';

export default function TaskTable({
  tasks,
  compact = false,
  isRefreshing = false,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const cellPad = compact ? 'px-4 py-2.5' : 'px-5 py-3.5';

  return (
    <div
      className={`card-surface overflow-hidden transition-opacity duration-150 ${
        isRefreshing ? 'opacity-70' : 'opacity-100'
      }`}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <th className="w-10 py-3 pl-5 pr-1">Done</th>
              <th className="px-4 py-3">Task</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="hidden px-4 py-3 md:table-cell">Created</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
            {tasks.map((task) => {
              const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
              const sStyle = STATUS_STYLES[task.status] || STATUS_STYLES.Pending;
              const overdue = isTaskOverdue(task);
              const isCompleted = task.status === 'Completed';
              const mock = isMockTask(task);

              return (
                <tr
                  key={task._id}
                  className="group transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                >
                  {/* Quick interactive completion toggle */}
                  <td className="py-3 pl-5 pr-1">
                    <button
                      type="button"
                      onClick={() =>
                        onStatusChange?.(task._id, isCompleted ? 'Pending' : 'Completed')
                      }
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all duration-150 ${
                        isCompleted
                          ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                          : 'border-slate-300 bg-white hover:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-brand-400'
                      }`}
                      title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
                      aria-label={isCompleted ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    >
                      {isCompleted && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </button>
                  </td>

                  <td className={`${cellPad} max-w-xs`}>
                    <button
                      type="button"
                      onClick={() => onSelect?.(task)}
                      className="block w-full text-left focus:outline-none"
                    >
                      <div className="flex items-center gap-2">
                        <p
                          className={`truncate font-medium transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400 ${
                            isCompleted
                              ? 'text-slate-400 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-slate-600'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        {mock && (
                          <span className="shrink-0 rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-700 ring-1 ring-inset ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30">
                            Mock
                          </span>
                        )}
                      </div>
                      {!compact && task.description && (
                        <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </button>
                  </td>

                  <td className={`${cellPad} whitespace-nowrap`}>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${pStyle.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${pStyle.dot}`} />
                      {task.priority}
                    </span>
                  </td>

                  <td className={`${cellPad} whitespace-nowrap`}>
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
                  </td>

                  <td className={`${cellPad} whitespace-nowrap`}>
                    {task.dueDate ? (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          overdue
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-600 dark:text-slate-300'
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
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  <td
                    className={`${cellPad} hidden whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 md:table-cell`}
                  >
                    {formatDate(task.createdAt)}
                  </td>

                  <td className={`${cellPad} whitespace-nowrap text-right`}>
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onSelect?.(task)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        title="View details"
                        aria-label={`View ${task.title}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit?.(task)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/15 dark:hover:text-brand-400"
                        title="Edit task"
                        aria-label={`Edit ${task.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(task)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        title="Delete task"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
