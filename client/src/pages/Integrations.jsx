import { useState, useMemo } from 'react';
import {
  Calendar,
  Mail,
  Download,
  ExternalLink,
  Plus,
  CheckCircle2,
  Sparkles,
  Info,
  Clock,
  Flag,
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useTasks } from '../hooks/useTasks';
import { createTask } from '../services/taskService';
import {
  buildGoogleCalendarUrl,
  buildGmailComposeUrl,
  downloadICSFile,
  parseEmailToTask,
} from '../utils/integrations';
import { formatDate, PRIORITY_STYLES, STATUS_STYLES } from '../utils/taskUtils';

export default function Integrations() {
  const { preferences, updatePreferences, refreshKey, triggerRefresh, openTaskDetails, showToast } =
    useTaskFlow();

  const { tasks, loading } = useTasks(
    { sortBy: 'dueDate', order: 'asc', page: 1, limit: 50 },
    refreshKey
  );

  // Email-to-Task state
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [importing, setImporting] = useState(false);

  const scheduledTasks = useMemo(
    () => tasks.filter((task) => Boolean(task.dueDate)),
    [tasks]
  );

  const parsedDraft = useMemo(() => {
    if (!subject.trim() && !body.trim()) return null;
    return parseEmailToTask({ sender, subject, body });
  }, [sender, subject, body]);

  const handleExportAllICS = () => {
    if (scheduledTasks.length === 0) {
      showToast('No tasks with due dates found to export.', 'error');
      return;
    }
    downloadICSFile('taskflow-schedule.ics', scheduledTasks, {
      reminderMinutes: preferences.calendarReminderMinutes || 60,
      includeDescription: preferences.calendarIncludeDescription !== false,
    });
    showToast(`Exported ${scheduledTasks.length} scheduled task(s) to .ics calendar file.`, 'success');
  };

  const handleImportEmailTask = async (e) => {
    e.preventDefault();
    if (!parsedDraft) return;
    setImporting(true);
    try {
      const res = await createTask(parsedDraft);
      setSender('');
      setSubject('');
      setBody('');
      triggerRefresh();
      showToast(`Scheduled "${res.data.title}" from email.`, 'success');
    } catch (err) {
      showToast(err.message || 'Unable to create task from email.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleFillSampleEmail = () => {
    setSender('manager@company.com');
    setSubject('URGENT: Submit Internship API Assessment Demo');
    setBody('Hi Sai,\n\nPlease share the TaskFlow REST API docs and updated Postman collection by tomorrow EOD.\n\nThanks!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Integrations &amp; Scheduling
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Schedule TaskFlow deadlines in Google Calendar / Apple / Outlook and turn Gmail
            messages into tracked MongoDB tasks.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportAllICS}
          disabled={scheduledTasks.length === 0}
          className="theme-gradient theme-gradient-hover btn-shimmer inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export All to Calendar (.ics)
        </button>
      </div>

      {/* Transparency Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-200/80 bg-brand-50/75 px-4 py-3 text-xs leading-relaxed text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
        <p>
          <span className="font-semibold">Zero-config browser integrations active:</span> Google
          Calendar links, standard <code className="font-mono text-xs">.ics</code> calendar exports
          (with alarm reminders), Gmail Compose links, and the Email-to-Task parser work immediately
          without API keys. Automatic two-way background sync would require Google Cloud OAuth 2.0
          credentials.
        </p>
      </div>

      {/* Two Main Integration Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Google Calendar / .ics Integration Card */}
        <section className="card-surface flex flex-col justify-between p-6 animate-fade-up">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-200/70 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/30">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Google Calendar &amp; .ics Sync
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Google Calendar, Apple Calendar &amp; Outlook
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                <CheckCircle2 className="h-3 w-3" />
                Ready
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3.5 dark:bg-slate-800/50">
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Tasks with Due Dates
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {scheduledTasks.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Default Alarm Lead
                </p>
                <p className="mt-1 text-2xl font-extrabold text-brand-600 dark:text-brand-400">
                  {preferences.calendarReminderMinutes === 1440
                    ? '1d'
                    : `${preferences.calendarReminderMinutes || 60}m`}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="cal-reminder"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Calendar Reminder Lead Time (.ics VALARM)
                </label>
                <select
                  id="cal-reminder"
                  value={preferences.calendarReminderMinutes || 60}
                  onChange={(e) =>
                    updatePreferences({ calendarReminderMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value={15}>15 minutes before</option>
                  <option value={30}>30 minutes before</option>
                  <option value={60}>1 hour before</option>
                  <option value={1440}>1 day before</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Include full task description in events
                </span>
                <input
                  type="checkbox"
                  checked={preferences.calendarIncludeDescription !== false}
                  onChange={(e) =>
                    updatePreferences({ calendarIncludeDescription: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportAllICS}
            disabled={scheduledTasks.length === 0}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 disabled:opacity-50 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
          >
            <Download className="h-4 w-4" />
            Download taskflow-schedule.ics ({scheduledTasks.length} events)
          </button>
        </section>

        {/* Gmail / Email-to-Task Parser Card */}
        <section className="card-surface p-6 animate-fade-up stagger-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Gmail &amp; Email-to-Task Scheduler
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Paste an email to auto-extract title, priority &amp; due date
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFillSampleEmail}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Sparkles className="h-3 w-3 text-brand-500" />
              Sample
            </button>
          </div>

          <form onSubmit={handleImportEmailTask} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="From: sender@gmail.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject line"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder='Paste email body (e.g. "Please finish the report by tomorrow urgent")...'
              className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            {parsedDraft && (
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                  Detected Task Preview:
                </p>
                <p className="mt-1 font-bold text-slate-900 dark:text-white">{parsedDraft.title}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Flag className="h-3 w-3 text-brand-500" />
                    {parsedDraft.priority} priority
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Clock className="h-3 w-3 text-amber-500" />
                    {parsedDraft.dueDate ? formatDate(parsedDraft.dueDate) : 'No due date detected'}
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={!parsedDraft || importing}
              className="theme-gradient theme-gradient-hover btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-45"
            >
              <Plus className="h-4 w-4" />
              {importing ? 'Scheduling...' : 'Create Scheduled Task in MongoDB'}
            </button>
          </form>
        </section>
      </div>

      {/* Per-Task Quick Scheduling Table */}
      <section className="card-surface overflow-hidden animate-fade-up stagger-3">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Quick Schedule &amp; Share Tasks
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Open any task directly in Google Calendar, download its .ics invite, or share it via
            Gmail Compose.
          </p>
        </div>

        {loading && tasks.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">
            No tasks available yet. Create one or import from the Gmail parser above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {tasks.slice(0, 12).map((task) => {
              const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
              const sStyle = STATUS_STYLES[task.status] || STATUS_STYLES.Pending;
              return (
                <li
                  key={task._id}
                  className="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    onClick={() => openTaskDetails(task)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-sm font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400">
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`rounded-full px-2 py-0.5 font-medium ${pStyle.badge}`}>
                        {task.priority}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 font-medium ${sStyle.badge}`}>
                        {task.status}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
                      </span>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildGoogleCalendarUrl(
                        task,
                        preferences.calendarIncludeDescription !== false
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      GCal
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        downloadICSFile(
                          `${task.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'task'}.ics`,
                          [task],
                          {
                            reminderMinutes: preferences.calendarReminderMinutes || 60,
                            includeDescription: preferences.calendarIncludeDescription !== false,
                          }
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      .ics
                    </button>
                    <a
                      href={buildGmailComposeUrl(task)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Gmail
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
