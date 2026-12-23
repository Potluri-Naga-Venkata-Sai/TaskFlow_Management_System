import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Plus,
  Layers,
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Sun,
  Moon,
  Bot,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { fetchTasks } from '../../services/taskService';
import { getDueRelativeLabel, isTaskOverdue } from '../../utils/taskUtils';
import UserAvatar from '../common/UserAvatar';

export default function Navbar({ onOpenMenu }) {
  const { preferences, toggleTheme, toggleBot, refreshKey, openCreateModal, openTaskDetails } =
    useTaskFlow();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchText, setSearchText] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || '';
    if (location.pathname === '/tasks') {
      setSearchText(q);
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    let active = true;
    async function loadAlerts() {
      setAlertsLoading(true);
      setAlertsError(null);
      try {
        const res = await fetchTasks({
          dueWithinDays: preferences.dueSoonDays || 3,
          sortBy: 'dueDate',
          order: 'asc',
          limit: 8,
        });
        if (active) setAlerts(res.data || []);
      } catch (err) {
        if (active) setAlertsError(err.message);
      } finally {
        if (active) setAlertsLoading(false);
      }
    }
    loadAlerts();
    return () => {
      active = false;
    };
  }, [refreshKey, preferences.dueSoonDays]);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchText.trim();
    navigate(trimmed ? `/tasks?search=${encodeURIComponent(trimmed)}` : '/tasks');
  };

  const isDark = preferences.theme === 'dark';

  return (
    <header className="theme-navbar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur-md transition-colors sm:px-6">
      {/* Left: Mobile Menu + Brand + Global Search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 lg:hidden">
          <div className="theme-gradient flex h-7 w-7 items-center justify-center rounded-lg text-white">
            <Layers className="h-4 w-4" />
          </div>
          <span className="hidden text-sm font-bold text-slate-900 dark:text-white sm:inline">
            TaskFlow
          </span>
        </Link>

        <form onSubmit={handleSearchSubmit} className="relative hidden w-full max-w-md sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search tasks by title or description..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
            aria-label="Global task search"
          />
        </form>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={() => openCreateModal()}
          className="theme-gradient theme-gradient-hover inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 sm:px-3.5"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Task</span>
        </button>

        {/* TaskBot quick toggle */}
        <button
          type="button"
          onClick={toggleBot}
          className="rounded-xl p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600 dark:text-slate-400 dark:hover:bg-brand-500/15 dark:hover:text-brand-400"
          title="Open TaskFlow Bot"
          aria-label="Toggle TaskFlow Bot"
        >
          <Bot className="h-[19px] w-[19px]" />
        </button>

        {/* Crisp Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-slate-800"
          title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
          aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span className="hidden md:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-brand-600" />
              <span className="hidden md:inline">Dark</span>
            </>
          )}
        </button>

        {/* Functional Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label={`Notifications (${alerts.length} upcoming or overdue)`}
            aria-expanded={notifOpen}
          >
            <Bell className="h-[19px] w-[19px]" />
            {alerts.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {alerts.length > 9 ? '9+' : alerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in dark:border-slate-700/80 dark:bg-slate-900 sm:w-96">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Deadline Alerts
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Overdue & due within {preferences.dueSoonDays} day
                    {preferences.dueSoonDays === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {alerts.length}
                </span>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {alertsLoading ? (
                  <p className="px-3 py-6 text-center text-xs text-slate-500">
                    Checking deadlines...
                  </p>
                ) : alertsError ? (
                  <div className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{alertsError}</span>
                  </div>
                ) : alerts.length === 0 ? (
                  <div className="px-3 py-8 text-center">
                    <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500" />
                    <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                      All caught up
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      No overdue or urgent deadlines right now.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {alerts.map((task) => {
                      const overdue = isTaskOverdue(task);
                      return (
                        <li key={task._id}>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              openTaskDetails(task);
                            }}
                            className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/80"
                          >
                            <div
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                overdue
                                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
                                  : 'bg-amber-50 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                              }`}
                            >
                              {overdue ? (
                                <AlertCircle className="h-4 w-4" />
                              ) : (
                                <CalendarClock className="h-4 w-4" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                {task.title}
                              </p>
                              <p
                                className={`mt-0.5 text-xs font-medium ${
                                  overdue
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {getDueRelativeLabel(task)} • {task.priority} priority
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="border-t border-slate-100 px-4 py-2.5 text-center dark:border-slate-800">
                <Link
                  to="/tasks?sortBy=dueDate&order=asc"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
                >
                  View all deadlines →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-6 w-px bg-slate-200 dark:bg-slate-700 sm:block" />

        {/* Profile Link with Uploaded Avatar */}
        <Link
          to="/settings"
          className="flex items-center gap-2.5 rounded-xl p-1 pr-2 transition hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
          title="Workspace profile & preferences"
        >
          <UserAvatar
            name={preferences.displayName}
            imageUrl={preferences.avatarUrl}
            size="sm"
          />
          <div className="hidden text-left md:block">
            <p className="max-w-[120px] truncate text-xs font-semibold leading-tight text-slate-900 dark:text-white">
              {preferences.displayName}
            </p>
            <p className="max-w-[120px] truncate text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              {preferences.roleTitle}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
