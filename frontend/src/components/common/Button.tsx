import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = `
    inline-flex items-center justify-center font-medium rounded-neu-full
    bg-neu-bg transition-all duration-200 ease-out
    focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-neu-bg
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const shadowStyles = {
    default: 'shadow-neu-sm hover:shadow-neu-flat active:shadow-neu-sm-pressed',
    pressed: 'shadow-neu-sm-pressed',
  };

  const variants = {
    primary: `text-white bg-gradient-to-br from-indigo-400 to-indigo-600
      shadow-[4px_4px_8px_#b8bec7,-4px_-4px_8px_#ffffff,inset_1px_1px_2px_rgba(255,255,255,0.3)]
      hover:shadow-[6px_6px_12px_#b8bec7,-6px_-6px_12px_#ffffff,inset_1px_1px_2px_rgba(255,255,255,0.3)]
      active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.2),inset_-1px_-1px_2px_rgba(255,255,255,0.1)]`,
    secondary: `text-gray-700 ${shadowStyles.default}`,
    danger: `text-white bg-gradient-to-br from-red-400 to-red-500
      shadow-[4px_4px_8px_#b8bec7,-4px_-4px_8px_#ffffff]
      hover:shadow-[6px_6px_12px_#b8bec7,-6px_-6px_12px_#ffffff]
      active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.2)]`,
    ghost: `text-gray-500 hover:text-gray-700 hover:bg-gray-200/30`,
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
