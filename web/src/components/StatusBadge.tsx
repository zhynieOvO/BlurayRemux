import type { JobStatus } from '../api/types';
import { getMessages, type Locale } from '../i18n';
import { cn } from '../lib/cn';

type StatusBadgeProps = {
  status: JobStatus;
  locale?: Locale;
};

const statusConfig: Record<JobStatus, { pill: string; dot: string }> = {
  running: {
    pill: 'bg-[#b25000]/10 text-[#b25000] ring-[#b25000]/20 dark:bg-[#ff9f0a]/16 dark:text-[#ffb340] dark:ring-[#ff9f0a]/30',
    dot: 'bg-[#e67700] dark:bg-[#ff9f0a] animate-pulse',
  },
  succeeded: {
    pill: 'bg-[#1a7f37]/10 text-[#1a7f37] ring-[#1a7f37]/20 dark:bg-[#30d158]/16 dark:text-[#30d158] dark:ring-[#30d158]/30',
    dot: 'bg-[#1a7f37] dark:bg-[#30d158]',
  },
  failed: {
    pill: 'bg-[#d70015]/10 text-[#d70015] ring-[#d70015]/20 dark:bg-[#ff453a]/16 dark:text-[#ff6961] dark:ring-[#ff453a]/30',
    dot: 'bg-[#d70015] dark:bg-[#ff453a]',
  },
};

export function StatusBadge({ status, locale = 'zh' }: StatusBadgeProps) {
  const text = getMessages(locale);
  const styles = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap',
        styles.pill
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', styles.dot)} aria-hidden="true" />
      {text.status[status]}
    </span>
  );
}
