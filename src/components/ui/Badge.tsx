import * as React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'neutral';
  size?: 'sm' | 'md';
  withDot?: boolean;
}

export function Badge({
  className = '',
  variant = 'neutral',
  size = 'md',
  withDot = false,
  children,
  ...props
}: BadgeProps) {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
  };

  const variantStyles = {
    brand:
      'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 dark:ring-1 dark:ring-brand-500/30',
    accent:
      'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30 font-tabular',
    success:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-500/30',
    warning:
      'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/20',
    danger:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-1 dark:ring-rose-500/30',
    neutral: 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300',
  };

  const dotColors = {
    brand: 'bg-brand-500',
    accent: 'bg-amber-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    neutral: 'bg-neutral-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-colors ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {withDot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
}
