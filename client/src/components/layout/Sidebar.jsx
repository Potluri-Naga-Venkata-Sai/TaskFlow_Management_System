import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ListTodo,
  UserCheck,
  Clock3,
  CheckCircle2,
  Settings,
  X,
  Layers,
  Flame,
  Hourglass,
  CalendarClock,
  Bot,
  Sparkles,
  ChevronRight,
  LogOut,
  PlugZap,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';

const MAIN_NAV = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'All Tasks', to: '/tasks', icon: ListTodo, countKey: 'total' },
  { label: 'My Tasks', to: '/my-tasks', icon: UserCheck },
  { label: 'In Progress', to: '/in-progress', icon: Clock3, countKey: 'inProgress' },
  { label: 'Completed', to: '/completed', icon: CheckCircle2, countKey: 'completed' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { preferences, statsSummary, setBotOpen, loadMockData, mockBusy } = useTaskFlow();
  const { user, logout } = useAuth();

  const completionPct = statsSummary?.completionPercentage ?? 0;
  const totalTasks = statsSummary?.total ?? 0;
  const pendingCount = statsSummary?.pending ?? 0;
  const inProgressCount = statsSummary?.inProgress ?? 0;
  const completedCount = statsSummary?.completed ?? 0;
  const highPriorityCount = statsSummary?.priorityDistribution?.High ?? 0;

  const displayName = user?.name || preferences.displayName;
  const avatarUrl = user?.avatarUrl ?? preferences.avatarUrl;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] lg:hidden animate-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`theme-sidebar fixed inset-y-0 left-0 z-50 flex h-screen w-[264px] shrink-0 flex-col border-r shadow-sm transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:z-auto lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div
          className="flex h-16 shrink-0 items-center justify-between border-b px-5"
          style={{ borderColor: 'var(--surface-border)' }}
        >
          <NavLink to="/" onClick={onClose} className="group flex items-center gap-3">
            <div className="theme-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm transition-all duration-300 group-hover:rotate-6 group-hover:scale-105">
              <Layers className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white">
                TaskFlow
              </span>
              <span className="text-[11px] font-medium leading-tight text-slate-500 dark:text-slate-400">
                Smart Workspace
              </span>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Full-height Balanced Animated Navigation */}
        <nav
          className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto px-3 py-4"
          aria-label="Primary navigation"
        >
          <div className="space-y-5">
            {/* Main Menu */}
            <div className="space-y-1">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Main Menu
              </p>
              {MAIN_NAV.map(({ label, to, icon: Icon, end, countKey }, idx) => {
                const count = countKey ? statsSummary?.[countKey] : null;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onClose}
                    style={{ animationDelay: `${idx * 35}ms` }}
                    className={({ isActive }) =>
                      `group relative flex items-center justify-between overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 animate-fade-up ${
                        isActive
                          ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200/80 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30'
                          : 'text-slate-600 hover:translate-x-1 hover:bg-black/[0.04] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Animated Active Left Accent Pill */}
                        {isActive && (
                          <span className="theme-gradient absolute left-0 top-2 bottom-2 w-1 rounded-r-full transition-all duration-300" />
                        )}
                        <span className="flex items-center gap-3 pl-1">
                          <Icon
                            className={`h-[18px] w-[18px] transition-all duration-200 group-hover:scale-110 ${
                              isActive
                                ? 'text-brand-600 dark:text-brand-400'
                                : 'text-slate-400 group-hover:text-brand-600 dark:text-slate-500 dark:group-hover:text-brand-400'
                            }`}
                          />
                          {label}
                        </span>
                        {typeof count === 'number' && count > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-transform duration-200 group-hover:scale-105 ${
                              isActive
                                ? 'bg-brand-600 text-white shadow-sm'
                                : label === 'In Progress'
                                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                                  : label === 'Completed'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                    : 'bg-slate-200/75 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>

            {/* Quick Views */}
            <div className="space-y-1">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Quick Views
              </p>
              <Link
                to="/tasks?priority=High"
                onClick={onClose}
                className="group flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-rose-500/10 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-300"
              >
                <span className="flex items-center gap-3">
                  <Flame className="h-[17px] w-[17px] text-rose-500 transition-transform duration-200 group-hover:scale-110" />
                  High Priority
                </span>
                {highPriorityCount > 0 && (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                    {highPriorityCount}
                  </span>
                )}
              </Link>
              <Link
                to="/tasks?status=Pending"
                onClick={onClose}
                className="group flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-amber-500/10 hover:text-amber-700 dark:text-slate-400 dark:hover:text-amber-300"
              >
                <span className="flex items-center gap-3">
                  <Hourglass className="h-[17px] w-[17px] text-amber-500 transition-transform duration-200 group-hover:rotate-12" />
                  Pending Queue
                </span>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    {pendingCount}
                  </span>
                )}
              </Link>
              <Link
                to="/tasks?sortBy=dueDate&order=asc"
                onClick={onClose}
                className="group flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-sky-500/10 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-300"
              >
                <span className="flex items-center gap-3">
                  <CalendarClock className="h-[17px] w-[17px] text-sky-500 transition-transform duration-200 group-hover:scale-110" />
                  Due Soon
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>

            {/* Workspace Actions */}
            <div className="space-y-1">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Workspace
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setBotOpen(true);
                }}
                className="group flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-400 dark:hover:bg-brand-500/15 dark:hover:text-brand-300"
              >
                <span className="flex items-center gap-3">
                  <Bot className="h-[17px] w-[17px] text-brand-600 transition-transform duration-200 group-hover:rotate-12 dark:text-brand-400" />
                  TaskFlow Bot
                </span>
                <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  AUTO
                </span>
              </button>

              <button
                type="button"
                disabled={mockBusy}
                onClick={() => {
                  onClose();
                  loadMockData();
                }}
                className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-black/[0.04] hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100"
              >
                <Sparkles className="h-[17px] w-[17px] text-cyan-500 transition-transform duration-200 group-hover:scale-110" />
                {mockBusy ? 'Loading samples...' : 'Load Mock Data'}
              </button>

              <NavLink
                to="/integrations"
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30'
                      : 'text-slate-600 hover:translate-x-1 hover:bg-black/[0.04] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <PlugZap className="h-[17px] w-[17px] text-amber-500 transition-transform duration-200 group-hover:scale-110" />
                  Integrations
                </span>
                <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                  SYNC
                </span>
              </NavLink>

              <NavLink
                to="/settings"
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30'
                      : 'text-slate-600 hover:translate-x-1 hover:bg-black/[0.04] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                  }`
                }
              >
                <Settings className="h-[17px] w-[17px] transition-transform duration-300 group-hover:rotate-45" />
                Settings
              </NavLink>
            </div>
          </div>

          {/* Bottom Progress Card */}
          <div className="theme-hero rounded-2xl border p-3.5 shadow-sm transition-transform duration-200 hover:scale-[1.01]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Overall Progress
              </span>
              <span className="font-extrabold text-brand-600 dark:text-brand-400">
                {completionPct}%
              </span>
            </div>
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--progress-track)' }}
            >
              <div
                className="theme-gradient h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-lg bg-white/85 py-1.5 shadow-sm dark:bg-slate-900/75">
                <p className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                  {pendingCount}
                </p>
                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Pending</p>
              </div>
              <div className="rounded-lg bg-white/85 py-1.5 shadow-sm dark:bg-slate-900/75">
                <p className="text-xs font-extrabold text-brand-600 dark:text-brand-400">
                  {inProgressCount}
                </p>
                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Active</p>
              </div>
              <div className="rounded-lg bg-white/85 py-1.5 shadow-sm dark:bg-slate-900/75">
                <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                  {completedCount}
                </p>
                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Done</p>
              </div>
            </div>
          </div>
        </nav>

        {/* Anchored User Profile + Log Out Footer */}
        <div
          className="flex shrink-0 items-center gap-2 border-t px-3 py-3"
          style={{ borderColor: 'var(--surface-border)' }}
        >
          <Link
            to="/settings"
            onClick={onClose}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
          >
            <UserAvatar name={displayName} imageUrl={avatarUrl} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {displayName}
                </p>
                {user?.email === 'guest@taskflow.demo' && (
                  <span className="shrink-0 rounded bg-brand-100 px-1 py-0.5 text-[9px] font-bold uppercase text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                    Demo
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {totalTasks} task{totalTasks === 1 ? '' : 's'} tracked
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
