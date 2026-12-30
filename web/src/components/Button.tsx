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
    'bg-[#0071e3] text-white shadow-[0_1px_2px_rgba(0,113,227,0.32),inset_0_0.5px_0_rgba(255,255,255,0.28)] hover:bg-[#0062c4] active:bg-[#0055ad] dark:bg-[#0a84ff] dark:text-white dark:hover:bg-[#2997ff] dark:active:bg-[#0070e0]',
  subtle:
    'bg-white text-[#1d1d1f] border border-black/12 shadow-[0_1px_1.5px_rgba(0,0,0,0.05)] hover:bg-[#f5f5f7] hover:border-black/18 active:bg-[#ebebee] dark:bg-[#2c2c30] dark:text-[#f5f5f7] dark:border-white/14 dark:hover:bg-[#36363b] dark:hover:border-white/20 dark:active:bg-[#3f3f45]',
  danger:
    'bg-[#d70015] text-white shadow-[0_1px_2px_rgba(215,0,21,0.28),inset_0_0.5px_0_rgba(255,255,255,0.2)] hover:bg-[#b80012] active:bg-[#9c000f] dark:bg-[#ff453a] dark:text-white dark:hover:bg-[#ff6259] dark:active:bg-[#e6392f]',
  ghost:
    'text-[#515154] hover:text-[#1d1d1f] hover:bg-black/[0.05] active:bg-black/[0.08] dark:text-[#aeaeb2] dark:hover:text-[#f5f5f7] dark:hover:bg-white/[0.08] dark:active:bg-white/[0.12]',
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
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-150 cursor-pointer select-none',
        'active:scale-[0.985]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]/45 dark:focus-visible:ring-[#0a84ff]/55 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#1c1c1e]',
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
