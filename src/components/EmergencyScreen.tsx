import { motion, useReducedMotion } from 'framer-motion';
import { HeartHandshake, PhoneCall, Plus, ShieldAlert } from 'lucide-react';
import type { EmergencyMatch } from '../lib/schema';

interface EmergencyScreenProps {
  match: EmergencyMatch;
  onNewConsult: () => void;
}

export function EmergencyScreen({ match, onNewConsult }: EmergencyScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      role="alert"
      aria-labelledby="emergency-title"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-8 sm:px-6"
    >
      <div className="rounded-3xl border-2 border-[var(--danger-border)] bg-[var(--bg-glass-strong)] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <span className="inline-block rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
              Immediate Safety Priority
            </span>
            <h1
              id="emergency-title"
              className="font-display mt-2 text-2xl font-extrabold text-[var(--text-primary)]"
            >
              {match.isMentalHealth
                ? 'You do not have to go through this alone.'
                : 'Please seek urgent medical help right now.'}
            </h1>
          </div>
        </div>

        <p className="mt-4 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--danger-text)]">
          {match.reason}
        </p>

        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          For your safety, MediCare does not suggest home remedies or medicines for urgent
          or crisis symptoms. Please contact emergency services or go to the nearest
          hospital emergency room immediately.
        </p>

        {/* Helpline cards */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <a
            href="tel:112"
            className="flex min-h-20 flex-col justify-between rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 transition-transform hover:scale-[1.01]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                National Emergency
              </span>
              <PhoneCall className="h-4 w-4 text-rose-300" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[var(--text-primary)]">
              112
            </p>
            <span className="text-xs text-[var(--text-secondary)]">India • 24/7 SOS</span>
          </a>

          <a
            href="tel:108"
            className="flex min-h-20 flex-col justify-between rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 transition-transform hover:scale-[1.01]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Ambulance
              </span>
              <PhoneCall className="h-4 w-4 text-rose-300" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[var(--text-primary)]">
              108
            </p>
            <span className="text-xs text-[var(--text-secondary)]">
              Medical Emergency
            </span>
          </a>

          <a
            href="tel:14416"
            className={`flex min-h-20 flex-col justify-between rounded-2xl border p-4 transition-transform hover:scale-[1.01] ${
              match.isMentalHealth
                ? 'border-emerald-400/60 bg-emerald-500/20 ring-2 ring-emerald-400/40'
                : 'border-[var(--border-strong)] bg-[var(--bg-chip)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Tele-MANAS
              </span>
              <HeartHandshake className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-2xl font-extrabold text-[var(--text-primary)]">
              14416
            </p>
            <span className="text-xs text-[var(--text-secondary)]">
              Mental Health • 24/7
            </span>
          </a>
        </div>

        <p className="mt-4 text-xs text-[var(--text-muted)]">
          Outside India? Please call your local emergency number (e.g., 911, 999, 000) or
          national crisis helpline right away.
        </p>

        <div className="mt-6 flex justify-end border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={onNewConsult}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-chip)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-chip-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Back to safe start</span>
          </button>
        </div>
      </div>
    </motion.section>
  );
}
