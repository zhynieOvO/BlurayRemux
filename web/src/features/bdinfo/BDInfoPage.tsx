import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardPaste,
  Loader2,
  X,
} from 'lucide-react';
import type { ParsedBDInfo, SourceEntry } from '../../api/types';
import { Button } from '../../components/Button';
import { WorkflowHeader } from '../../components/WorkflowHeader';
import { getMessages, type Locale } from '../../i18n';
import { sampleBDInfo } from './sampleBDInfo';

type BDInfoPageProps = {
  locale?: Locale;
  source: SourceEntry;
  bdinfoText: string;
  parsed: ParsedBDInfo | null;
  error: string | null;
  loading: boolean;
  onBack: () => void;
  onTextChange: (value: string) => void;
  onSubmit: () => Promise<void> | void;
};

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
}

export function BDInfoPage({
  locale = 'zh',
  bdinfoText,
  error,
  loading,
  onBack,
  onTextChange,
  onSubmit,
}: BDInfoPageProps) {
  const text = getMessages(locale);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pastedTimerRef = useRef<number | null>(null);
  const onTextChangeRef = useRef(onTextChange);
  onTextChangeRef.current = onTextChange;
  const loadingRef = useRef(loading);
  loadingRef.current = loading;
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState(false);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);
  const trimmed = bdinfoText.trim();
  const lineCount = trimmed ? bdinfoText.split(/\r?\n/).length : 0;
  const hasPlaylistReport = /playlist\s+report/i.test(bdinfoText);

  useEffect(() => {
    return () => {
      if (pastedTimerRef.current !== null) {
        window.clearTimeout(pastedTimerRef.current);
      }
    };
  }, []);

  const markPasted = () => {
    setPasted(true);
    if (pastedTimerRef.current !== null) {
      window.clearTimeout(pastedTimerRef.current);
    }
    pastedTimerRef.current = window.setTimeout(() => {
      setPasted(false);
      pastedTimerRef.current = null;
    }, 1800);
  };

  useEffect(() => {
    const handleWindowPaste = (event: ClipboardEvent) => {
      if (loadingRef.current || isEditableElement(event.target)) {
        return;
      }
      const clipText = event.clipboardData?.getData('text/plain');
      if (!clipText || !clipText.trim()) {
        return;
      }
      event.preventDefault();
      setClipboardNotice(null);
      onTextChangeRef.current(clipText);
      markPasted();
      textareaRef.current?.focus();
    };
    window.addEventListener('paste', handleWindowPaste);
    return () => {
      window.removeEventListener('paste', handleWindowPaste);
    };
  }, []);

  const readClipboardText = async (): Promise<string | null> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return null;
    }
    if (typeof navigator.clipboard.readText === 'function') {
      return navigator.clipboard.readText();
    }
    if (typeof navigator.clipboard.read === 'function') {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        if (item.types.includes('text/plain')) {
          const blob = await item.getType('text/plain');
          return blob.text();
        }
      }
      return '';
    }
    return null;
  };

  const handlePasteFromClipboard = async () => {
    if (loading || pasting) {
      return;
    }

    // Start clipboard read immediately inside the click gesture before state updates
    // so strict browsers (e.g. Safari) preserve transient user activation.
    const hasAsyncClipboard =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.clipboard) &&
      (typeof navigator.clipboard.readText === 'function' ||
        typeof navigator.clipboard.read === 'function');

    const readPromise = hasAsyncClipboard ? readClipboardText() : null;
    setClipboardNotice(null);

    if (readPromise) {
      setPasting(true);
      try {
        const clipText = await readPromise;
        if (clipText !== null) {
          if (!clipText.trim()) {
            setClipboardNotice(text.bdinfo.clipboardEmpty);
            textareaRef.current?.focus();
            return;
          }
          onTextChange(clipText);
          markPasted();
          textareaRef.current?.focus();
          return;
        }
      } catch {
        // Fall through to focus + explicit reason notice.
      } finally {
        setPasting(false);
      }
    }

    const textarea = textareaRef.current;
    if (textarea) {
      textarea.focus();
      textarea.select();
      try {
        const before = textarea.value;
        if (typeof document.execCommand === 'function' && document.execCommand('paste')) {
          if (textarea.value !== before && textarea.value.trim()) {
            onTextChange(textarea.value);
            markPasted();
            return;
          }
        }
      } catch {
        // Ignore unsupported execCommand and show clear guidance below.
      }
    }

    const isInsecureHttp = typeof window !== 'undefined' && window.isSecureContext === false;
    setClipboardNotice(
      isInsecureHttp ? text.bdinfo.clipboardInsecureHttp : text.bdinfo.clipboardPermissionDenied
    );
  };

  return (
    <section className="space-y-4">
      <WorkflowHeader
        step={text.workbench.stepLabel(2)}
        title={text.bdinfo.title}
        description={text.workbench.descriptions.bdinfo}
      />

      <div className="mac-card p-3 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-h-8">
            {hasPlaylistReport ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1a7f37]/10 dark:bg-[#30d158]/16 px-2.5 py-1 text-[11px] font-semibold text-[#1a7f37] dark:text-[#30d158]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {text.bdinfo.playlistDetected}
              </span>
            ) : null}
            {lineCount > 0 ? <span className="mac-pill">{text.bdinfo.linesCount(lineCount)}</span> : null}
          </div>

          <div className="flex items-center gap-1.5">
            {bdinfoText && !loading ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setClipboardNotice(null);
                  setPasted(false);
                  onTextChange('');
                }}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{text.bdinfo.clearButton}</span>
              </Button>
            ) : null}
            <Button
              variant="subtle"
              size="sm"
              onClick={() => void handlePasteFromClipboard()}
              disabled={loading || pasting}
            >
              {pasted ? (
                <Check className="h-3.5 w-3.5 text-[#1a7f37] dark:text-[#30d158]" aria-hidden="true" />
              ) : (
                <ClipboardPaste className="h-3.5 w-3.5 text-[#0071e3] dark:text-[#0a84ff]" aria-hidden="true" />
              )}
              <span>{pasted ? text.bdinfo.pastedFeedback : text.bdinfo.pasteButton}</span>
            </Button>
          </div>
        </div>

        {clipboardNotice ? (
          <div
            role="status"
            className="mac-reveal flex items-start gap-2 rounded-2xl border border-[#b25000]/22 dark:border-[#ff9f0a]/30 bg-[#b25000]/[0.06] dark:bg-[#ff9f0a]/[0.12] px-3.5 py-2.5 text-xs text-[#8f3f00] dark:text-[#ffd080]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#b25000] dark:text-[#ff9f0a]" aria-hidden="true" />
            <span className="break-words">{clipboardNotice}</span>
          </div>
        ) : null}

        <textarea
          ref={textareaRef}
          value={bdinfoText}
          onChange={(event) => {
            if (clipboardNotice) {
              setClipboardNotice(null);
            }
            if (pasted) {
              setPasted(false);
            }
            onTextChange(event.target.value);
          }}
          rows={14}
          spellCheck={false}
          autoCapitalize="off"
          placeholder={text.bdinfo.placeholder}
          aria-label={text.bdinfo.placeholder}
          className="mac-input min-h-60 sm:min-h-72 bg-white/55 dark:bg-[#0e121b]/65 focus:bg-white/85 dark:focus:bg-[#131824]/85 p-3 sm:p-3.5 font-mono text-base sm:text-[12.5px] leading-relaxed resize-y"
        />

        {loading ? (
          <div
            role="status"
            className="mac-reveal flex items-center gap-2.5 rounded-2xl border border-[#0071e3]/20 dark:border-[#0a84ff]/30 bg-[#0071e3]/[0.06] dark:bg-[#0a84ff]/[0.14] px-3.5 py-2.5 text-xs text-[#0055ad] dark:text-[#70c0ff]"
          >
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0071e3] dark:text-[#0a84ff]" aria-hidden="true" />
            <span>{text.bdinfo.resolvingHint}</span>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mac-reveal flex items-start gap-2.5 rounded-2xl border border-[#d70015]/20 dark:border-[#ff453a]/30 bg-[#d70015]/[0.06] dark:bg-[#ff453a]/[0.12] px-3.5 py-2.5 text-xs text-[#b80012] dark:text-[#ff6961]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="break-words">{error}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <Button variant="subtle" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{text.bdinfo.backButton}</span>
          </Button>

          <Button onClick={() => void onSubmit()} disabled={!trimmed || loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            <span>{loading ? text.bdinfo.submittingButton : text.bdinfo.submitButton}</span>
            {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </Button>
        </div>
      </div>

      <details className="mac-card group overflow-hidden">
        <summary className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-[#515154] hover:text-[#1d1d1f] dark:text-[#aeaeb2] dark:hover:text-[#f5f5f7] cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
          <ChevronRight
            className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-open:rotate-90"
            aria-hidden="true"
          />
          <span>{text.bdinfo.sampleTitle}</span>
        </summary>
        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
          <pre className="rounded-2xl bg-[#121622]/90 dark:bg-[#0a0d15]/85 text-[#e8edf6] border border-white/[0.1] font-mono text-xs leading-relaxed p-3.5 overflow-auto max-h-72">
            {sampleBDInfo}
          </pre>
        </div>
      </details>
    </section>
  );
}
