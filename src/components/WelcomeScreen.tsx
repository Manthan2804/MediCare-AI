import { useCallback, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, KeyRound, Mic, MicOff, Stethoscope } from 'lucide-react';
import { useSpeechInput } from '../hooks/useSpeechInput';
import { STARTER_SYMPTOMS } from '../lib/mockData';
import type { PatientProfile } from '../lib/schema';
import { ProfileBar } from './ProfileBar';

interface WelcomeScreenProps {
  onSubmitSymptom: (text: string) => void;
  hasApiKey: boolean;
  onOpenSettings: () => void;
  savedProfile: PatientProfile | null;
  onSaveProfile: (profile: PatientProfile | null) => void;
  onPreviewEmergency?: () => void;
  onPreviewSampleCard?: () => void;
}

export function WelcomeScreen({
  onSubmitSymptom,
  hasApiKey,
  onOpenSettings,
  savedProfile,
  onSaveProfile,
  onPreviewEmergency,
  onPreviewSampleCard,
}: WelcomeScreenProps) {
  const [input, setInput] = useState('');
  const inputId = useId();
  const prefersReducedMotion = useReducedMotion();

  const handleTranscript = useCallback((spoken: string) => {
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
  }, []);

  const speech = useSpeechInput(handleTranscript);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();

    if (!trimmed) return;

    onSubmitSymptom(trimmed);
    setInput('');
  };

  return (
    <motion.section
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10"
    >
      {/* Compact Hero */}
      <div className="text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
          <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
          <span>MediCare AI • Quick Care Plan in &lt; 60s</span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          What's bugging you{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 bg-clip-text text-transparent">
            today?
          </span>
        </h1>

        <p className="mx-auto mt-2.5 max-w-md text-sm text-[var(--text-secondary)]">
          Tap a symptom or speak/type in English, हिंदी for instant next step.
        </p>
      </div>

      {/* Starter Symptoms */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {STARTER_SYMPTOMS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSubmitSymptom(item.prompt)}
            className="min-h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-emerald-500/45 hover:bg-[var(--bg-chip-hover)] sm:text-sm"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Saved Profile */}
      <ProfileBar profile={savedProfile} onSaveProfile={onSaveProfile} />

      {/* API Key Prompt */}
      {!hasApiKey && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-2.5 text-xs text-[var(--warn-text)]">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add your free Gemini API key to chat live.</span>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-8 rounded-xl bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
          >
            Add key
          </button>
        </div>
      )}

      {/* Symptom Composer */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel-strong mt-4 rounded-3xl p-3 shadow-xl sm:p-4"
      >
        <label htmlFor={inputId} className="visually-hidden">
          Describe how you are feeling or what symptoms you have
        </label>

        <textarea
          id={inputId}
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Or type it out… “Mild fever since last night” / “Pet me jalan hai”"
          className="w-full resize-none bg-transparent px-2 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-base"
        />

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
          <div className="flex items-center gap-2">
            {speech.supported && (
              <button
                type="button"
                onClick={speech.toggleListening}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  speech.isListening
                    ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                aria-label={speech.isListening ? 'Stop voice input' : 'Speak symptoms'}
              >
                {speech.isListening ? (
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Mic className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                )}

                <span>{speech.isListening ? 'Listening…' : 'Speak'}</span>
              </button>
            )}

            <span className="text-[11px] text-[var(--text-muted)]">
              Private • Local emergency scan
            </span>
          </div>

          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 transition-opacity disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <span>Check now</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* Preview Actions */}
      {(onPreviewEmergency || onPreviewSampleCard) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--text-muted)]">
          {onPreviewSampleCard && (
            <button
              type="button"
              onClick={onPreviewSampleCard}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-[var(--text-secondary)] transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
            >
              <span>Preview Sample Card</span>
            </button>
          )}

          {onPreviewEmergency && (
            <button
              type="button"
              onClick={onPreviewEmergency}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-text)]"
            >
              <span>Emergency Alert Demo</span>
            </button>
          )}
        </div>
      )}
    </motion.section>
  );
}
