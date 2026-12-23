import { useState, useEffect } from 'react';
import { Bot, Server, Database, BarChart3, CheckCircle2 } from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    id: 'input',
    step: '01',
    title: 'Create or Auto-Plan',
    desc: 'Add tasks manually or let TaskFlow Agent break a goal into a sprint.',
    icon: Bot,
    color: 'bg-blue-50 text-blue-600 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/30',
    floatClass: 'animate-drift-slow',
    delay: '0s',
  },
  {
    id: 'api',
    step: '02',
    title: 'Express REST API & Auth',
    desc: 'Centralized validation, JWT sessions, and error-safe controllers.',
    icon: Server,
    color: 'bg-cyan-50 text-cyan-600 ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-400 dark:ring-cyan-500/30',
    floatClass: 'animate-drift-reverse',
    delay: '0.4s',
  },
  {
    id: 'db',
    step: '03',
    title: 'MongoDB Atlas Storage',
    desc: 'Indexed Mongoose schemas persist tasks, users, and reset tokens.',
    icon: Database,
    color: 'bg-emerald-50 text-emerald-600 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
    floatClass: 'animate-drift-slow',
    delay: '0.8s',
  },
  {
    id: 'analytics',
    step: '04',
    title: 'Live Charts & Alerts',
    desc: '$facet aggregations drive real stats, bell alerts & auto-escalation.',
    icon: BarChart3,
    color: 'bg-amber-50 text-amber-600 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/30',
    floatClass: 'animate-drift-reverse',
    delay: '1.2s',
  },
];

/**
 * Interactive floating workflow visualization illustrating TaskFlow's live
 * end-to-end MERN pipeline directly on the Login page.
 */
export default function WorkflowVisualizer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      className="relative space-y-0 pt-1"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="TaskFlow application workflow"
    >
      {WORKFLOW_STEPS.map((item, idx) => {
        const Icon = item.icon;
        const isActive = idx === activeIndex;
        const isLast = idx === WORKFLOW_STEPS.length - 1;

        return (
          <div key={item.id} className="relative flex flex-col">
            <button
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              style={{ animationDelay: item.delay }}
              className={`group flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left backdrop-blur-xl transition-all duration-300 ${
                item.floatClass
              } ${
                isActive
                  ? 'translate-x-1.5 border-brand-400 bg-white shadow-[0_14px_30px_-10px_rgba(136,19,55,0.26)] dark:border-brand-500/60 dark:bg-slate-900'
                  : 'border-slate-200/90 bg-white/90 shadow-sm hover:bg-white dark:border-slate-800/80 dark:bg-slate-900/75 dark:hover:bg-slate-900/90'
              }`}
            >
              {/* Icon Badge */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-300 ${
                  item.color
                } ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}
              >
                <Icon className="h-5 w-5" />
              </div>

              {/* Copy */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-brand-600 dark:text-brand-400">
                    {item.step}
                  </span>
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>

              {/* Live Active Pulse */}
              <div className="shrink-0">
                {isActive ? (
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-600 dark:bg-brand-400" />
                  </span>
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-slate-400 dark:text-slate-600" />
                )}
              </div>
            </button>

            {/* Animated Connector Line between nodes */}
            {!isLast && (
              <div className="relative ml-9 h-5 w-px bg-gradient-to-b from-brand-300 to-brand-500/70 dark:from-brand-600/60 dark:to-brand-400/60">
                <span
                  className="workflow-connector-dot absolute -left-[3px] top-0 h-[7px] w-[7px] rounded-full bg-brand-600 shadow-[0_0_8px_rgba(136,19,55,0.75)] dark:bg-brand-400"
                  style={{ animationDelay: `${idx * 0.5}s` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
