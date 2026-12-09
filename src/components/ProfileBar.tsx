import { useEffect, useId, useRef, useState } from 'react';
import { Check, Sparkles, UserCheck, X } from 'lucide-react';
import { EMPTY_PATIENT_PROFILE, type PatientProfile } from '../lib/schema';

interface ProfileBarProps {
  profile: PatientProfile | null;
  onSaveProfile: (profile: PatientProfile | null) => void;
}

function splitCsv(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProfileBar({ profile, onSaveProfile }: ProfileBarProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ageId = useId();
  const allergyId = useId();
  const condId = useId();
  const medsId = useId();

  const [ageDraft, setAgeDraft] = useState(profile?.age ? String(profile.age) : '');
  const [pregnantDraft, setPregnantDraft] = useState<boolean>(
    profile?.pregnant_or_breastfeeding === true,
  );
  const [allergiesDraft, setAllergiesDraft] = useState(
    profile?.allergies.join(', ') ?? '',
  );
  const [conditionsDraft, setConditionsDraft] = useState(
    profile?.conditions.join(', ') ?? '',
  );
  const [medsDraft, setMedsDraft] = useState(profile?.current_medicines.join(', ') ?? '');

  useEffect(() => {
    setAgeDraft(profile?.age ? String(profile.age) : '');
    setPregnantDraft(profile?.pregnant_or_breastfeeding === true);
    setAllergiesDraft(profile?.allergies.join(', ') ?? '');
    setConditionsDraft(profile?.conditions.join(', ') ?? '');
    setMedsDraft(profile?.current_medicines.join(', ') ?? '');
  }, [profile, open]);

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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = Number.parseInt(ageDraft, 10);
    const next: PatientProfile = {
      ...EMPTY_PATIENT_PROFILE,
      age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : null,
      pregnant_or_breastfeeding: pregnantDraft,
      allergies: splitCsv(allergiesDraft),
      conditions: splitCsv(conditionsDraft),
      current_medicines: splitCsv(medsDraft),
    };
    onSaveProfile(next);
    setOpen(false);
  };

  const applyQuickAdultPreset = () => {
    setAgeDraft('25');
    setPregnantDraft(false);
    setAllergiesDraft('None');
    setConditionsDraft('None');
    setMedsDraft('None');
  };

  const summaryParts: string[] = [];
  if (profile?.age) summaryParts.push(`${profile.age} yrs`);
  if (profile?.pregnant_or_breastfeeding) summaryParts.push('Pregnant/nursing');
  if (profile?.allergies.length) {
    summaryParts.push(`Allergies: ${profile.allergies.join(', ')}`);
  }

  return (
    <>
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-emerald-500/40 hover:text-[var(--text-primary)]"
        >
          <UserCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          {profile ? (
            <span>
              <strong className="text-[var(--text-primary)]">Saved profile:</strong>{' '}
              {summaryParts.length > 0 ? summaryParts.join(' • ') : 'Active'} —{' '}
              <span className="text-emerald-400">Edit</span>
            </span>
          ) : (
            <span>
              Save age &amp; allergies once to skip repetitive questions{' '}
              <span className="text-emerald-400">• Setup</span>
            </span>
          )}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = '';
          setOpen(false);
        }}
        aria-labelledby="profile-dialog-title"
        className="w-[min(92vw,29rem)] rounded-3xl p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1
                id="profile-dialog-title"
                className="font-display text-lg font-bold text-[var(--text-primary)]"
              >
                Quick Health Profile
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                Saved locally so MediCare skips redundant questions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)]"
            aria-label="Close health profile"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={applyQuickAdultPreset}
          className="mt-4 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/15"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>1-Tap Fill: Healthy Adult (25 yrs, no allergies/meds)</span>
        </button>

        <form onSubmit={handleSave} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={ageId}
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Age (years)
              </label>
              <input
                id={ageId}
                type="number"
                min={1}
                max={120}
                value={ageDraft}
                onChange={(e) => setAgeDraft(e.target.value)}
                placeholder="e.g. 25"
                autoFocus
                className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={pregnantDraft}
                  onChange={(e) => setPregnantDraft(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span>Pregnant / breastfeeding</span>
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor={allergyId}
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Drug allergies (comma-separated)
            </label>
            <input
              id={allergyId}
              type="text"
              value={allergiesDraft}
              onChange={(e) => setAllergiesDraft(e.target.value)}
              placeholder="None, or e.g. Paracetamol, Sulfa"
              className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor={condId}
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Existing conditions (comma-separated)
            </label>
            <input
              id={condId}
              type="text"
              value={conditionsDraft}
              onChange={(e) => setConditionsDraft(e.target.value)}
              placeholder="None, or e.g. Asthma, Diabetes, Liver"
              className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor={medsId}
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Current medicines (comma-separated)
            </label>
            <input
              id={medsId}
              type="text"
              value={medsDraft}
              onChange={(e) => setMedsDraft(e.target.value)}
              placeholder="None, or e.g. Metformin"
              className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            {profile ? (
              <button
                type="button"
                onClick={() => {
                  onSaveProfile(null);
                  setOpen(false);
                }}
                className="min-h-10 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
              >
                Clear profile
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-10 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save profile</span>
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </>
  );
}
