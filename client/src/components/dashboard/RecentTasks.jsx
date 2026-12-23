import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight, AlertCircle } from 'lucide-react';
import {
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatDate,
  getDueRelativeLabel,
  isTaskOverdue,
  isMockTask,
} from '../../utils/taskUtils';

export default function RecentTasks({ recentTasks = [], upcomingDeadlines = [], onSelectTask }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Recently Created Tasks */}
      <div className="card-surface overflow-hidden animate-fade-up stagger-4">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Recent Tasks</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest additions to your workspace
            </p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No tasks created yet. Try TaskFlow Bot or Load Mock Data!
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {recentTasks.map((task) => {
              const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
              const sStyle = STATUS_STYLES[task.status] || STATUS_STYLES.Pending;
              const mock = isMockTask(task);
              return (
                <li key={task._id}>
                  <button
                    type="button"
                    onClick={() => onSelectTask?.(task)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {task.title}
                        </p>
                        {mock && (
                          <span className="shrink-0 rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-700 ring-1 ring-inset ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30">
                            Mock
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(task.createdAt)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${pStyle.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${pStyle.dot}`} />
                          {task.priority}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${sStyle.badge}`}
                    >
                      {task.status}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Upcoming Deadlines */}
      <div className="card-surface overflow-hidden animate-fade-up stagger-5">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active tasks ordered by due date
            </p>
          </div>
          <Link
            to="/tasks?sortBy=dueDate&order=asc"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
          >
            Schedule
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {upcomingDeadlines.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No active deadlines scheduled.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {upcomingDeadlines.map((task) => {
              const overdue = isTaskOverdue(task);
              const relative = getDueRelativeLabel(task);
              return (
                <li key={task._id}>
                  <button
                    type="button"
                    onClick={() => onSelectTask?.(task)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(task.dueDate)}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span>{task.status}</span>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        overdue
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
                          : 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                      }`}
                    >
                      {overdue && <AlertCircle className="h-3 w-3" />}
                      {relative}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
