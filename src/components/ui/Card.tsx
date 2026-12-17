import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'interactive' | 'elevated' | 'sunken';
}

export function Card({ className = '', variant = 'default', children, ...props }: CardProps) {
  const baseStyles = 'relative rounded-2xl border transition-[border-color,opacity] duration-150';

  const variantStyles = {
    default: 'border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900',
    interactive:
      'group border-neutral-200 bg-white shadow-xs hover:border-brand-500 dark:border-white/12 dark:bg-brand-900 dark:hover:border-brand-400 cursor-pointer',
    elevated: 'border-neutral-300 bg-white shadow-md dark:border-white/15 dark:bg-brand-900',
    sunken: 'border-neutral-200 bg-neutral-100 shadow-inner dark:border-white/10 dark:bg-brand-950',
  };

  return (
    <div className={`${baseStyles} ${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}
