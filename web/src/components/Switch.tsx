import { cn } from '../lib/cn';

type SwitchProps = {
  checked: boolean;
  disabled?: boolean;
  className?: string;
  'aria-label': string;
  onChange?: () => void;
};

export function Switch({
  checked,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  onChange,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange?.()}
      className={cn(
        'relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]/45 dark:focus-visible:ring-[#0a84ff]/55 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#252528]',
        'disabled:cursor-not-allowed disabled:opacity-45',
        checked
          ? 'bg-[#0071e3] dark:bg-[#0a84ff]'
          : 'bg-black/[0.14] dark:bg-white/[0.18]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none block h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_2.5px_rgba(0,0,0,0.24)] transition-transform duration-150',
          checked ? 'translate-x-4' : 'translate-x-0'
        )}
      />
    </button>
  );
}
