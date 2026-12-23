import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  FlaskConical,
  Trash2,
  Bot,
  Sparkles,
  Flame,
  TrendingUp,
  ArrowRight,
  Keyboard,
  RefreshCw,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { useTasks } from '../../hooks/useTasks';
import { parseSortValue, isMockTask } from '../../utils/taskUtils';
import TaskFilters from './TaskFilters';
import TaskTable from './TaskTable';
import TaskCard from './TaskCard';
import Loader from '../common/Loader';
import ErrorMessage from '../common/ErrorMessage';
import EmptyState from '../common/EmptyState';

export default function TaskCollectionView({
  title,
  subtitle,
  fixedStatus = '',
  syncUrl = false,
  emptyTitle = 'No tasks found',
  emptyDescription = 'Create a new task or adjust your search and filter criteria.',
  emptyIcon = ListTodo,
}) {
  const {
    preferences,
    refreshKey,
    statsSummary,
    mockBusy,
    loadMockData,
    clearMockData,
    setBotOpen,
    openCreateModal,
    openEditModal,
    openTaskDetails,
    requestDeleteTask,
    handleQuickStatusChange,
  } = useTaskFlow();

  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = syncUrl ? searchParams.get('search') || '' : '';
  const initialStatus = fixedStatus || (syncUrl ? searchParams.get('status') || '' : '');
  const initialPriority = syncUrl ? searchParams.get('priority') || '' : '';
  const initialSortBy = syncUrl ? searchParams.get('sortBy') : null;
  const initialOrder = syncUrl ? searchParams.get('order') : null;
  const initialSortValue =
    initialSortBy && initialOrder ? `${initialSortBy}:${initialOrder}` : preferences.defaultSort;

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState(initialPriority);
  const [sortValue, setSortValue] = useState(initialSortValue);
  const [viewMode, setViewMode] = useState(preferences.defaultView || 'table');
  const [page, setPage] = useState(1);

  const { sortBy, order } = parseSortValue(sortValue);

  const { tasks, pagination, loading, isRefreshing, error, updateParams, refetch } = useTasks(
    {
      search: initialSearch,
      status: initialStatus,
      priority: initialPriority,
      sortBy,
      order,
      page: 1,
      limit: preferences.itemsPerPage || 10,
    },
    refreshKey
  );

  useEffect(() => {
    if (!syncUrl) return;
    const urlSearch = searchParams.get('search') || '';
    const urlStatus = fixedStatus || searchParams.get('status') || '';
    const urlPriority = searchParams.get('priority') || '';
    const urlSortBy = searchParams.get('sortBy');
    const urlOrder = searchParams.get('order');

    setSearchInput(urlSearch);
    setStatusFilter(urlStatus);
    setPriorityFilter(urlPriority);

    const nextSort =
      urlSortBy && urlOrder ? `${urlSortBy}:${urlOrder}` : preferences.defaultSort;
    setSortValue(nextSort);
    setPage(1);

    const parsed = parseSortValue(nextSort);
    updateParams({
      search: urlSearch,
      status: urlStatus,
      priority: urlPriority,
      sortBy: parsed.sortBy,
      order: parsed.order,
      page: 1,
      limit: preferences.itemsPerPage || 10,
    });
  }, [
    syncUrl,
    searchParams,
    fixedStatus,
    preferences.defaultSort,
    preferences.itemsPerPage,
    updateParams,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      updateParams({ search: searchInput.trim(), page: 1 });
      setPage(1);
      if (syncUrl) {
        const next = new URLSearchParams(searchParams);
        if (searchInput.trim()) next.set('search', searchInput.trim());
        else next.delete('search');
        if (next.toString() !== searchParams.toString()) {
          setSearchParams(next, { replace: true });
        }
      }
    }, 280);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    updateParams({ limit: preferences.itemsPerPage || 10, page: 1 });
    setPage(1);
  }, [preferences.itemsPerPage, updateParams]);

  const applyUrlParam = (key, value) => {
    if (!syncUrl) return;
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
    updateParams({ status: value, page: 1 });
    applyUrlParam('status', value);
  };

  const handlePriorityChange = (value) => {
    setPriorityFilter(value);
    setPage(1);
    updateParams({ priority: value, page: 1 });
    applyUrlParam('priority', value);
  };

  const handleSortChange = (value) => {
    setSortValue(value);
    setPage(1);
    const parsed = parseSortValue(value);
    updateParams({ sortBy: parsed.sortBy, order: parsed.order, page: 1 });
    if (syncUrl) {
      const next = new URLSearchParams(searchParams);
      next.set('sortBy', parsed.sortBy);
      next.set('order', parsed.order);
      setSearchParams(next, { replace: true });
    }
  };

  const handleClearFilters = () => {
    const defaultSortParsed = parseSortValue(preferences.defaultSort);
    setSearchInput('');
    setStatusFilter(fixedStatus);
    setPriorityFilter('');
    setSortValue(preferences.defaultSort);
    setPage(1);
    updateParams({
      search: '',
      status: fixedStatus,
      priority: '',
      sortBy: defaultSortParsed.sortBy,
      order: defaultSortParsed.order,
      page: 1,
    });
    if (syncUrl) {
      setSearchParams({}, { replace: true });
    }
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    updateParams({ page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      (!fixedStatus && statusFilter) ||
      priorityFilter ||
      sortValue !== preferences.defaultSort
  );

  const visibleMockCount = tasks.filter(isMockTask).length;
  const rangeStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const rangeEnd = Math.min(pagination.total, pagination.page * pagination.limit);

  const totalAll = statsSummary?.total ?? 0;
  const completionPct = statsSummary?.completionPercentage ?? 0;
  const highCount = statsSummary?.priorityDistribution?.High ?? 0;
  const overdueCount = statsSummary?.overdue ?? 0;
  const sectionShare = totalAll > 0 ? Math.round((pagination.total / totalAll) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            {isRefreshing && !loading && (
              <RefreshCw
                className="h-4 w-4 animate-spin text-brand-500"
                aria-label="Syncing latest data"
              />
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!loading && !error && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {pagination.total} task{pagination.total === 1 ? '' : 's'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setBotOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-medium text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
          >
            <Bot className="h-4 w-4" />
            Ask Bot
          </button>
          <button
            type="button"
            onClick={() => openCreateModal(fixedStatus ? { status: fixedStatus } : null)}
            className="theme-gradient theme-gradient-hover inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Explicit Mock Data Transparency Banner */}
      {visibleMockCount > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-cyan-200/80 bg-cyan-50/75 px-4 py-3 text-sm text-cyan-900 animate-fade-up dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 sm:items-center">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400 sm:mt-0" />
            <p className="text-xs leading-relaxed sm:text-sm">
              <span className="font-semibold">Mock Data Active:</span> Tasks tagged{' '}
              <span className="rounded bg-cyan-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold dark:bg-cyan-500/20">
                Mock
              </span>{' '}
              are sample records stored in MongoDB for previewing the dashboard.
            </p>
          </div>
          <button
            type="button"
            disabled={mockBusy}
            onClick={clearMockData}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-300 bg-white px-3 py-1.5 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100 disabled:opacity-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-200 dark:hover:bg-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Mock Data
          </button>
        </div>
      )}

      {/* Filters Bar */}
      <TaskFilters
        search={searchInput}
        status={statusFilter}
        priority={priorityFilter}
        sortValue={sortValue}
        showStatusFilter={!fixedStatus}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onSearchChange={setSearchInput}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
        onSortChange={handleSortChange}
        onClear={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Content Area — renders cached data instantly with smooth opacity hint */}
      {loading && tasks.length === 0 ? (
        <Loader label="Loading tasks..." variant="skeleton" />
      ) : error ? (
        <ErrorMessage title="Could not load tasks" message={error} onRetry={refetch} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={hasActiveFilters ? 'No matching tasks' : emptyTitle}
          description={
            hasActiveFilters
              ? 'Try clearing your search term or relaxing the selected filters.'
              : emptyDescription
          }
          actionLabel="Create Task"
          onAction={() => openCreateModal(fixedStatus ? { status: fixedStatus } : null)}
          mockActionLabel={!hasActiveFilters ? 'Load Mock Data (8)' : undefined}
          onMockAction={!hasActiveFilters ? loadMockData : undefined}
          secondaryLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onSecondaryAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      ) : viewMode === 'table' ? (
        <TaskTable
          tasks={tasks}
          compact={preferences.compactDensity}
          isRefreshing={isRefreshing}
          onSelect={openTaskDetails}
          onEdit={openEditModal}
          onDelete={requestDeleteTask}
          onStatusChange={handleQuickStatusChange}
        />
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 transition-opacity duration-150 sm:grid-cols-2 xl:grid-cols-3 ${
            isRefreshing ? 'opacity-70' : 'opacity-100'
          }`}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onSelect={openTaskDetails}
              onEdit={openEditModal}
              onDelete={requestDeleteTask}
              onStatusChange={handleQuickStatusChange}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {!loading && !error && pagination.total > 0 && pagination.totalPages > 1 && (
        <div className="card-surface flex flex-col items-center justify-between gap-3 px-5 py-3.5 text-sm sm:flex-row">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing{' '}
            <span className="font-semibold text-slate-800 dark:text-white">{rangeStart}</span>–
            <span className="font-semibold text-slate-800 dark:text-white">{rangeEnd}</span> of{' '}
            <span className="font-semibold text-slate-800 dark:text-white">{pagination.total}</span>{' '}
            tasks
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!pagination.hasPrevPage}
              onClick={() => handlePageChange(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => handlePageChange(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Rich Below-Section Insights & Quick Actions (eliminates empty void cleanly!) */}
      <section className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3 animate-fade-up">
        {/* Card 1: Section Share & Momentum */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Workspace Pulse
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            {completionPct}%{' '}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              overall done
            </span>
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="theme-gradient h-full rounded-full transition-all duration-700"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            This view represents <span className="font-semibold text-slate-700 dark:text-slate-200">{sectionShare}%</span> of all {totalAll} tracked tasks.
          </p>
        </div>

        {/* Card 2: Smart Shortcuts */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Quick Actions
            </span>
            <Sparkles className="h-4 w-4 text-brand-500" />
          </div>
          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={() => handlePriorityChange('High')}
              className="flex w-full items-center justify-between rounded-xl bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
            >
              <span className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5" />
                Focus High Priority ({highCount})
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setBotOpen(true)}
              className="flex w-full items-center justify-between rounded-xl bg-brand-50/80 px-3 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
            >
              <span className="flex items-center gap-2">
                <Bot className="h-3.5 w-3.5" />
                Auto-create task with Bot
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={mockBusy}
              onClick={loadMockData}
              className="flex w-full items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span className="flex items-center gap-2">
                <FlaskConical className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                Add sample Mock Data (8)
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Card 3: Focus & Productivity Tips */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Tips & Navigation
            </span>
            <Keyboard className="h-4 w-4 text-slate-400" />
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
              Click any checkbox to toggle completion in one click.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              {overdueCount > 0 ? (
                <span>
                  You have{' '}
                  <Link
                    to="/tasks?sortBy=dueDate&order=asc"
                    className="font-semibold text-rose-600 underline dark:text-rose-400"
                  >
                    {overdueCount} overdue task{overdueCount === 1 ? '' : 's'}
                  </Link>{' '}
                  needing attention.
                </span>
              ) : (
                'Zero overdue tasks — great momentum today!'
              )}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
              Switch between Table and Cards or toggle Dark Mode anytime.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
