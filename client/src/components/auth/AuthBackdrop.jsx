import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Calendar,
  Mail,
  Bot,
  TrendingUp,
  Clock,
  Flame,
} from 'lucide-react';
import AmbientBackground from '../common/AmbientBackground';

const BOT_COMMANDS = [
  'create a task automatically',
  'plan sprint for Portfolio app',
  'auto-prioritize overdue',
  'daily briefing',
];

const SCHEDULE_PREVIEW = [
  { time: '10:30 AM', title: 'API Schema Review', dot: 'bg-blue-500' },
  { time: '2:00 PM', title: 'Calendar Sync Test', dot: 'bg-emerald-500' },
  { time: '5:15 PM', title: 'Deploy Frontend', dot: 'bg-amber-500' },
];

/**
 * Interactive ambient backdrop surrounding the Login / Register screen.
 * Fills wide-screen margins with subtle, parallax-reactive product visualizations.
 */
export default function AuthBackdrop({ cursor }) {
  const [typedText, setTypedText] = useState('');
  const [cmdIndex, setCmdIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = BOT_COMMANDS[cmdIndex % BOT_COMMANDS.length];
    const speed = deleting ? 28 : 55;

    const timer = window.setTimeout(() => {
      if (!deleting) {
        const next = current.slice(0, typedText.length + 1);
        setTypedText(next);
        if (next === current) {
          window.setTimeout(() => setDeleting(true), 1200);
        }
      } else {
        const next = current.slice(0, Math.max(0, typedText.length - 1));
        setTypedText(next);
        if (next.length === 0) {
          setDeleting(false);
          setCmdIndex((idx) => idx + 1);
        }
      }
    }, speed);

    return () => window.clearTimeout(timer);
  }, [typedText, deleting, cmdIndex]);

  const px = (cursor.x - 50) / 50;
  const py = (cursor.y - 50) / 50;

  return (
    <>
      <AmbientBackground variant="auth" cursor={cursor} />

      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
        {/* LEFT MARGIN — 1. Animated Circular Completion Ring */}
        <div
          className="pointer-events-auto absolute left-4 top-12 hidden w-48 transition-transform duration-200 ease-out 2xl:left-10 xl:block"
          style={{ transform: `translate3d(${px * -12}px, ${py * -10}px, 0)` }}
        >
          <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 animate-drift-slow dark:border-slate-700/60 dark:bg-slate-900/90">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0">
                <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    className="text-slate-200 dark:text-slate-700"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#881337"
                    strokeWidth="3.5"
                    strokeDasharray="78, 100"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[11px] font-extrabold text-slate-900 dark:text-white">
                  78%
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Sprint Progress</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="h-3 w-3" />
                  +12% this week
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* LEFT MARGIN — 2. Weekly Velocity Mini Bar Chart */}
        <div
          className="pointer-events-auto absolute left-6 top-[44%] hidden w-44 -translate-y-1/2 transition-transform duration-200 ease-out 2xl:left-14 xl:block"
          style={{ transform: `translate3d(${px * 10}px, calc(-50% + ${py * -8}px), 0)` }}
        >
          <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 animate-drift-reverse dark:border-slate-700/60 dark:bg-slate-900/90">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Tasks Done / Day
            </p>
            <div className="mt-2.5 flex h-12 items-end gap-1.5">
              {[
                { day: 'M', h: 'h-4', cls: 'bg-brand-200 dark:bg-brand-800' },
                { day: 'T', h: 'h-7', cls: 'bg-brand-300 dark:bg-brand-700' },
                { day: 'W', h: 'h-5', cls: 'bg-brand-400 dark:bg-brand-600' },
                { day: 'T', h: 'h-9', cls: 'bg-brand-500' },
                { day: 'F', h: 'h-11', cls: 'theme-gradient' },
              ].map((bar, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <span className={`w-full rounded-sm ${bar.h} ${bar.cls}`} />
                  <span className="text-[9px] font-semibold text-slate-400">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* LEFT MARGIN — 3. Connected Tools (Gmail + Calendar) */}
        <div
          className="pointer-events-auto absolute bottom-12 left-4 hidden w-48 transition-transform duration-200 ease-out 2xl:left-10 xl:block"
          style={{ transform: `translate3d(${px * -10}px, ${py * 12}px, 0)` }}
        >
          <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 animate-drift-slow dark:border-slate-700/60 dark:bg-slate-900/90">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Scheduling Tools
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-50 py-1.5 text-[10px] font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                <Mail className="h-3 w-3" />
                Gmail
              </span>
              <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-50 py-1.5 text-[10px] font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                <Calendar className="h-3 w-3" />
                Calendar
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT MARGIN — 4. Upcoming Timeline Schedule */}
        <div
          className="pointer-events-auto absolute right-4 top-20 hidden w-52 transition-transform duration-200 ease-out 2xl:right-10 xl:block"
          style={{ transform: `translate3d(${px * 14}px, ${py * 10}px, 0)` }}
        >
          <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 animate-drift-reverse dark:border-slate-700/60 dark:bg-slate-900/90">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Clock className="h-3 w-3 text-brand-500" />
              Today&apos;s Schedule
            </div>
            <ul className="mt-2.5 space-y-2">
              {SCHEDULE_PREVIEW.map((item) => (
                <li key={item.time} className="flex items-center gap-2 text-[11px]">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} />
                  <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                    {item.title}
                  </span>
                  <span className="ml-auto shrink-0 font-mono text-[9px] text-slate-400">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT MARGIN — 5. Priority Breakdown Mini Bars */}
        <div
          className="pointer-events-auto absolute right-6 top-[50%] hidden w-48 -translate-y-1/2 transition-transform duration-200 ease-out 2xl:right-14 xl:block"
          style={{ transform: `translate3d(${px * -10}px, calc(-50% + ${py * 8}px), 0)` }}
        >
          <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 animate-drift-slow dark:border-slate-700/60 dark:bg-slate-900/90">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Priority Mix</span>
              <Flame className="h-3 w-3 text-rose-500" />
            </div>
            <div className="mt-2.5 space-y-2">
              {[
                { label: 'High', pct: '42%', color: 'bg-rose-500' },
                { label: 'Medium', pct: '68%', color: 'bg-amber-500' },
                { label: 'Low', pct: '30%', color: 'bg-sky-500' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-2 text-[10px]">
                  <span className="w-11 font-medium text-slate-500 dark:text-slate-400">
                    {row.label}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: row.pct }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT MARGIN — 6. Live Typing TaskFlow Agent Terminal */}
        <div
          className="pointer-events-auto absolute bottom-12 right-4 hidden w-56 transition-transform duration-200 ease-out 2xl:right-10 xl:block"
          style={{ transform: `translate3d(${px * -12}px, ${py * 12}px, 0)` }}
        >
          <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-3.5 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 animate-drift-reverse dark:border-slate-700/60 dark:bg-slate-900/90">
            <div className="flex items-start gap-2.5">
              <div className="theme-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white">TaskFlow Agent</p>
                <div className="mt-1.5 min-h-[26px] rounded-lg bg-slate-100 px-2 py-1 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <span>&gt; {typedText}</span>
                  <span className="ml-0.5 inline-block h-3 w-1 bg-brand-500 align-middle animate-caret" />
                </div>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Live automation active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
