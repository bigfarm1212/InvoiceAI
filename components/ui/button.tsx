import * as React from 'react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

// Simplified button variants without class-variance-authority
const buttonVariants = {
  primary: 'bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] text-white shadow-card hover:shadow-elevated hover:scale-[1.02]',
  secondary: 'bg-white dark:bg-[#1A1D2B] text-[#1A1D2B] dark:text-white border border-[#E8EAED] dark:border-[#2A2D3B] hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] hover:border-[#D1D5DB] dark:hover:border-[#3A3D4B]',
  outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  link: 'text-primary underline-offset-4 hover:underline',
};

const buttonSizes = {
  sm: 'h-8 rounded-md px-3 text-xs',
  md: 'h-9 rounded-md px-4 py-2 text-sm',
  lg: 'h-10 rounded-md px-6 text-sm',
  icon: 'h-9 w-9',
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  asChild?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      icon: Icon,
      iconPosition = 'left',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
          buttonVariants[variant],
          buttonSizes[size],
          className
        )}
        ref={ref}
        {...props}
      >
        {Icon && iconPosition === 'left' && <Icon className="mr-2 h-4 w-4" />}
        {children}
        {Icon && iconPosition === 'right' && <Icon className="ml-2 h-4 w-4" />}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants, buttonSizes };
export type { ButtonProps };