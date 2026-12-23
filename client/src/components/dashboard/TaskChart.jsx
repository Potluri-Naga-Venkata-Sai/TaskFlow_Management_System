import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { PRIORITY_STYLES, STATUS_STYLES } from '../../utils/taskUtils';
import { useTaskFlow } from '../../context/TaskFlowContext';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="font-semibold text-slate-900 dark:text-white">{label || item.name}</p>
      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
        {item.value} task{item.value === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export default function TaskChart({ stats }) {
  const { preferences } = useTaskFlow();
  const isDark = preferences.theme === 'dark';

  const statusData = [
    { name: 'Pending', value: stats?.pending ?? 0, color: STATUS_STYLES.Pending.chart },
    {
      name: 'In Progress',
      value: stats?.inProgress ?? 0,
      color: isDark ? '#e11d48' : '#881337',
    },
    { name: 'Completed', value: stats?.completed ?? 0, color: STATUS_STYLES.Completed.chart },
  ];

  const priorityData = [
    { name: 'High', count: stats?.priorityDistribution?.High ?? 0, color: PRIORITY_STYLES.High.bar },
    {
      name: 'Medium',
      count: stats?.priorityDistribution?.Medium ?? 0,
      color: PRIORITY_STYLES.Medium.bar,
    },
    { name: 'Low', count: stats?.priorityDistribution?.Low ?? 0, color: PRIORITY_STYLES.Low.bar },
  ];

  const totalTasks = stats?.total ?? 0;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Status / Completion Donut Chart */}
      <div className="card-surface p-5 animate-fade-up stagger-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Task Completion
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown by current workflow status
            </p>
          </div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            {stats?.completionPercentage ?? 0}% done
          </span>
        </div>

        {totalTasks === 0 ? (
          <div className="flex h-60 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
            Create tasks or load mock data to visualize completion
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-56 w-full sm:w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData.filter((d) => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stats?.completionPercentage ?? 0}%
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Completed
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3.5">
              {statusData.map((entry) => {
                const pct = totalTasks > 0 ? Math.round((entry.value / totalTasks) * 100) : 0;
                return (
                  <div key={entry.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        {entry.name}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {entry.value}{' '}
                        <span className="font-normal text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${pct}%`, backgroundColor: entry.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Priority Distribution Bar Chart */}
      <div className="card-surface p-5 animate-fade-up stagger-3">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Priority Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tasks grouped by urgency level
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">{totalTasks} total</span>
        </div>

        {totalTasks === 0 ? (
          <div className="flex h-60 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
            Create tasks or load mock data to visualize priorities
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#1e293b' : '#f1f5f9'}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: isDark ? 'rgba(59,130,246,0.08)' : '#f8fafc' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={58}>
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
