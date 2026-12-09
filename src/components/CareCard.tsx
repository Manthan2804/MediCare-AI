import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  HeartPulse,
  Home,
  MapPin,
  MessageCircle,
  Pill,
  Plus,
  Share2,
  ShieldAlert,
  Sparkles,
  Timer,
} from 'lucide-react';
import type { MedicineEntry } from '../lib/medicines';
import type { CareCardData, Urgency } from '../lib/schema';

interface CareCardProps {
  careCard: CareCardData;
  urgency: Urgency;
  medicines: MedicineEntry[];
  guardrailNote?: string | null;
  onNewConsult: () => void;
}

const URGENCY_BADGE: Record<Urgency, { label: string; className: string }> = {
  self_care: {
    label: 'Self Care OK',
    className: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400',
  },
  see_doctor_soon: {
    label: 'See Doctor Soon',
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  emergency: {
    label: 'Urgent Care Needed',
    className: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
};

function formatCareCardText(
  careCard: CareCardData,
  urgency: Urgency,
  medicines: MedicineEntry[],
): string {
  const lines = [
    `Pulse Care Card (${URGENCY_BADGE[urgency].label})`,
    '',
    `Summary: ${careCard.summary}`,
    '',
    'Possible causes (not a diagnosis):',
    ...careCard.possible_causes.map((c) => `- ${c}`),
    '',
    `Home remedy — ${careCard.home_remedy.title}:`,
    ...careCard.home_remedy.steps.map((s, idx) => `${idx + 1}. ${s}`),
    '',
    'AI-suggested OTC options (confirm with a doctor or pharmacist):',
    ...(medicines.length > 0
      ? medicines.map((m) => `- ${m.genericName}: ${m.purpose} (${m.adultDose})`)
      : ['- Ask a doctor or pharmacist before taking any medicine.']),
    '',
    'See a doctor if:',
    ...careCard.see_doctor_if.map((r) => `- ${r}`),
    '',
    'Disclaimer: AI-suggested. Not a substitute for a doctor. Consult a doctor before taking any medicine.',
  ];
  return lines.join('\n');
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CareCard({
  careCard,
  urgency,
  medicines,
  guardrailNote,
  onNewConsult,
}: CareCardProps) {
  const [copied, setCopied] = useState(false);
  const [copiedMedId, setCopiedMedId] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (timerSeconds === null || timerSeconds <= 0) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerSeconds]);

  const summaryText = formatCareCardText(careCard, urgency, medicines);
  const badge = URGENCY_BADGE[urgency];
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;
  const totalSteps = careCard.home_remedy.steps.length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setShareStatus('Clipboard unavailable');
      window.setTimeout(() => setShareStatus(null), 2200);
    }
  };

  const handleCopyMed = async (id: string, name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedMedId(id);
      window.setTimeout(() => setCopiedMedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Pulse Care Card',
          text: summaryText,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    await handleCopy();
    setShareStatus('Copied to share');
    window.setTimeout(() => setShareStatus(null), 2200);
  };

  return (
    <motion.article
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      aria-labelledby="care-card-heading"
      className="glass-panel-strong mt-4 overflow-hidden rounded-3xl shadow-2xl"
    >
      {/* Action-First Header */}
      <div className="border-b border-[var(--border-subtle)] bg-gradient-to-r from-emerald-500/12 via-teal-500/10 to-sky-500/12 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <h1
              id="care-card-heading"
              className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl"
            >
              Your Action Care Card
            </h1>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
          {careCard.summary}
        </p>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* 1. Interactive Home Remedy FIRST ("Do this right now") */}
        <section aria-labelledby="remedy-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Home className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <h2
                id="remedy-heading"
                className="text-xs font-bold uppercase tracking-wider text-emerald-400"
              >
                Do this right now • 1 Home Remedy
              </h2>
            </div>
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              {completedCount}/{totalSteps} done
            </span>
          </div>

          <div className="mt-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {careCard.home_remedy.title}
              </h3>

              <button
                type="button"
                onClick={() =>
                  setTimerSeconds((prev) => (prev === null ? 15 * 60 : null))
                }
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-emerald-500/35 bg-[var(--bg-glass)] px-3 py-1 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/15"
              >
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {timerSeconds === null
                    ? 'Start 15m rest timer'
                    : timerSeconds === 0
                      ? 'Timer done! (Reset)'
                      : `${formatTimer(timerSeconds)} • Stop`}
                </span>
              </button>
            </div>

            <ol className="mt-3 space-y-2 text-sm">
              {careCard.home_remedy.steps.map((step, index) => {
                const done = Boolean(checkedSteps[index]);
                return (
                  <li key={step}>
                    <button
                      type="button"
                      onClick={() => toggleStep(index)}
                      aria-pressed={done}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        done
                          ? 'bg-emerald-500/12 text-[var(--text-muted)] line-through'
                          : 'text-[var(--text-primary)] hover:bg-[var(--bg-chip)]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          done
                            ? 'bg-emerald-500 text-white'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {done ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span>{step}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* 2. Generic OTC Options with 1-tap Copy & Nearest Pharmacy */}
        <section aria-labelledby="meds-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Pill className="h-4 w-4 text-teal-400" aria-hidden="true" />
              <h2
                id="meds-heading"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Generic OTC options
              </h2>
            </div>
            <span className="rounded-full border border-[var(--warn-border)] bg-[var(--warn-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--warn-text)]">
              AI-suggested • Confirm with doctor/pharmacist
            </span>
          </div>

          {medicines.length === 0 ? (
            <div className="mt-2.5 rounded-2xl border border-[var(--warn-border)] bg-[var(--warn-bg)] p-4 text-sm text-[var(--warn-text)]">
              <p className="font-semibold">
                Ask a doctor or pharmacist before taking any medicine.
              </p>
              {guardrailNote && (
                <p className="mt-1 text-xs opacity-90">{guardrailNote}</p>
              )}
            </div>
          ) : (
            <div className="mt-2.5 space-y-3">
              {guardrailNote && (
                <p className="text-xs text-[var(--warn-text)]">{guardrailNote}</p>
              )}
              {medicines.map((med) => (
                <div
                  key={med.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {med.genericName}
                      </h3>
                      <span className="text-xs text-[var(--text-muted)]">
                        {med.commonExamples}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyMed(med.id, med.genericName)}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-emerald-500/40"
                      >
                        {copiedMedId === med.id ? (
                          <Check
                            className="h-3 w-3 text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{copiedMedId === med.id ? 'Copied' : 'Copy name'}</span>
                      </button>

                      <a
                        href="https://www.google.com/maps/search/pharmacy+near+me"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-1 text-[11px] font-semibold text-sky-400 hover:border-sky-400/50"
                      >
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        <span>Pharmacy</span>
                      </a>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {med.purpose}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Dose note:</strong>{' '}
                    {med.adultDose}
                  </p>
                  <p className="mt-1 text-xs text-[var(--warn-text)]">
                    <strong>Avoid if:</strong> {med.avoidIf.join('; ')}.
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Possible causes + When to see a doctor side-by-side on wider screens */}
        <div className="grid gap-4 sm:grid-cols-2">
          <section aria-labelledby="causes-heading">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <h2
                id="causes-heading"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Could be (not a diagnosis)
              </h2>
            </div>
            <ul className="mt-2 space-y-2">
              {careCard.possible_causes.slice(0, 3).map((cause) => (
                <li
                  key={cause}
                  className="flex items-start gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400"
                    aria-hidden="true"
                  />
                  <span>{cause}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="redflags-heading">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400" aria-hidden="true" />
              <h2
                id="redflags-heading"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                See a doctor if
              </h2>
            </div>
            <ul className="mt-2 space-y-2">
              {careCard.see_doctor_if.map((flag) => (
                <li
                  key={flag}
                  className="flex items-start gap-2 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs leading-relaxed text-[var(--danger-text)] sm:text-sm"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400"
                    aria-hidden="true"
                  />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Required Care Card disclaimer block */}
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--warn-text)]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>AI-suggested. Not a substitute for a doctor.</strong> Consult a doctor
            before taking any medicine.
          </p>
        </div>

        {/* Quick Share & Export Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-chip-hover)]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied!' : 'Copy summary'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-chip-hover)]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp brief</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>

            {shareStatus && (
              <span role="status" className="text-xs font-medium text-emerald-400">
                {shareStatus}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onNewConsult}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New consult</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
