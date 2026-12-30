import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

type ButtonVariant = 'primary' | 'subtle' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'mac-btn--primary bg-[#0071e3] text-white dark:bg-[#0a84ff] dark:text-white',
  subtle: 'mac-btn--subtle text-[#14171f] dark:text-[#f5f7fc]',
  danger: 'mac-btn--danger bg-[#d70015] text-white dark:bg-[#ff453a] dark:text-white',
  ghost:
    'mac-btn--ghost text-[#484d58] hover:text-[#14171f] dark:text-[#b8c0d0] dark:hover:text-[#f5f7fc]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-[13px]',
};

export function Button({
  children,
  className,
  type = 'button',
  variant = 'primary',
  size = 'md',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'mac-btn inline-flex items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap cursor-pointer select-none',
        'active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]/45 dark:focus-visible:ring-[#0a84ff]/55 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#0b0e14]',
        'disabled:pointer-events-none disabled:opacity-40',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
