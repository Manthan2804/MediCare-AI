import { ShieldAlert } from 'lucide-react';

export function DisclaimerBar() {
  return (
    <div
      role="note"
      aria-label="Medical safety disclaimer"
      className="border-b border-[var(--border-subtle)] bg-[var(--warn-bg)] px-4 py-2 text-center text-xs font-medium text-[var(--warn-text)]"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-center gap-2">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          AI-suggested. Not a substitute for a doctor. Consult a doctor before taking any
          medicine.
        </span>
      </div>
    </div>
  );
}
