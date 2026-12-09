import { useEffect, useRef, useState } from 'react';
import { Clock, MessageSquare, Trash2, X } from 'lucide-react';
import type { ConsultSession } from '../lib/schema';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  sessions: ConsultSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onClearAllData: () => void;
}

export function HistoryDrawer({
  open,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onClearAllData,
}: HistoryDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);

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
      aria-labelledby="history-title"
      className="w-[min(92vw,28rem)] rounded-3xl p-6 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1
            id="history-title"
            className="font-display text-lg font-bold text-[var(--text-primary)]"
          >
            Past Consultations
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Close consultation history"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center">
          <MessageSquare
            className="mx-auto h-7 w-7 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <p className="mt-2 text-sm font-medium text-[var(--text-secondary)]">
            No saved check-ins yet
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Consultations are saved locally on this device only.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <li
                key={session.id}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-colors ${
                  isActive
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] hover:border-[var(--border-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectSession(session.id);
                    onClose();
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {session.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {new Date(session.updatedAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    • {session.stage === 'result' ? 'Care Card ready' : session.stage}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSession(session.id)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-text)]"
                  aria-label={`Delete consultation ${session.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {sessions.length > 0 && (
        <div className="mt-5 flex justify-end border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true);
                return;
              }
              onClearAllData();
              setConfirmClear(false);
              onClose();
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--danger-text)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{confirmClear ? 'Confirm clear all data' : 'Clear my data'}</span>
          </button>
        </div>
      )}
    </dialog>
  );
}
