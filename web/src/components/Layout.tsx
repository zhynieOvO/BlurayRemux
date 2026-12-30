import type { PropsWithChildren } from 'react';
import { Check, Disc, FileVideo, Languages, ListVideo, RotateCcw } from 'lucide-react';
import { Brand } from './Brand';
import { Button } from './Button';
import { ThemeToggle } from './ThemeToggle';
import { getMessages, type Locale } from '../i18n';
import type { Theme } from '../theme';

export type WorkflowStep = 'login' | 'scan' | 'bdinfo' | 'editor' | 'review';

type LayoutProps = PropsWithChildren<{
  currentStep: WorkflowStep;
  locale: Locale;
  onToggleLocale: () => void;
  theme?: Theme;
  onToggleTheme?: () => void;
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
  locale,
  onToggleLocale,
  theme = 'light',
  onToggleTheme,
  onBackToScan,
  backToScanDisabled = false,
  showViewActiveJob = false,
  onViewActiveJob,
  context,
  children,
}: LayoutProps) {
  const text = getMessages(locale);
  const buildTime = import.meta.env.VITE_BUILD_TIME || text.layout.buildTimeFallback;
  const activeStep = currentStep === 'login' ? 'scan' : currentStep;
  const activeIndex = steps.indexOf(activeStep);
  const contextFields = [
    { key: 'source', value: context.source, icon: Disc, label: text.layout.contextLabels.source },
    { key: 'playlist', value: context.playlist, icon: ListVideo, label: text.layout.contextLabels.playlist },
    { key: 'output', value: context.output, icon: FileVideo, label: text.layout.contextLabels.output },
  ].filter(({ value }) => value && value !== text.layout.pendingValue);
  const showTask = Boolean(
    context.task && context.task !== text.layout.readyState && context.task !== text.layout.lockedState
  );

  return (
    <div className="workbench">
      <a className="workbench__skip" href="#workbench-main">{text.workbench.skipToMain}</a>
      <aside className="workbench__rail">
        <Brand name={text.layout.appTitle} />
        <nav className="workbench-nav" aria-label={text.layout.shellNavAria}>
          <div className="workbench-nav__caption" aria-hidden="true">{text.workbench.workflow}</div>
          <ol className="workbench-nav__steps">
            {steps.map((step, index) => {
              const isCompleted = index < activeIndex;
              return (
                <li key={step}>
                  <span
                    className="workbench-nav__step"
                    aria-current={step === activeStep ? 'step' : undefined}
                    data-complete={isCompleted || undefined}
                  >
                    <span className="workbench-nav__number" aria-hidden="true">
                      {isCompleted ? <Check size={14} strokeWidth={2.5} /> : index + 1}
                    </span>
                    <span>{text.layout.steps[step]}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className="workbench__engine">
          <span className="workbench__engine-dot" aria-hidden="true" />
          <span>MakeMKV</span>
          <span>{text.workbench.directCopy}</span>
        </div>
      </aside>

      <header className="workbench__toolbar">
        <div className="workbench__toolbar-inner">
          <Brand name={text.layout.appTitle} />
          <span className="workbench__toolbar-label">{text.workbench.workspace}</span>
          <div className="workbench__tools">
            {showViewActiveJob && onViewActiveJob ? (
              <Button variant="subtle" size="sm" onClick={onViewActiveJob}>
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                <span>{text.layout.viewActiveJob}</span>
              </Button>
            ) : null}
            {onBackToScan && activeIndex > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => void onBackToScan()} disabled={backToScanDisabled}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{text.layout.backToScan}</span>
              </Button>
            ) : null}
            {onToggleTheme ? <ThemeToggle theme={theme} locale={locale} onToggle={onToggleTheme} /> : null}
            <Button variant="ghost" size="sm" onClick={onToggleLocale}>
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{text.layout.localeToggle}</span>
            </Button>
          </div>
        </div>
      </header>

      <main id="workbench-main" tabIndex={-1} className="workbench__main">
        {contextFields.length || showTask ? (
          <section aria-label={text.layout.contextAria} className="workbench-context">
            <dl className="workbench-context__fields">
              {contextFields.map(({ key, value, icon: Icon, label }) => (
                <div className="workbench-context__item" key={key}>
                  <dt><Icon size={15} aria-hidden="true" />{label}</dt>
                  <dd title={value}>{value}</dd>
                </div>
              ))}
            </dl>
            {showTask ? <span className="workbench-context__status">{context.task}</span> : null}
          </section>
        ) : null}
        {children}
      </main>

      <footer className="workbench__footer">
        {text.layout.buildTimeTitle}: {buildTime}
      </footer>
    </div>
  );
}
