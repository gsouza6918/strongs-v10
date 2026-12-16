import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  fullWidth = false,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-semibold text-sm rounded-lg px-4 py-2.5 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-strongs-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-strongs-darker disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants = {
    primary:
      'bg-strongs-gold text-strongs-darker hover:bg-[#ffd633] shadow-sm shadow-strongs-gold/15',
    secondary:
      'bg-strongs-surface-alt text-slate-100 border border-white/10 hover:border-white/20 hover:bg-white/10',
    danger:
      'bg-red-600/15 text-red-300 border border-red-500/30 hover:bg-red-600 hover:text-white hover:border-red-500',
    ghost:
      'bg-transparent text-slate-300 border border-white/10 hover:bg-white/5 hover:text-white',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};