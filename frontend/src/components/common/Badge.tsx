import { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
  children: ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  const baseStyles = `
    inline-flex items-center px-3 py-1 rounded-neu-full text-xs font-semibold
    bg-neu-bg shadow-neu-sm
  `;

  const variants = {
    default: 'text-gray-500',
    success: 'text-emerald-600',
    warning: 'text-amber-600',
    danger: 'text-red-500',
    info: 'text-sky-600',
    primary: 'text-indigo-500',
  };

  const dotColors = {
    default: 'bg-gray-400',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-400',
    info: 'bg-sky-500',
    primary: 'bg-indigo-400',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-2 ${dotColors[variant]}`} />
      {children}
    </span>
  );
}
