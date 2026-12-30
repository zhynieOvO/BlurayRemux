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
        'group relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full p-[2px] border transition-[background-color,border-color,box-shadow] duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]/45 dark:focus-visible:ring-[#0a84ff]/55 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#141824]',
        'disabled:cursor-not-allowed disabled:opacity-45',
        checked
          ? 'bg-gradient-to-b from-[#1a8dff] to-[#006be0] border-white/30 shadow-[0_2px_8px_rgba(0,113,227,0.34),inset_0_1px_0_rgba(255,255,255,0.4)]'
          : 'bg-black/[0.12] dark:bg-white/[0.14] border-white/55 dark:border-white/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none block h-[18px] w-[20px] rounded-full bg-gradient-to-b from-white via-white/95 to-[#edf2fb] shadow-[0_2px_5px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,1)] transition-[transform,width] duration-250 ease-[cubic-bezier(0.34,1.36,0.64,1)]',
          'group-active:w-[23px]',
          checked ? 'translate-x-[16px] group-active:translate-x-[13px]' : 'translate-x-0'
        )}
      />
    </button>
  );
}
