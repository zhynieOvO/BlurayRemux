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
    <header className="workflow-heading">
      <div className="min-w-0">
        <p className="workflow-heading__step">{step}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="workflow-heading__title">{title}</h1>
          {detail}
        </div>
        <p className="workflow-heading__description">{description}</p>
      </div>
      {actions ? <div className="workflow-heading__actions">{actions}</div> : null}
    </header>
  );
}
