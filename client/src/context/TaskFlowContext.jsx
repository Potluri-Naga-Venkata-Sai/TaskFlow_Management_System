import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  savePreferences,
  clearPreferences,
  isMockTask,
} from '../utils/taskUtils';
import { buildMockTasks } from '../utils/mockData';
import {
  createTask as createTaskApi,
  deleteTask as deleteTaskApi,
  updateTask as updateTaskApi,
  fetchTasks as fetchTasksApi,
  fetchTaskStats as fetchTaskStatsApi,
} from '../services/taskService';
import { clearTaskCaches } from '../hooks/useTasks';
import { useAuth } from './AuthContext';
import TaskForm from '../components/tasks/TaskForm';
import TaskDetails from '../components/tasks/TaskDetails';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TaskBot from '../components/common/TaskBot';

const TaskFlowContext = createContext(null);

export function TaskFlowProvider({ children }) {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState(() => loadPreferences());
  const [refreshKey, setRefreshKey] = useState(0);

  // Sync authenticated MongoDB user profile into display preferences automatically
  useEffect(() => {
    if (!user) return;
    setPreferences((prev) => ({
      ...prev,
      displayName: user.name || prev.displayName,
      roleTitle: user.roleTitle || prev.roleTitle,
      email: user.email || prev.email,
      avatarUrl: user.avatarUrl || '',
    }));
  }, [user]);

  // Shared live stats summary (single request reused by Sidebar + badges)
  const [statsSummary, setStatsSummary] = useState(null);
  const [mockBusy, setMockBusy] = useState(false);
  const [automationBusy, setAutomationBusy] = useState(false);
  const [automationLog, setAutomationLog] = useState([]);
  const [botOpen, setBotOpen] = useState(false);
  const digestShownRef = useRef(false);
  const autoEscalatedRef = useRef(false);

  // Global modal/drawer states
  const [formState, setFormState] = useState({
    isOpen: false,
    task: null,
    defaults: null,
  });
  const [selectedTask, setSelectedTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast feedback
  const [toasts, setToasts] = useState([]);
  const toastCounter = useRef(0);

  // Apply clean Light or Dark theme immediately to <html>
  useEffect(() => {
    const root = document.documentElement;
    const theme = preferences.theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  // Keep sidebar stats synced smoothly in background
  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const data = await fetchTaskStatsApi();
        if (active) setStatsSummary(data);
      } catch {
        // Active page displays API errors clearly
      }
    }
    loadSummary();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const triggerRefresh = useCallback(() => {
    clearTaskCaches();
    setRefreshKey((k) => k + 1);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updatePreferences = useCallback((partial) => {
    setPreferences((prev) => {
      const next = { ...prev, ...partial };
      savePreferences(next);
      return next;
    });
  }, []);

  const setTheme = useCallback((themeId) => {
    const normalized = themeId === 'dark' ? 'dark' : 'light';
    setPreferences((prev) => {
      const next = { ...prev, theme: normalized };
      savePreferences(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => {
      const nextTheme = prev.theme === 'dark' ? 'light' : 'dark';
      const next = { ...prev, theme: nextTheme };
      savePreferences(next);
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    clearPreferences();
    setPreferences(DEFAULT_PREFERENCES);
    showToast('Preferences reset to defaults.', 'success');
  }, [showToast]);

  const loadMockData = useCallback(async () => {
    if (mockBusy) return 0;
    setMockBusy(true);
    try {
      const samples = buildMockTasks();
      await Promise.all(samples.map((task) => createTaskApi(task)));
      triggerRefresh();
      showToast(`Loaded ${samples.length} labeled mock tasks.`, 'success');
      return samples.length;
    } catch (err) {
      showToast(err.message || 'Failed to load mock data.', 'error');
      return 0;
    } finally {
      setMockBusy(false);
    }
  }, [mockBusy, triggerRefresh, showToast]);

  const clearMockData = useCallback(async () => {
    if (mockBusy) return 0;
    setMockBusy(true);
    try {
      const res = await fetchTasksApi({ search: '[Mock Data]', limit: 100 });
      const mockItems = (res.data || []).filter(isMockTask);
      if (mockItems.length === 0) {
        showToast('No mock tasks found to remove.', 'success');
        return 0;
      }
      await Promise.all(mockItems.map((task) => deleteTaskApi(task._id)));
      triggerRefresh();
      showToast(`Removed ${mockItems.length} mock task${mockItems.length === 1 ? '' : 's'}.`, 'success');
      return mockItems.length;
    } catch (err) {
      showToast(err.message || 'Failed to remove mock data.', 'error');
      return 0;
    } finally {
      setMockBusy(false);
    }
  }, [mockBusy, triggerRefresh, showToast]);

  const appendAutomationLog = useCallback((summary, count) => {
    const time = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setAutomationLog((prev) => [{ id: Date.now() + Math.random(), time, summary, count }, ...prev].slice(0, 6));
  }, []);

  /**
   * Real automation agent rule: fetches overdue incomplete tasks from MongoDB
   * and escalates any Low or Medium priority tasks to High.
   */
  const runOverdueEscalation = useCallback(
    async ({ silent = false } = {}) => {
      if (automationBusy) return [];
      setAutomationBusy(true);
      try {
        const res = await fetchTasksApi({ overdue: 'true', limit: 100 });
        const toEscalate = (res.data || []).filter((task) => task.priority !== 'High');
        if (toEscalate.length === 0) {
          if (!silent) {
            showToast('All overdue tasks are already High priority.', 'success');
          }
          appendAutomationLog('Checked overdue tasks — no escalation needed', 0);
          return [];
        }
        const updated = await Promise.all(
          toEscalate.map((task) => updateTaskApi(task._id, { priority: 'High' }))
        );
        triggerRefresh();
        const docs = updated.map((r) => r.data);
        appendAutomationLog(
          `Auto-escalated ${docs.length} overdue task${docs.length === 1 ? '' : 's'} to High`,
          docs.length
        );
        showToast(
          `Agent escalated ${docs.length} overdue task${docs.length === 1 ? '' : 's'} to High priority.`,
          'success'
        );
        return docs;
      } catch (err) {
        if (!silent) {
          showToast(err.message || 'Failed to run overdue escalation.', 'error');
        }
        return [];
      } finally {
        setAutomationBusy(false);
      }
    },
    [automationBusy, appendAutomationLog, triggerRefresh, showToast]
  );

  // Run morning daily digest toast & optional auto-escalation once per session
  useEffect(() => {
    if (!statsSummary || !user) return;
    if (preferences.dailyDigestToast && !digestShownRef.current && statsSummary.total > 0) {
      digestShownRef.current = true;
      const msg =
        statsSummary.overdue > 0
          ? `Daily Digest: ${statsSummary.overdue} overdue, ${statsSummary.inProgress} active (${statsSummary.completionPercentage}% done).`
          : `Daily Digest: ${statsSummary.inProgress} active, ${statsSummary.pending} pending — zero overdue!`;
      showToast(msg, 'success');
    }
    if (
      preferences.autoEscalateOverdue &&
      !autoEscalatedRef.current &&
      statsSummary.overdue > 0
    ) {
      autoEscalatedRef.current = true;
      runOverdueEscalation({ silent: true });
    }
  }, [statsSummary, user, preferences.dailyDigestToast, preferences.autoEscalateOverdue, showToast, runOverdueEscalation]);

  const openCreateModal = useCallback((defaults = null) => {
    setFormState({ isOpen: true, task: null, defaults });
  }, []);

  const openEditModal = useCallback((task) => {
    setSelectedTask(null);
    setFormState({ isOpen: true, task, defaults: null });
  }, []);

  const closeFormModal = useCallback(() => {
    setFormState({ isOpen: false, task: null, defaults: null });
  }, []);

  const openTaskDetails = useCallback((task) => {
    setSelectedTask(task);
  }, []);

  const closeTaskDetails = useCallback(() => {
    setSelectedTask(null);
  }, []);

  const requestDeleteTask = useCallback((task) => {
    setDeleteTarget(task);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTaskApi(deleteTarget._id);
      if (selectedTask && selectedTask._id === deleteTarget._id) {
        setSelectedTask(null);
      }
      setDeleteTarget(null);
      triggerRefresh();
      showToast('Task deleted successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete task.', 'error');
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, selectedTask, triggerRefresh, showToast]);

  const handleQuickStatusChange = useCallback(
    async (taskId, nextStatus) => {
      try {
        const response = await updateTaskApi(taskId, { status: nextStatus });
        if (selectedTask && selectedTask._id === taskId) {
          setSelectedTask(response.data);
        }
        triggerRefresh();
        showToast(
          nextStatus === 'Completed'
            ? 'Nice! Task marked as Completed.'
            : `Status updated to "${nextStatus}".`,
          'success'
        );
      } catch (err) {
        showToast(err.message || 'Failed to update task status.', 'error');
      }
    },
    [selectedTask, triggerRefresh, showToast]
  );

  const handleTaskSaved = useCallback(
    (savedTask, mode) => {
      closeFormModal();
      triggerRefresh();
      showToast(
        mode === 'edit' ? 'Task updated successfully.' : 'Task created successfully.',
        'success'
      );
      if (selectedTask && selectedTask._id === savedTask._id) {
        setSelectedTask(savedTask);
      }
    },
    [closeFormModal, triggerRefresh, showToast, selectedTask]
  );

  const value = {
    preferences,
    updatePreferences,
    setTheme,
    toggleTheme,
    resetPreferences,
    refreshKey,
    triggerRefresh,
    statsSummary,
    mockBusy,
    loadMockData,
    clearMockData,
    automationBusy,
    automationLog,
    runOverdueEscalation,
    botOpen,
    setBotOpen,
    toggleBot: () => setBotOpen((o) => !o),
    openCreateModal,
    openEditModal,
    openTaskDetails,
    requestDeleteTask,
    handleQuickStatusChange,
    showToast,
  };

  return (
    <TaskFlowContext.Provider value={value}>
      {children}

      {/* Global Create / Edit Task Modal */}
      <TaskForm
        isOpen={formState.isOpen}
        task={formState.task}
        defaults={formState.defaults}
        onClose={closeFormModal}
        onSaved={handleTaskSaved}
      />

      {/* Global Task Details Slide-Over */}
      <TaskDetails
        task={selectedTask}
        onClose={closeTaskDetails}
        onEdit={(task) => openEditModal(task)}
        onDelete={(task) => requestDeleteTask(task)}
        onStatusChange={handleQuickStatusChange}
      />

      {/* Global Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete task?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      {/* Floating TaskFlow Bot Assistant */}
      <TaskBot />

      {/* Toast Notifications (shifted above bot launcher) */}
      <div
        className="pointer-events-none fixed bottom-24 left-5 right-5 z-[60] flex max-w-sm flex-col gap-2.5 sm:left-auto sm:right-24 sm:bottom-5"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm shadow-xl animate-scale-in dark:bg-slate-900 ${
                isSuccess
                  ? 'border-emerald-200/90 text-slate-800 dark:border-emerald-500/30 dark:text-slate-100'
                  : 'border-rose-200/90 text-rose-800 dark:border-rose-500/30 dark:text-rose-200'
              }`}
              role="status"
            >
              {isSuccess ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              )}
              <span className="flex-1 font-medium">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </TaskFlowContext.Provider>
  );
}

export function useTaskFlow() {
  const ctx = useContext(TaskFlowContext);
  if (!ctx) {
    throw new Error('useTaskFlow must be used within a TaskFlowProvider');
  }
  return ctx;
}
