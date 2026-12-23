const PARTICLES = [
  { left: '7%', size: 5, duration: '15s', delay: '0s' },
  { left: '18%', size: 4, duration: '19s', delay: '3s' },
  { left: '31%', size: 5, duration: '17s', delay: '6s' },
  { left: '46%', size: 4, duration: '21s', delay: '2s' },
  { left: '61%', size: 5, duration: '16s', delay: '5s' },
  { left: '75%', size: 4, duration: '20s', delay: '1s' },
  { left: '88%', size: 5, duration: '18s', delay: '4s' },
];

/**
 * Shared animated backdrop rendered behind both the Login page
 * and the main authenticated workspace (bottom-right glow removed for clean focus).
 */
export default function AmbientBackground({ variant = 'app', cursor = null }) {
  const isAuth = variant === 'auth';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Drifting architectural grid */}
      <div
        className={`ambient-grid-bg absolute inset-0 ${isAuth ? 'opacity-100' : 'opacity-65'}`}
      />

      {/* Subtle top-left corner aurora orb (bottom-right light effect intentionally removed) */}
      <div
        className={`absolute -left-28 -top-28 rounded-full blur-3xl animate-pulse-soft ${
          isAuth ? 'h-96 w-96' : 'h-[380px] w-[380px]'
        }`}
        style={{ backgroundColor: 'rgb(var(--accent-rgb))' }}
      />

      {/* Soft mid-top ambient glow for gentle depth */}
      {!isAuth && (
        <div
          className="absolute left-1/2 top-1/4 h-64 w-[540px] -translate-x-1/2 rounded-full opacity-[0.05] blur-3xl animate-drift-slow dark:opacity-[0.08]"
          style={{ backgroundColor: 'rgb(var(--accent-light-rgb))' }}
        />
      )}

      {/* Expanding sonar pulse rings behind login window */}
      {isAuth && (
        <>
          <div
            className="absolute left-1/2 top-1/2 h-[540px] w-[540px] rounded-full border animate-sonar"
            style={{ borderColor: 'rgb(var(--accent-light-rgb) / 0.3)' }}
          />
          <div
            className="absolute left-1/2 top-1/2 h-[540px] w-[540px] rounded-full border animate-sonar"
            style={{ borderColor: 'var(--accent-grad-to)', animationDelay: '2.4s' }}
          />
        </>
      )}

      {/* Interactive mouse-following spotlight (auth screen only) */}
      {isAuth && cursor && (
        <div
          className="absolute h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15 blur-3xl transition-transform duration-300 ease-out dark:opacity-20"
          style={{
            left: `${cursor.x}%`,
            top: `${cursor.y}%`,
            background:
              'radial-gradient(circle, rgb(var(--accent-light-rgb)) 0%, var(--accent-grad-to) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Rising subtle particle dots */}
      {(isAuth ? PARTICLES : PARTICLES.slice(0, 4)).map((dot, idx) => (
        <span
          key={idx}
          className={`absolute bottom-0 rounded-full animate-particle-rise ${
            isAuth ? 'opacity-50' : 'opacity-25'
          }`}
          style={{
            left: dot.left,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            animationDuration: dot.duration,
            animationDelay: dot.delay,
            backgroundColor: idx % 2 === 0 ? 'rgb(var(--accent-light-rgb))' : 'var(--accent-grad-to)',
          }}
        />
      ))}
    </div>
  );
}
