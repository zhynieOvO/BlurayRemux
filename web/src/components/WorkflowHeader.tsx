import type { ReactNode } from 'react';

type WorkflowHeaderProps = {
  step: string;
  title: string;
  description: string;
  detail?: ReactNode;
  actions?: ReactNode;
};

export function WorkflowHeader({ step, title, description, detail, actions }: WorkflowHeaderProps) {
  return (
    <header className="mac-heading">
      <div className="min-w-0">
        <p className="mac-heading__eyebrow">{step}</p>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h1 className="mac-heading__title">{title}</h1>
          {detail}
        </div>
        <p className="mac-heading__desc">{description}</p>
      </div>
      {actions ? <div className="mac-heading__actions">{actions}</div> : null}
    </header>
  );
}
