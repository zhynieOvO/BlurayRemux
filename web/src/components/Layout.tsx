import type { PropsWithChildren } from 'react';
import { Check, Disc, FileVideo, Languages, ListVideo, RotateCcw } from 'lucide-react';
import { Brand } from './Brand';
import { Button } from './Button';
import { ThemeStylePicker } from './ThemeStylePicker';
import { ThemeToggle } from './ThemeToggle';
import { getMessages, type Locale } from '../i18n';
import type { Theme, ThemeStyle } from '../theme';

export type WorkflowStep = 'scan' | 'bdinfo' | 'editor' | 'review';

type LayoutProps = PropsWithChildren<{
  currentStep: WorkflowStep;
  unlockedSteps?: Partial<Record<WorkflowStep, boolean>>;
  onSelectStep?: (step: WorkflowStep) => void;
  locale: Locale;
  onToggleLocale: () => void;
  theme?: Theme;
  onToggleTheme?: () => void;
  themeStyle?: ThemeStyle;
  onSelectThemeStyle?: (style: ThemeStyle) => void;
  onBackToScan?: () => Promise<void> | void;
  backToScanDisabled?: boolean;
  showViewActiveJob?: boolean;
  onViewActiveJob?: () => void;
  context: {
    source: string;
    playlist: string;
    output: string;
    task: string;
  };
}>;

const steps = ['scan', 'bdinfo', 'editor', 'review'] as const;

export function Layout({
  currentStep,
  unlockedSteps,
  onSelectStep,
  locale,
  onToggleLocale,
  theme = 'light',
  onToggleTheme,
  themeStyle = 'macos',
  onSelectThemeStyle,
  onBackToScan,
  backToScanDisabled = false,
  showViewActiveJob = false,
  onViewActiveJob,
  context,
  children,
}: LayoutProps) {
  const text = getMessages(locale);
  const buildTime = import.meta.env.VITE_BUILD_TIME || text.layout.buildTimeFallback;
  const activeIndex = steps.indexOf(currentStep);
  const isTopNavStyle = themeStyle === 'cinema' || themeStyle === 'linear' || themeStyle === 'paper';
  const contextFields = [
    { key: 'source', value: context.source, icon: Disc, label: text.layout.contextLabels.source },
    { key: 'playlist', value: context.playlist, icon: ListVideo, label: text.layout.contextLabels.playlist },
    { key: 'output', value: context.output, icon: FileVideo, label: text.layout.contextLabels.output },
  ].filter(({ value }) => value && value !== text.layout.pendingValue);
  const showTask = Boolean(context.task && context.task !== text.layout.readyState);
  const showContextStrip = (currentStep !== 'scan' && contextFields.length > 0) || showTask;

  return (
    <div className="mac-shell" data-layout={themeStyle}>
      <a className="mac-shell__skip" href="#workbench-main">
        {text.workbench.skipToMain}
      </a>

      <aside className="mac-sidebar">
        <div className="mac-sidebar__brand">
          <Brand name={text.layout.appTitle} />
        </div>

        <nav className="mac-nav" aria-label={text.layout.shellNavAria}>
          <div className="mac-nav__caption" aria-hidden="true">
            {text.workbench.workflow}
          </div>
          <ol className="mac-nav__list">
            {steps.map((step, index) => {
              const isActive = step === currentStep;
              const isUnlocked = unlockedSteps ? Boolean(unlockedSteps[step]) : index <= activeIndex;
              const isCompleted = index < activeIndex && isUnlocked;

              return (
                <li key={step} className="mac-nav__entry">
                  <button
                    type="button"
                    className="mac-nav__item"
                    aria-current={isActive ? 'step' : undefined}
                    data-complete={isCompleted || undefined}
                    disabled={!isUnlocked}
                    onClick={() => {
                      if (isUnlocked && !isActive) {
                        onSelectStep?.(step);
                      }
                    }}
                  >
                    <span className="mac-nav__badge" aria-hidden="true">
                      {isCompleted ? <Check size={13} strokeWidth={2.6} /> : index + 1}
                    </span>
                    <span className="mac-nav__label">{text.layout.steps[step]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {!isTopNavStyle ? (
          <footer className="mac-sidebar__engine">
            <div className="mac-sidebar__engine-row">
              <span className="mac-sidebar__engine-dot" aria-hidden="true" />
              <span>MakeMKV</span>
              <span className="font-normal text-[var(--ink-tertiary)]">· {text.workbench.directCopy}</span>
            </div>
            <span className="mac-sidebar__engine-sub">{text.workbench.engineSub}</span>
            <div className="mac-sidebar__build">
              {text.layout.buildTimeTitle}: {buildTime}
            </div>
          </footer>
        ) : null}
      </aside>

      <header className="mac-toolbar">
        <div className="mac-toolbar__inner">
          <div className="mac-toolbar__lead">
            <Brand name={text.layout.appTitle} />
            <span className="mac-toolbar__workspace">{text.workbench.workspace}</span>
          </div>
          <div className="mac-toolbar__actions">
            {showViewActiveJob && onViewActiveJob ? (
              <Button variant="subtle" size="sm" onClick={onViewActiveJob}>
                <span className="h-1.5 w-1.5 rounded-full bg-[#e67700] dark:bg-[#ff9f0a] animate-pulse" aria-hidden="true" />
                <span>{text.layout.viewActiveJob}</span>
              </Button>
            ) : null}
            {onBackToScan && activeIndex > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => void onBackToScan()} disabled={backToScanDisabled}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{text.layout.backToScan}</span>
              </Button>
            ) : null}
            {onSelectThemeStyle ? (
              <ThemeStylePicker
                theme={theme}
                themeStyle={themeStyle}
                locale={locale}
                onSelect={onSelectThemeStyle}
              />
            ) : null}
            {onToggleTheme ? <ThemeToggle theme={theme} locale={locale} onToggle={onToggleTheme} /> : null}
            <Button variant="ghost" size="sm" onClick={onToggleLocale}>
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{text.layout.localeToggle}</span>
            </Button>
          </div>
        </div>
      </header>

      <main id="workbench-main" tabIndex={-1} className="mac-main">
        {showContextStrip ? (
          <section aria-label={text.layout.contextAria} className="mac-context">
            <dl className="mac-context__fields">
              {contextFields.map(({ key, value, icon: Icon, label }) => (
                <div className="mac-context__item" data-field={key} key={key}>
                  <dt>
                    <Icon size={13} aria-hidden="true" />
                    {label}
                  </dt>
                  <dd title={value}>{value}</dd>
                </div>
              ))}
            </dl>
            {showTask ? <span className="mac-context__status">{context.task}</span> : null}
          </section>
        ) : null}
        {children}
      </main>

      {isTopNavStyle ? (
        <footer className="mac-statusbar">
          <div className="mac-statusbar__inner">
            <div className="mac-statusbar__engine">
              <span className="mac-sidebar__engine-dot" aria-hidden="true" />
              <span className="font-semibold text-[var(--ink-primary)]">MakeMKV</span>
              <span>· {text.workbench.directCopy}</span>
              <span className="hidden sm:inline opacity-75">· {text.workbench.engineSub}</span>
            </div>
            <div className="mac-statusbar__build">
              {text.layout.buildTimeTitle}: {buildTime}
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
