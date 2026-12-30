export const remuxedSourcesStorageKey = 'mkv-maker-remuxed-sources';

export function loadStoredRemuxedSourceIds(): string[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(remuxedSourcesStorageKey);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
  } catch {
    return [];
  }
}

export function saveStoredRemuxedSourceIds(sourceIds: string[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(remuxedSourcesStorageKey, JSON.stringify(sourceIds));
}
