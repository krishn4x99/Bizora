import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="bizora-label">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn('bizora-input', error && 'border-red-500/70 focus:border-red-400', className)}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        {!error && helperText && <p className="mt-1 text-xs text-bizora-soft">{helperText}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
