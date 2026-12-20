import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      'bg-bizora-cloud text-bizora-navy hover:bg-white shadow-bizora-sm font-semibold active:scale-[0.98]',
    secondary:
      'bg-bizora-steel text-bizora-cloud hover:bg-bizora-soft/80 border border-bizora-soft/40 active:scale-[0.98]',
    outline:
      'bg-transparent text-bizora-cloud border border-bizora-steel hover:border-bizora-ice hover:bg-bizora-midnight/70',
    ghost: 'bg-transparent text-bizora-ice hover:text-bizora-cloud hover:bg-bizora-steel/40',
    danger:
      'bg-red-950/70 text-red-200 border border-red-800/60 hover:bg-red-900/70 hover:text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-sm rounded-xl gap-2.5',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
