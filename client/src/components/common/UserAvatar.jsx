import { getInitials } from '../../utils/taskUtils';

export default function UserAvatar({ name = '', imageUrl = '', size = 'md', className = '' }) {
  const sizeClasses = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-20 w-20 text-xl',
  };

  const dims = sizeClasses[size] || sizeClasses.md;

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name || 'Profile avatar'}
        className={`${dims} shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-slate-800 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} theme-gradient flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-800 ${className}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
