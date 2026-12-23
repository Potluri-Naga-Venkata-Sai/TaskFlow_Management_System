export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

export const PREFERENCES_STORAGE_KEY = 'taskflow_preferences_v1';
export const MOCK_DATA_TAG = '[Mock Data]';

export const THEME_OPTIONS = [
  {
    id: 'light',
    label: 'Light',
    subtitle: 'Warm alabaster & burgundy',
    swatch: '#faf7f8',
    accent: '#881337',
    ring: 'ring-rose-200',
  },
  {
    id: 'dark',
    label: 'Dark',
    subtitle: 'Obsidian night & wine',
    swatch: '#140c10',
    accent: '#be123c',
    ring: 'ring-rose-900',
  },
];

export function normalizeTheme(theme) {
  return theme === 'dark' ? 'dark' : 'light';
}

export const DEFAULT_PREFERENCES = {
  displayName: 'Alex Morgan',
  roleTitle: 'Product Developer',
  email: 'alex.morgan@local.workspace',
  avatarUrl: '',
  theme: 'light',
  defaultView: 'table',
  defaultSort: 'createdAt:desc',
  itemsPerPage: 10,
  compactDensity: false,
  dueSoonDays: 3,
  autoEscalateOverdue: false,
  autoKeywordPriority: true,
  dailyDigestToast: true,
  calendarReminderMinutes: 60,
  calendarIncludeDescription: true,
};

export function loadPreferences() {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      theme: normalizeTheme(parsed.theme),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs) {
  try {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPreferences() {
  window.localStorage.removeItem(PREFERENCES_STORAGE_KEY);
}

export function isMockTask(task) {
  if (!task) return false;
  return (
    String(task.description || '').includes(MOCK_DATA_TAG) ||
    String(task.title || '').includes(MOCK_DATA_TAG)
  );
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function parseSortValue(sortValue = 'createdAt:desc') {
  const [sortBy, order] = sortValue.split(':');
  return {
    sortBy: sortBy || 'createdAt',
    order: order === 'asc' ? 'asc' : 'desc',
  };
}

export function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function isTaskOverdue(task) {
  if (!task || !task.dueDate || task.status === 'Completed') return false;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const now = new Date();
  const startOfTodayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  return due < startOfTodayUTC;
}

export function getDueRelativeLabel(task) {
  if (!task?.dueDate) return null;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return null;

  const now = new Date();
  const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueUTC = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const diffDays = Math.round((dueUTC - todayUTC) / (1000 * 60 * 60 * 24));

  if (task.status === 'Completed') return formatDate(task.dueDate);
  if (diffDays < -1) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === -1) return '1d overdue';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `In ${diffDays}d`;
  return formatDate(task.dueDate);
}

export const PRIORITY_STYLES = {
  High: {
    badge:
      'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
    dot: 'bg-rose-500',
    bar: '#f43f5e',
  },
  Medium: {
    badge:
      'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    dot: 'bg-amber-500',
    bar: '#f59e0b',
  },
  Low: {
    badge:
      'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
    dot: 'bg-sky-500',
    bar: '#0ea5e9',
  },
};

export const STATUS_STYLES = {
  Pending: {
    badge:
      'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    dot: 'bg-amber-500',
    chart: '#f59e0b',
  },
  'In Progress': {
    badge:
      'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/90 dark:bg-brand-500/20 dark:text-brand-300 dark:ring-brand-500/35',
    dot: 'bg-brand-600 dark:bg-brand-400',
    chart: '#881337',
  },
  Completed: {
    badge:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
    dot: 'bg-emerald-500',
    chart: '#10b981',
  },
};
