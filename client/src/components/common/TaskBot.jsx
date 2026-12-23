import { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  CheckCircle2,
  BarChart3,
  Calendar,
  Flag,
  Wand2,
} from 'lucide-react';
import { useTaskFlow } from '../../context/TaskFlowContext';
import { createTask, fetchTaskStats } from '../../services/taskService';
import { parseBotCommand } from '../../utils/mockData';
import { PRIORITY_STYLES, STATUS_STYLES, formatDate } from '../../utils/taskUtils';

const QUICK_CHIPS = [
  'Create a task automatically',
  'Daily briefing',
  'Plan sprint for Portfolio app',
  'Auto-prioritize overdue',
  'Show my stats',
];

const INITIAL_MESSAGES = [
  {
    id: 'welcome-1',
    role: 'bot',
    text: 'Hi! I am TaskFlow Agent — your built-in rule-based automation assistant. I can auto-create tasks, break a goal into a 4-task sprint, escalate overdue tasks to High priority, or give you a daily briefing using live MongoDB data.',
    timestamp: 'Just now',
  },
];

export default function TaskBot() {
  const {
    preferences,
    botOpen,
    setBotOpen,
    toggleBot,
    triggerRefresh,
    openTaskDetails,
    loadMockData,
    clearMockData,
    runOverdueEscalation,
    showToast,
  } = useTaskFlow();

  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(1);

  useEffect(() => {
    if (botOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
  }, [botOpen, messages.length, busy]);

  const appendMessage = (msg) => {
    idRef.current += 1;
    const now = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setMessages((prev) => [...prev, { id: `msg-${idRef.current}`, timestamp: now, ...msg }]);
  };

  const runCommand = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || busy) return;

    appendMessage({ role: 'user', text: trimmed });
    setInput('');
    setBusy(true);

    try {
      const parsed = parseBotCommand(trimmed, {
        autoKeywordPriority: preferences.autoKeywordPriority,
      });

      if (parsed.type === 'create_task') {
        const res = await createTask(parsed.payload);
        triggerRefresh();
        showToast(
          parsed.isAuto
            ? `TaskFlow Agent auto-created "${res.data.title}".`
            : `TaskFlow Agent created "${res.data.title}".`,
          'success'
        );
        appendMessage({
          role: 'bot',
          text: parsed.isAuto
            ? 'Done! I automatically generated and saved this task to MongoDB:'
            : 'Got it! I parsed your request and created this task in MongoDB:',
          task: res.data,
        });
      } else if (parsed.type === 'plan_goal') {
        const created = await Promise.all(parsed.tasks.map((task) => createTask(task)));
        triggerRefresh();
        showToast(`Agent planned ${created.length} tasks for "${parsed.goal}".`, 'success');
        appendMessage({
          role: 'bot',
          text: `Sprint planned! I broke "${parsed.goal}" into ${created.length} structured MongoDB tasks with staggered deadlines:`,
          taskList: created.map((r) => r.data),
        });
      } else if (parsed.type === 'escalate_overdue') {
        const escalated = await runOverdueEscalation();
        appendMessage({
          role: 'bot',
          text:
            escalated.length > 0
              ? `Escalated ${escalated.length} overdue task${escalated.length === 1 ? '' : 's'} to High priority in MongoDB:`
              : 'All clear! No Low/Medium overdue tasks needed escalation.',
          taskList: escalated.length > 0 ? escalated : undefined,
        });
      } else if (parsed.type === 'daily_briefing') {
        const stats = await fetchTaskStats();
        const topTask = stats.upcomingDeadlines?.[0];
        const suggestion =
          stats.overdue > 0
            ? `Recommended action: Run "auto-prioritize overdue" to escalate ${stats.overdue} overdue task${stats.overdue === 1 ? '' : 's'}.`
            : topTask
              ? `Recommended next focus: "${topTask.title}" (${topTask.priority} priority).`
              : 'You are completely caught up! Create a new goal with "plan sprint for ...".';
        appendMessage({
          role: 'bot',
          text: `Daily Briefing:\n• ${stats.total} total tasks (${stats.completionPercentage}% completed)\n• ${stats.inProgress} in progress • ${stats.pending} pending • ${stats.overdue} overdue\n\n${suggestion}`,
          stats,
        });
      } else if (parsed.type === 'stats') {
        const stats = await fetchTaskStats();
        appendMessage({
          role: 'bot',
          text: 'Here is your live workspace summary from MongoDB:',
          stats,
        });
      } else if (parsed.type === 'seed_mock') {
        const count = await loadMockData();
        appendMessage({
          role: 'bot',
          text:
            count > 0
              ? `Loaded ${count} sample tasks clearly labeled [Mock Data] into your database. You can inspect, edit, or remove them anytime.`
              : 'No new mock tasks were added.',
        });
      } else if (parsed.type === 'clear_mock') {
        const count = await clearMockData();
        appendMessage({
          role: 'bot',
          text:
            count > 0
              ? `Cleaned up ${count} [Mock Data] task${count === 1 ? '' : 's'} from MongoDB.`
              : 'No [Mock Data] tasks found in your workspace.',
        });
      } else if (parsed.type === 'help') {
        appendMessage({
          role: 'bot',
          text:
            'Automation Agent commands:\n• "create a task automatically"\n• "plan sprint for <your goal>"\n• "auto-prioritize overdue"\n• "daily briefing"\n• "create task Fix bug high priority due tomorrow"\n• "show my stats"\n• "load mock data" / "clear mock data"',
        });
      } else {
        appendMessage({
          role: 'bot',
          text:
            'Try typing "create a task automatically", "plan sprint for E-commerce API", "auto-prioritize overdue", or "daily briefing". Type "help" for all commands.',
        });
      }
    } catch (err) {
      appendMessage({
        role: 'bot',
        isError: true,
        text: err.message || 'Unable to execute command right now. Make sure the backend server is running.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(input);
  };

  return (
    <>
      {/* Chat Window */}
      {botOpen && (
        <section
          className="fixed bottom-24 right-5 z-50 flex h-[520px] max-h-[calc(100vh-120px)] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-bot-pop dark:border-slate-700/80 dark:bg-slate-900"
          role="dialog"
          aria-label="TaskFlow Bot Assistant"
        >
          {/* Header */}
          <div className="theme-gradient flex items-center justify-between px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                <Bot className="h-5 w-5" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">TaskFlow Bot</h2>
                <p className="text-[11px] text-rose-100">Rule-based task automation</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBotOpen(false)}
              className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="Close TaskFlow Bot"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4 dark:bg-slate-950/60">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fade-up`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      isUser
                        ? 'rounded-br-sm bg-brand-600 text-white'
                        : msg.isError
                          ? 'rounded-bl-sm border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200'
                          : 'rounded-bl-sm border border-slate-200/80 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {msg.text}

                    {/* Created Task Preview Card */}
                    {msg.task && (
                      <button
                        type="button"
                        onClick={() => openTaskDetails(msg.task)}
                        className="mt-2.5 block w-full rounded-xl border border-slate-200/90 bg-slate-50 p-3 text-left transition hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-brand-500/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="line-clamp-2 text-xs font-semibold text-slate-900 dark:text-white">
                            {msg.task.title}
                          </span>
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-medium">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                              (PRIORITY_STYLES[msg.task.priority] || PRIORITY_STYLES.Medium).badge
                            }`}
                          >
                            <Flag className="h-2.5 w-2.5" />
                            {msg.task.priority}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 ${
                              (STATUS_STYLES[msg.task.status] || STATUS_STYLES.Pending).badge
                            }`}
                          >
                            {msg.task.status}
                          </span>
                          {msg.task.dueDate && (
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                              <Calendar className="h-2.5 w-2.5" />
                              {formatDate(msg.task.dueDate)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-[10px] font-semibold text-brand-600 dark:text-brand-400">
                          Click to inspect or edit →
                        </p>
                      </button>
                    )}

                    {/* Multi-Task List Card (Sprint Plans & Escalated Overdue Tasks) */}
                    {msg.taskList && msg.taskList.length > 0 && (
                      <div className="mt-2.5 space-y-1.5">
                        {msg.taskList.map((item) => (
                          <button
                            key={item._id}
                            type="button"
                            onClick={() => openTaskDetails(item)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-2 text-left transition hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800/80"
                          >
                            <span className="truncate text-[11px] font-semibold text-slate-900 dark:text-white">
                              {item.title}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                                (PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Medium).badge
                              }`}
                            >
                              {item.priority}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Live Stats Card */}
                    {msg.stats && (
                      <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/80">
                        <div className="rounded-lg bg-white p-2 text-center dark:bg-slate-900">
                          <p className="text-base font-bold text-slate-900 dark:text-white">
                            {msg.stats.total}
                          </p>
                          <p className="text-[10px] text-slate-500">Total</p>
                        </div>
                        <div className="rounded-lg bg-white p-2 text-center dark:bg-slate-900">
                          <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                            {msg.stats.completionPercentage}%
                          </p>
                          <p className="text-[10px] text-slate-500">Completed</p>
                        </div>
                        <div className="rounded-lg bg-white p-2 text-center dark:bg-slate-900">
                          <p className="text-base font-bold text-brand-600 dark:text-brand-400">
                            {msg.stats.inProgress}
                          </p>
                          <p className="text-[10px] text-slate-500">In Progress</p>
                        </div>
                        <div className="rounded-lg bg-white p-2 text-center dark:bg-slate-900">
                          <p className="text-base font-bold text-rose-600 dark:text-rose-400">
                            {msg.stats.overdue}
                          </p>
                          <p className="text-[10px] text-slate-500">Overdue</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400">{msg.timestamp}</span>
                </div>
              );
            })}

            {busy && (
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-500 shadow-sm w-fit dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <Wand2 className="h-3.5 w-3.5 animate-spin text-brand-500" />
                Executing in MongoDB...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={busy}
                onClick={() => runCommand(chip)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-200/80 bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700 transition hover:bg-brand-100 disabled:opacity-50 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
              >
                {chip.includes('stats') ? (
                  <BarChart3 className="h-3 w-3" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                {chip.length > 26 ? 'Fix API bug (high, tomorrow)' : chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Try "create a task automatically"...'
              disabled={busy}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-45"
              aria-label="Send message to TaskFlow Bot"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={toggleBot}
        className="theme-gradient group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-glow transition-all duration-200 hover:-translate-y-1 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
        aria-label={botOpen ? 'Close TaskFlow Bot' : 'Open TaskFlow Bot'}
        title="TaskFlow Bot — Auto-create tasks"
      >
        {botOpen ? (
          <X className="h-6 w-6 transition-transform duration-200" />
        ) : (
          <>
            <Bot className="h-6 w-6 transition-transform duration-200 group-hover:rotate-6" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-slate-950" />
            </span>
          </>
        )}
      </button>
    </>
  );
}
