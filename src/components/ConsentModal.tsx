import { useEffect, useRef } from 'react';
import { CheckCircle2, HeartHandshake, ShieldCheck } from 'lucide-react';

interface ConsentModalProps {
  open: boolean;
  onAccept: () => void;
}

export function ConsentModal({ open, onAccept }: ConsentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      dialog.returnValue = '';
    }
  }, [open]);

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    // First-run consent must be explicitly accepted before using Pulse
    e.preventDefault();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="none"
      onCancel={handleCancel}
      aria-labelledby="consent-title"
      className="w-[min(92vw,32rem)] rounded-3xl p-6 shadow-2xl sm:p-7"
    >
      <div className="flex items-start gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <HeartHandshake className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1
            id="consent-title"
            className="font-display text-xl font-bold text-[var(--text-primary)]"
          >
            Welcome to Pulse
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Before we chat with MediCare, please confirm how this tool works.
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-3 text-sm text-[var(--text-secondary)]">
        <li className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <span>
            <strong className="text-[var(--text-primary)]">
              Informational triage only:
            </strong>{' '}
            Pulse is an AI assistant, not a licensed doctor. It never provides a medical
            diagnosis.
          </span>
        </li>
        <li className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
            aria-hidden="true"
          />
          <span>
            <strong className="text-[var(--text-primary)]">
              Confirm every medicine:
            </strong>{' '}
            Any suggested over-the-counter option is AI-suggested and must be confirmed
            with a doctor or pharmacist first.
          </span>
        </li>
        <li className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
            aria-hidden="true"
          />
          <span>
            <strong className="text-[var(--text-primary)]">Emergencies:</strong> If you
            have chest pain, trouble breathing, stroke signs, or thoughts of self-harm,
            call <strong className="text-[var(--text-primary)]">112</strong> /{' '}
            <strong className="text-[var(--text-primary)]">108</strong> (India) or{' '}
            <strong className="text-[var(--text-primary)]">14416</strong> (Tele-MANAS)
            immediately.
          </span>
        </li>
      </ul>

      <p className="mt-4 text-xs text-[var(--text-muted)]">
        Your chats stay locally in your browser&apos;s storage. Symptom messages are sent
        only to the Gemini API using your configured key.
      </p>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          autoFocus
          onClick={onAccept}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-transform active:scale-[0.99] sm:w-auto"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>I understand &amp; continue</span>
        </button>
      </div>
    </dialog>
  );
}
