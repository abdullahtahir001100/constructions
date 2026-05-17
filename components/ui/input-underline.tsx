import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputUnderlineProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const InputUnderline = React.forwardRef<HTMLInputElement, InputUnderlineProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full border-0 border-b-2 border-muted bg-transparent px-1 py-2 text-sm ring-offset-background placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-0 transition-colors disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
InputUnderline.displayName = 'InputUnderline';

export { InputUnderline };
