import * as React from 'react';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'interactive' | 'elevated' | 'sunken';
  glow?: boolean;
}

export function GlassCard({
  className = '',
  variant = 'default',
  glow = false,
  children,
  ...props
}: GlassCardProps) {
  const baseStyles = 'relative rounded-2xl border backdrop-blur-xl transition-all duration-300';

  const variantStyles = {
    default:
      'border-neutral-200/80 bg-white/80 shadow-sm dark:border-white/10 dark:bg-white/[0.03]',
    interactive:
      'group border-neutral-200/80 bg-white/80 shadow-sm hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-500/40 cursor-pointer',
    elevated:
      'border-neutral-200/90 bg-white/95 shadow-lg dark:border-white/15 dark:bg-neutral-900/90',
    sunken:
      'border-neutral-200/50 bg-neutral-100/60 shadow-inner dark:border-white/5 dark:bg-black/20',
  };

  return (
    <div className={`${baseStyles} ${variantStyles[variant]} ${className}`} {...props}>
      {glow && (
        <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-br from-brand-500/10 via-transparent to-accent-500/10" />
      )}
      {children}
    </div>
  );
}
