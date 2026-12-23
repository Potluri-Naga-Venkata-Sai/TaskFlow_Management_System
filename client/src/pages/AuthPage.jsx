import { useState, useEffect } from 'react';
import {
  Layers,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Sparkles,
  Copy,
  Check,
  UserRoundCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loadPreferences, savePreferences } from '../utils/taskUtils';
import AuthBackdrop from '../components/auth/AuthBackdrop';
import WorkflowVisualizer from '../components/auth/WorkflowVisualizer';

export default function AuthPage({ initialMode = 'login' }) {
  const { login, register, guestLogin, forgotPassword, resetPassword } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot' | 'reset-done'
  const [theme, setThemeState] = useState(() =>
    loadPreferences().theme === 'dark' ? 'dark' : 'light'
  );
  const [cursor, setCursor] = useState({ x: 50, y: 50 });
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
  const [shakeKey, setShakeKey] = useState(0);

  // Form fields
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [forgotStep, setForgotStep] = useState(1); // 1 = email, 2 = code + new password
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devResetCode, setDevResetCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // UI feedback
  const [submitting, setSubmitting] = useState(false);
  const [guestSubmitting, setGuestSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleGuestLogin = async () => {
    setError(null);
    setSuccessMsg(null);
    setGuestSubmitting(true);
    try {
      await guestLogin();
    } catch (err) {
      setError(err.message || 'Unable to start guest demo session.');
    } finally {
      setGuestSubmitting(false);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  const handleThemeSwitch = (nextTheme) => {
    setThemeState(nextTheme);
    const prefs = loadPreferences();
    savePreferences({ ...prefs, theme: nextTheme });
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError(null);
    setSuccessMsg(null);
    if (nextMode === 'forgot') {
      setForgotStep(1);
      setDevResetCode('');
      setResetCode('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (!email.trim() || !password) {
      triggerError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      triggerError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        roleTitle: roleTitle.trim() || 'Product Developer',
      });
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotEmailSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      setForgotStep(2);
      setSuccessMsg(res.message || 'Reset code generated successfully.');
      if (res.data?.devResetCode) {
        setDevResetCode(res.data.devResetCode);
      }
    } catch (err) {
      setError(err.message || 'Could not start password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!/^\d{6}$/.test(resetCode.trim())) {
      setError('Please enter the 6-digit reset code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPassword({
        email: email.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });
      setPassword('');
      setDevResetCode('');
      setSuccessMsg(res.message || 'Password reset successfully!');
      setMode('reset-done');
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAndFillCode = () => {
    if (!devResetCode) return;
    setResetCode(devResetCode);
    navigator.clipboard?.writeText(devResetCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const triggerError = (msg) => {
    setError(msg);
    setShakeKey((k) => k + 1);
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: 'bg-slate-200 dark:bg-slate-700' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;
    const map = [
      { label: 'Too short', color: 'bg-rose-500' },
      { label: 'Weak', color: 'bg-rose-500' },
      { label: 'Fair', color: 'bg-amber-500' },
      { label: 'Good', color: 'bg-sky-500' },
      { label: 'Strong', color: 'bg-emerald-500' },
    ];
    return { score, ...map[score] };
  };

  const strength = getPasswordStrength(mode === 'forgot' ? newPassword : password);

  const handleMouseMove = (e) => {
    const x = Math.round((e.clientX / window.innerWidth) * 100);
    const y = Math.round((e.clientY / window.innerHeight) * 100);
    setCursor({ x, y });
    const ry = ((e.clientX / window.innerWidth) - 0.5) * 5.2;
    const rx = ((e.clientY / window.innerHeight) - 0.5) * -4.0;
    setCardTilt({ rx, ry });
  };

  const handleMouseLeave = () => {
    setCardTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="theme-canvas relative flex min-h-screen overflow-hidden"
    >
      {/* Interactive Animated Backdrop with Cursor Spotlight & Floating Preview Widgets */}
      <AuthBackdrop cursor={cursor} />

      {/* Top-Right Crisp Light / Dark Toggle */}
      <button
        type="button"
        onClick={() => handleThemeSwitch(theme === 'dark' ? 'light' : 'dark')}
        className="absolute right-5 top-5 z-20 inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-300 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-brand-500/50"
        aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
      >
        {theme === 'dark' ? (
          <>
            <Sun className="h-4 w-4 text-amber-400" />
            Light
          </>
        ) : (
          <>
            <Moon className="h-4 w-4 text-brand-600" />
            Dark
          </>
        )}
      </button>

      {/* Main Open Borderless Split Layout (floats directly over animated backdrop) */}
      <div
        className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8"
        style={{ perspective: '1400px' }}
      >
        <div
          key={shakeKey > 0 ? `frame-${shakeKey}` : 'frame'}
          className={`grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 animate-scale-in ${
            shakeKey > 0 ? 'animate-shake' : ''
          }`}
        >
          {/* Left Open Workflow Visualization Panel (floats directly over animated canvas) */}
          <div className="relative hidden flex-col justify-between space-y-6 text-slate-900 dark:text-white lg:col-span-6 lg:flex">
            <div className="flex items-center gap-3.5">
              <div className="theme-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-glow transition-transform duration-300 hover:rotate-6 hover:scale-105">
                <Layers className="h-6 w-6" strokeWidth={2.3} />
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight">TaskFlow</span>
                <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Smart MERN Task Management
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 dark:text-white">
                How{' '}
                <span className="text-brand-600 dark:text-brand-400">
                  TaskFlow
                </span>{' '}
                works live
              </h2>
              <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                From creating a task or running an agent plan to persistent MongoDB storage and
                real-time analytics — hover any step to inspect the flow.
              </p>
            </div>

            {/* Live Floating Animated Workflow Pipeline */}
            <WorkflowVisualizer />

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-brand-500" />
              Hover any stage to highlight • Clean Light &amp; Dark modes
            </div>
          </div>

          {/* Right Borderless Frosted Form Panel */}
          <div
            className="mx-auto flex w-full max-w-md flex-col justify-center rounded-[2rem] border border-slate-200/80 bg-white/95 p-7 shadow-[0_24px_70px_-24px_rgba(28,20,23,0.18)] backdrop-blur-2xl dark:border-slate-800/80 dark:bg-slate-900/90 sm:p-9 lg:col-span-6 lg:max-w-none"
            style={{
              transform: `rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
              transition: 'transform 0.22s ease-out',
            }}
          >
            {/* Mobile Brand Header */}
            <div className="mb-6 flex items-center gap-2.5 lg:hidden">
              <div className="theme-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white">
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">TaskFlow</span>
            </div>

            {/* Sliding Pill Tab Switcher for Login / Register */}
            {(mode === 'login' || mode === 'register') && (
              <div className="relative mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-slate-900"
                  style={{
                    transform: mode === 'register' ? 'translateX(calc(100% + 4px))' : 'translateX(0)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`relative z-10 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                    mode === 'login'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`relative z-10 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                    mode === 'register'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* Banners */}
            {error && (
              <div
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 animate-fade-up dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 animate-fade-up dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                role="status"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4 animate-fade-up" noValidate>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Welcome back
                  </h1>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Enter your credentials to open your workspace.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-brand-600 transition hover:underline dark:text-brand-400"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="theme-gradient theme-gradient-hover btn-shimmer mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  New to TaskFlow?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Create a free account
                  </button>
                </p>
              </form>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4 animate-fade-up" noValidate>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Create your account
                  </h1>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Stored securely in your MongoDB database.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="reg-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="reg-role"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Role (Optional)
                    </label>
                    <input
                      id="reg-role"
                      type="text"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="Developer"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-2 space-y-1 animate-fade-in">
                      <div className="grid grid-cols-4 gap-1">
                        {[1, 2, 3, 4].map((level) => (
                          <span
                            key={level}
                            className={`h-1 rounded-full transition-all duration-300 ${
                              strength.score >= level
                                ? strength.color
                                : 'bg-slate-200 dark:bg-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Password strength: <span className="font-semibold">{strength.label}</span>
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="theme-gradient theme-gradient-hover btn-shimmer mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD FLOW */}
            {mode === 'forgot' && (
              <div className="space-y-4 animate-fade-up">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Sign In
                </button>

                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Reset your password
                  </h1>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {forgotStep === 1
                      ? 'Enter your account email to generate a 6-digit reset code.'
                      : 'Enter the 6-digit code and choose a new password.'}
                  </p>
                </div>

                {forgotStep === 1 ? (
                  <form onSubmit={handleForgotEmailSubmit} className="space-y-4" noValidate>
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Registered Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="forgot-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="theme-gradient theme-gradient-hover flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {submitting ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      ) : (
                        <>
                          Send Reset Code
                          <KeyRound className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPasswordSubmit} className="space-y-4" noValidate>
                    {/* Transparent dev-mode code helper (when SMTP isn't configured) */}
                    {devResetCode && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs dark:border-brand-500/30 dark:bg-brand-500/15">
                        <div>
                          <p className="font-semibold text-brand-700 dark:text-brand-300">
                            Dev Mode Reset Code (no SMTP email)
                          </p>
                          <p className="mt-0.5 font-mono text-base font-extrabold tracking-widest text-slate-900 dark:text-white">
                            {devResetCode}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyAndFillCode}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-brand-700"
                        >
                          {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedCode ? 'Filled' : 'Autofill'}
                        </button>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="reset-code"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        6-Digit Reset Code
                      </label>
                      <input
                        id="reset-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="123456"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-center font-mono text-base font-bold tracking-[0.35em] text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="new-password"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        New Password
                      </label>
                      <input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="confirm-password"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Confirm New Password
                      </label>
                      <input
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="theme-gradient theme-gradient-hover flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {submitting ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      ) : (
                        <>
                          Reset Password
                          <CheckCircle2 className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* RESET COMPLETE */}
            {mode === 'reset-done' && (
              <div className="space-y-4 py-4 text-center animate-scale-in">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Password Updated!
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Your new password has been saved securely in MongoDB. Sign in with your updated
                  password now.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="theme-gradient theme-gradient-hover inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5"
                >
                  Continue to Sign In
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* One-Click Guest / Recruiter Demo Access */}
            {(mode === 'login' || mode === 'register') && (
              <div className="mt-5">
                <div className="relative my-4 flex items-center">
                  <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
                  <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Or explore instantly
                  </span>
                  <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
                </div>

                <button
                  type="button"
                  onClick={handleGuestLogin}
                  disabled={guestSubmitting || submitting}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-100 disabled:opacity-60 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
                >
                  {guestSubmitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-300 border-t-brand-600" />
                  ) : (
                    <UserRoundCheck className="h-4 w-4 transition-transform group-hover:scale-110" />
                  )}
                  Continue as Guest (Recruiter Demo)
                </button>
                <p className="mt-2 text-center text-[11px] text-slate-600 dark:text-slate-400">
                  Opens a dedicated demo workspace with sample [Mock Data] — no sign-up needed.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
