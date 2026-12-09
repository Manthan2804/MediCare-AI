import { useEffect, useId, useRef, useState } from 'react';
import { ExternalLink, Eye, EyeOff, KeyRound, Trash2, X } from 'lucide-react';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  envHasKey: boolean;
  modelName: string;
  onSaveApiKey: (key: string) => void;
  onClearAllData: () => void;
}

export function SettingsDialog({
  open,
  onClose,
  apiKey,
  envHasKey,
  modelName,
  onSaveApiKey,
  onClearAllData,
}: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputId = useId();
  const hintId = useId();
  const [draftKey, setDraftKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setDraftKey(apiKey);
  }, [apiKey, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setConfirmClear(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      dialog.returnValue = '';
    }
  }, [open]);

  // Pointer light-dismiss fallback for browsers lacking <dialog closedby="any">
  const pressedOutsideRef = useRef(false);
  const isOutside = (
    e: React.PointerEvent<HTMLDialogElement>,
    dialog: HTMLDialogElement,
  ) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(draftKey.trim());
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      onPointerDown={(e) => {
        if (dialogRef.current)
          pressedOutsideRef.current = isOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if (
          dialogRef.current &&
          pressedOutsideRef.current &&
          isOutside(e, dialogRef.current)
        ) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      aria-labelledby="settings-title"
      className="w-[min(92vw,30rem)] rounded-3xl p-6 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1
            id="settings-title"
            className="font-display text-lg font-bold text-[var(--text-primary)]"
          >
            MediCare Settings
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Close settings"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Gemini API Key
          </label>
          <p
            id={hintId}
            className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]"
          >
            {envHasKey
              ? 'An environment key (VITE_GEMINI_API_KEY) is active. You can override it locally below.'
              : 'Stored only in your browser localStorage. Calls go straight to Google Gemini.'}
          </p>

          <div className="relative mt-2.5">
            <input
              id={inputId}
              type={showKey ? 'text' : 'password'}
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="AIza..."
              autoComplete="off"
              aria-describedby={hintId}
              autoFocus
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-chip)] py-2.5 pl-3.5 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"
          >
            <span>Get a free Gemini API key in Google AI Studio</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Active model:</span>{' '}
          <code className="rounded bg-black/20 px-1.5 py-0.5 text-[11px]">
            {modelName}
          </code>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true);
                return;
              }
              onClearAllData();
              setDraftKey('');
              setConfirmClear(false);
              onClose();
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs font-semibold text-[var(--danger-text)] transition-opacity hover:opacity-90"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{confirmClear ? 'Click again to wipe all data' : 'Clear my data'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20"
            >
              Save key
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
