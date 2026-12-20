import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'subtle' | 'accent' | 'warning' | 'danger' | 'success';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const styles = {
    default: 'bg-bizora-steel/70 text-bizora-cloud border-bizora-soft/40',
    subtle: 'bg-bizora-navy/80 text-bizora-ice border-bizora-steel',
    accent: 'bg-bizora-soft/30 text-bizora-cloud border-bizora-ice/40',
    success: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60',
    warning: 'bg-amber-950/70 text-amber-300 border-amber-800/60',
    danger: 'bg-red-950/70 text-red-300 border-red-800/60',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
