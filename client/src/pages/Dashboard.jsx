import { useNavigate } from 'react-router-dom';
import {
  ListTodo,
  Hourglass,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  Plus,
  RefreshCw,
  Bot,
  Sparkles,
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useTaskStats } from '../hooks/useTasks';
import StatCard from '../components/dashboard/StatCard';
import TaskChart from '../components/dashboard/TaskChart';
import RecentTasks from '../components/dashboard/RecentTasks';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import UserAvatar from '../components/common/UserAvatar';

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    preferences,
    refreshKey,
    openCreateModal,
    openTaskDetails,
    setBotOpen,
    loadMockData,
    mockBusy,
  } = useTaskFlow();
  const { stats, loading, isRefreshing, error, refetch } = useTaskStats(refreshKey);

  const firstName = (preferences.displayName || 'there').trim().split(/\s+/)[0];

  return (
    <div className="space-y-6">
      {/* Interactive Hero Welcome Banner */}
      <div className="theme-hero relative overflow-hidden rounded-2xl border p-6 shadow-card animate-fade-up">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar
              name={preferences.displayName}
              imageUrl={preferences.avatarUrl}
              size="lg"
            />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Welcome back, {firstName}
              </h1>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Live overview of your tasks, priorities, completion rate, and upcoming deadlines.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refetch}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setBotOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-medium text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
            >
              <Bot className="h-4 w-4" />
              Auto-Create Bot
            </button>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="theme-gradient theme-gradient-hover inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" />
              New Task
            </button>
          </div>
        </div>
      </div>

      {loading && !stats ? (
        <Loader label="Loading dashboard metrics..." variant="skeleton" />
      ) : error ? (
        <ErrorMessage
          title="Unable to load dashboard statistics"
          message={error}
          onRetry={refetch}
        />
      ) : (
        <>
          {/* Empty workspace helper CTA with explicit Mock Data option */}
          {stats?.total === 0 && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 p-5 animate-fade-up dark:border-brand-500/40 dark:bg-brand-500/10 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Your workspace is currently empty
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Create your first task, ask TaskFlow Bot to generate one automatically, or load 8
                  clearly labeled <span className="font-semibold">[Mock Data]</span> sample tasks.
                </p>
              </div>
              <button
                type="button"
                disabled={mockBusy}
                onClick={loadMockData}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {mockBusy ? 'Loading...' : 'Load Mock Data'}
              </button>
            </div>
          )}

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Tasks"
              value={stats?.total ?? 0}
              subtitle="Across all statuses"
              icon={ListTodo}
              accent="slate"
              delayClass="stagger-1"
              onClick={() => navigate('/tasks')}
            />
            <StatCard
              title="Pending"
              value={stats?.pending ?? 0}
              subtitle="Waiting to start"
              icon={Hourglass}
              accent="amber"
              delayClass="stagger-2"
              onClick={() => navigate('/tasks?status=Pending')}
            />
            <StatCard
              title="In Progress"
              value={stats?.inProgress ?? 0}
              subtitle="Currently active"
              icon={Clock3}
              accent="blue"
              delayClass="stagger-3"
              onClick={() => navigate('/in-progress')}
            />
            <StatCard
              title="Completed"
              value={stats?.completed ?? 0}
              subtitle={`${stats?.completionPercentage ?? 0}% completion rate`}
              icon={CheckCircle2}
              accent="emerald"
              delayClass="stagger-4"
              onClick={() => navigate('/completed')}
            />
            <StatCard
              title="Overdue"
              value={stats?.overdue ?? 0}
              subtitle="Past due & incomplete"
              icon={AlertTriangle}
              accent={stats?.overdue > 0 ? 'rose' : 'slate'}
              delayClass="stagger-5"
              onClick={() => navigate('/tasks?sortBy=dueDate&order=asc')}
            />
          </div>

          {/* Analytics Charts */}
          <TaskChart stats={stats} />

          {/* Recent Tasks & Upcoming Deadlines */}
          <RecentTasks
            recentTasks={stats?.recentTasks || []}
            upcomingDeadlines={stats?.upcomingDeadlines || []}
            onSelectTask={openTaskDetails}
          />
        </>
      )}
    </div>
  );
}
