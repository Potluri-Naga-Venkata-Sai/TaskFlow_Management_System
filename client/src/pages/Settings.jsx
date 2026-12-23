import { useState, useEffect, useCallback, useRef } from 'react';
import {
  User,
  Sliders,
  Database,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Info,
  Upload,
  Trash2,
  Check,
  FlaskConical,
  Sparkles,
  Bot,
  Play,
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useAuth } from '../context/AuthContext';
import { fetchHealthStatus } from '../services/taskService';
import { THEME_OPTIONS } from '../utils/taskUtils';
import ConfirmDialog from '../components/common/ConfirmDialog';
import UserAvatar from '../components/common/UserAvatar';

/**
 * Compresses & center-crops an uploaded image into a crisp 256x256 JPEG data URL
 * so it persists safely inside browser localStorage.
 */
function processAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, etc.).'));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('Image size must be 2 MB or smaller.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Settings() {
  const {
    preferences,
    updatePreferences,
    resetPreferences,
    loadMockData,
    clearMockData,
    mockBusy,
    automationBusy,
    automationLog,
    runOverdueEscalation,
    showToast,
  } = useTaskFlow();
  const { user, saveProfile } = useAuth();

  const [form, setForm] = useState(preferences);
  const [confirmReset, setConfirmReset] = useState(false);
  const [avatarError, setAvatarError] = useState(null);
  const fileInputRef = useRef(null);

  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState(null);

  useEffect(() => {
    setForm(preferences);
  }, [preferences]);

  const checkHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const data = await fetchHealthStatus();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(err.message || 'Unable to reach backend API');
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    try {
      const dataUrl = await processAvatarFile(file);
      setForm((p) => ({ ...p, avatarUrl: dataUrl }));
      updatePreferences({ avatarUrl: dataUrl });
      await saveProfile({ avatarUrl: dataUrl });
      showToast('Profile photo saved to your account.', 'success');
    } catch (err) {
      setAvatarError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setForm((p) => ({ ...p, avatarUrl: '' }));
    updatePreferences({ avatarUrl: '' });
    setAvatarError(null);
    try {
      await saveProfile({ avatarUrl: '' });
    } catch {
      // ignore if offline
    }
    showToast('Profile photo removed.', 'success');
  };

  const handleThemeSelect = (theme) => {
    setForm((p) => ({ ...p, theme }));
    updatePreferences({ theme });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleaned = {
      ...form,
      displayName: form.displayName.trim() || user?.name || 'Alex Morgan',
      roleTitle: form.roleTitle.trim() || 'Workspace Member',
      email: user?.email || form.email.trim(),
      itemsPerPage: Number(form.itemsPerPage) || 10,
      dueSoonDays: Number(form.dueSoonDays) || 3,
    };
    updatePreferences(cleaned);
    try {
      await saveProfile({
        name: cleaned.displayName,
        roleTitle: cleaned.roleTitle,
        avatarUrl: cleaned.avatarUrl,
      });
      showToast('Profile saved to MongoDB & preferences updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Preferences saved locally, but profile sync failed.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile image, theme, display defaults, mock data, and backend health.
        </p>
      </div>

      {/* Authenticated account notice */}
      <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
        <p className="leading-relaxed">
          <span className="font-semibold">Signed in as {user?.email || preferences.email}:</span>{' '}
          Your profile name, role, and avatar photo save directly to MongoDB. UI theme, default
          layout, and alert preferences persist locally in your browser.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card with Avatar Image Upload */}
        <section className="card-surface p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <User className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Workspace Profile & Photo
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shown in the navigation bar, sidebar footer, and dashboard greeting.
              </p>
            </div>
          </div>

          {/* Avatar Upload Row */}
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center">
            <UserAvatar name={form.displayName} imageUrl={form.avatarUrl} size="xl" />
            <div className="flex-1 space-y-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Profile Photo</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload a square or portrait image (PNG, JPG, WebP — max 2 MB). Automatically resized
                and saved locally.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  aria-label="Upload profile image"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {form.avatarUrl ? 'Change Photo' : 'Upload Photo'}
                </button>
                {form.avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
              {avatarError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {avatarError}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pref-name"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Display Name
              </label>
              <input
                id="pref-name"
                type="text"
                maxLength={50}
                value={form.displayName}
                onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="pref-role"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Role / Title
              </label>
              <input
                id="pref-role"
                type="text"
                maxLength={50}
                value={form.roleTitle}
                onChange={(e) => setForm((p) => ({ ...p, roleTitle: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="pref-email"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Workspace Email (Optional)
              </label>
              <input
                id="pref-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </section>

        {/* Appearance (Light / Dark Mode) & Display Defaults */}
        <section className="card-surface p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Sliders className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Appearance & Display Defaults
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between light and dark themes and customize default layouts.
              </p>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3">
            {THEME_OPTIONS.map((option) => {
              const selected = form.theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleThemeSelect(option.id)}
                  className={`group relative flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all duration-150 hover:-translate-y-0.5 ${
                    selected
                      ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20 dark:bg-brand-500/15'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ring-1 ${option.ring}`}
                      style={{ backgroundColor: option.swatch }}
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: option.accent }}
                      />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {option.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {option.subtitle}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pref-view"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Default Task Layout
              </label>
              <select
                id="pref-view"
                value={form.defaultView}
                onChange={(e) => setForm((p) => ({ ...p, defaultView: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="table">Table view</option>
                <option value="card">Card grid view</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-sort"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Default Sort Order
              </label>
              <select
                id="pref-sort"
                value={form.defaultSort}
                onChange={(e) => setForm((p) => ({ ...p, defaultSort: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="createdAt:desc">Newest Created</option>
                <option value="createdAt:asc">Oldest Created</option>
                <option value="dueDate:asc">Due Date (Soonest)</option>
                <option value="dueDate:desc">Due Date (Latest)</option>
                <option value="priority:desc">Priority (High → Low)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-limit"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Tasks Per Page
              </label>
              <select
                id="pref-limit"
                value={form.itemsPerPage}
                onChange={(e) => setForm((p) => ({ ...p, itemsPerPage: Number(e.target.value) }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={5}>5 tasks</option>
                <option value={10}>10 tasks</option>
                <option value={20}>20 tasks</option>
                <option value={50}>50 tasks</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-alerts"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Notification Alert Window
              </label>
              <select
                id="pref-alerts"
                value={form.dueSoonDays}
                onChange={(e) => setForm((p) => ({ ...p, dueSoonDays: Number(e.target.value) }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={1}>Due within 1 day</option>
                <option value={2}>Due within 2 days</option>
                <option value={3}>Due within 3 days</option>
                <option value={7}>Due within 7 days</option>
              </select>
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Compact table density
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reduces vertical padding and hides description previews in table view.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.compactDensity)}
              onChange={(e) => setForm((p) => ({ ...p, compactDensity: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Defaults
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>

      {/* Automation & Agent Rules */}
      <section className="card-surface p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Automation &amp; Agent Rules
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real rule-based automations running against your MongoDB tasks.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={automationBusy}
            onClick={() => runOverdueEscalation()}
            className="theme-gradient theme-gradient-hover inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {automationBusy ? 'Running...' : 'Run Overdue Escalation'}
          </button>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="pr-4">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Auto-escalate overdue tasks to High
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automatically promotes Low/Medium overdue tasks to High priority on login.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.autoEscalateOverdue)}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((p) => ({ ...p, autoEscalateOverdue: checked }));
                updatePreferences({ autoEscalateOverdue: checked });
              }}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="pr-4">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Smart keyword priority detection
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tasks mentioning &quot;bug&quot;, &quot;urgent&quot;, &quot;deadline&quot;, or &quot;fix&quot; in TaskFlow Agent auto-tag as High.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.autoKeywordPriority)}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((p) => ({ ...p, autoKeywordPriority: checked }));
                updatePreferences({ autoKeywordPriority: checked });
              }}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="pr-4">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Daily digest briefing toast
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shows a live snapshot of overdue and active tasks when you open the workspace.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.dailyDigestToast)}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((p) => ({ ...p, dailyDigestToast: checked }));
                updatePreferences({ dailyDigestToast: checked });
              }}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>
        </div>

        {automationLog.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Recent Automation Activity
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {automationLog.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{entry.summary}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {entry.time}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Mock Data Controls */}
      <section className="card-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400">
              <FlaskConical className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Sample / Mock Data
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Load 8 realistic sample tasks explicitly tagged{' '}
                <code className="font-semibold">[Mock Data]</code> into MongoDB to demo charts and
                alerts. Remove them cleanly anytime.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={mockBusy}
              onClick={loadMockData}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {mockBusy ? 'Working...' : 'Load Mock Data'}
            </button>
            <button
              type="button"
              disabled={mockBusy}
              onClick={clearMockData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Mock Data
            </button>
          </div>
        </div>
      </section>

      {/* Live Backend & Database Health Status */}
      <section className="card-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Database className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Backend & Database Status
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live check against GET /api/health
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={healthLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${healthLoading ? 'animate-spin' : ''}`} />
            Check
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/50">
          {healthLoading ? (
            <p className="text-slate-500 dark:text-slate-400">Checking backend connectivity...</p>
          ) : healthError ? (
            <div className="flex items-start gap-2.5 text-rose-700 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">API Unreachable</p>
                <p className="mt-0.5 text-xs">{healthError}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">API Server</p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Online
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">MongoDB State</p>
                <p
                  className={`mt-1 font-semibold capitalize ${
                    health?.database?.isConnected
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {health?.database?.state || 'unknown'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">API Base URL</p>
                <p className="mt-1 truncate font-mono text-xs font-medium text-slate-700 dark:text-slate-300">
                  {import.meta.env.VITE_API_URL || '/api'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog
        isOpen={confirmReset}
        title="Reset preferences?"
        message="This will restore your workspace name, photo, theme, default layout, sorting, pagination, and alert window back to factory defaults."
        confirmLabel="Reset"
        variant="warning"
        onConfirm={() => {
          resetPreferences();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
