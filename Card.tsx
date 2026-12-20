import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export function Card({ children, hoverable = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bizora-surface rounded-2xl p-5 sm:p-6 shadow-bizora-md',
        hoverable && 'bizora-card-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
