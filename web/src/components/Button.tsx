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
  primary:
    'bg-[var(--accent)] text-[var(--accent-fg)] shadow-[var(--shadow-primary)] hover:bg-[var(--accent-hover)] active:bg-[var(--accent-active)]',
  subtle:
    'bg-[var(--bg-control)] text-[var(--ink-primary)] border border-[var(--separator-strong)] shadow-[var(--shadow-control)] hover:bg-[var(--bg-control-hover)] active:bg-[var(--bg-control-active)]',
  danger:
    'bg-[var(--danger)] text-white shadow-[0_1px_2px_rgba(215,0,21,0.28),inset_0_0.5px_0_rgba(255,255,255,0.2)] hover:bg-[var(--danger-hover)] active:opacity-90',
  ghost:
    'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-ghost-hover)] active:bg-[var(--bg-ghost-active)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-xs',
  md: 'h-9 px-3.5 text-[13px]',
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
        'mac-btn',
        `mac-btn--${variant}`,
        'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] font-medium whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-150 cursor-pointer select-none',
        'active:scale-[0.985]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-canvas)]',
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
