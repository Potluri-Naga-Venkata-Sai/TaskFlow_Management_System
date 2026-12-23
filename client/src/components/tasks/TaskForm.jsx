import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { TASK_PRIORITIES, TASK_STATUSES, toDateInputValue } from '../../utils/taskUtils';
import { createTask, updateTask } from '../../services/taskService';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Pending',
  dueDate: '',
};

export default function TaskForm({ isOpen, task, defaults, onClose, onSaved }) {
  const isEditing = Boolean(task && task._id);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (isEditing) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'Medium',
        status: task.status || 'Pending',
        dueDate: toDateInputValue(task.dueDate),
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        ...(defaults || {}),
      });
    }
    setFieldErrors({});
    setApiError(null);
  }, [isOpen, isEditing, task, defaults]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const errors = {};
    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      errors.title = 'Task title is required.';
    } else if (trimmedTitle.length > 120) {
      errors.title = 'Task title cannot exceed 120 characters.';
    }

    if (form.description.length > 2000) {
      errors.description = 'Description cannot exceed 2000 characters.';
    }

    if (!TASK_PRIORITIES.includes(form.priority)) {
      errors.priority = 'Please select a valid priority.';
    }

    if (!TASK_STATUSES.includes(form.status)) {
      errors.status = 'Please select a valid status.';
    }

    if (form.dueDate) {
      const parsed = new Date(form.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.dueDate = 'Please provide a valid date.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (apiError) setApiError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate ? form.dueDate : null,
    };

    try {
      const res = isEditing
        ? await updateTask(task._id, payload)
        : await createTask(payload);
      onSaved?.(res.data, isEditing ? 'edit' : 'create');
    } catch (err) {
      setApiError(err.message || 'Unable to save task. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] animate-fade-in"
        onClick={submitting ? undefined : onClose}
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 animate-scale-in dark:bg-slate-900 dark:ring-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="task-form-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? 'Update task details, priority, status, or deadline.'
                : 'Add a new task to your TaskFlow workspace.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {apiError && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-title"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Task Title <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">{form.title.length}/120</span>
            </div>
            <input
              id="task-title"
              type="text"
              value={form.title}
              onChange={handleChange('title')}
              maxLength={120}
              placeholder="e.g., Implement API pagination middleware"
              autoFocus
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                fieldErrors.title
                  ? 'border-rose-300 bg-rose-50/40 focus:border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-300 bg-white focus:border-brand-500 focus:ring-brand-500/20 dark:border-slate-700'
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Description
              </label>
              <span className="text-[11px] text-slate-400">{form.description.length}/2000</span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              value={form.description}
              onChange={handleChange('description')}
              maxLength={2000}
              placeholder="Add helpful context, acceptance criteria, or notes..."
              className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                fieldErrors.description
                  ? 'border-rose-300 bg-rose-50/40 focus:border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-300 bg-white focus:border-brand-500 focus:ring-brand-500/20 dark:border-slate-700'
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Priority + Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={form.priority}
                onChange={handleChange('priority')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-status"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Status
              </label>
              <select
                id="task-status"
                value={form.status}
                onChange={handleChange('status')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-due-date"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Due Date
              </label>
              {form.dueDate && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, dueDate: '' }))}
                  className="text-xs font-medium text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Clear date
                </button>
              )}
            </div>
            <input
              id="task-due-date"
              type="date"
              value={form.dueDate}
              onChange={handleChange('dueDate')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-300 transition hover:bg-slate-50 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-slate-900"
            >
              {submitting && (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
