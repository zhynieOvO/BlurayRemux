import type { Draft, ParsedBDInfo, ResolveWarning, SourceEntry } from './api/types';
import type { WorkflowStep } from './components/Layout';

export type PersistedWorkflowState = {
  step: WorkflowStep;
  sources: SourceEntry[];
  selectedSourceId: string | null;
  bdinfoText: string;
  parsedBDInfo: ParsedBDInfo | null;
  resolveWarnings?: ResolveWarning[];
  draft: Draft | null;
  filenamePreview: string;
  outputFilename: string;
  filenameEdited: boolean;
  currentJobId?: string | null;
};

export const workflowStorageKey = 'mkv-maker-workflow';

const validWorkflowSteps = new Set<string>(['scan', 'bdinfo', 'editor', 'review']);

export function loadStoredWorkflowState(): PersistedWorkflowState | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const raw = window.localStorage.getItem(workflowStorageKey);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as PersistedWorkflowState & { step?: string };
    const step: WorkflowStep =
      typeof parsed.step === 'string' && validWorkflowSteps.has(parsed.step)
        ? (parsed.step as WorkflowStep)
        : 'scan';
    return { ...parsed, step };
  } catch {
    return null;
  }
}

export function saveStoredWorkflowState(value: PersistedWorkflowState | null): void {
  if (typeof window === 'undefined') {
    return;
  }
  if (!value) {
    window.localStorage.removeItem(workflowStorageKey);
    return;
  }
  window.localStorage.setItem(workflowStorageKey, JSON.stringify(value));
}
