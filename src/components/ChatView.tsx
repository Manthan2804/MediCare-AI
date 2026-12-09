import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Mic, MicOff, RotateCcw, Stethoscope } from 'lucide-react';
import { useSpeechInput } from '../hooks/useSpeechInput';
import type { ChatMessage, PatientProfile, Stage } from '../lib/schema';
import { PulseLoader } from './PulseLoader';

interface ChatViewProps {
  messages: ChatMessage[];
  questionCount: number;
  stage: Stage | 'welcome';
  patient: PatientProfile;
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  onRetryLast: () => void;
  children?: React.ReactNode;
}

export function ChatView({
  messages,
  questionCount,
  stage,
  patient,
  isLoading,
  onSendMessage,
  onRetryLast,
  children,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const inputId = useId();
  const bottomRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleTranscript = useCallback((spoken: string) => {
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
  }, []);

  const speech = useSpeechInput(handleTranscript);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages.length, isLoading, children, prefersReducedMotion]);

  const lastAssistantMsg = [...messages]
    .reverse()
    .find((msg) => msg.role === 'assistant' && !msg.isError);
  const activeChips =
    !isLoading && stage === 'followup' && lastAssistantMsg?.chips
      ? lastAssistantMsg.chips
      : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const contextTags: string[] = [];
  if (patient.age !== null) contextTags.push(`Age ${patient.age}`);
  if (patient.pregnant_or_breastfeeding === true) contextTags.push('Pregnant/Nursing');
  if (patient.allergies.length > 0 && patient.allergies[0] !== 'None reported') {
    contextTags.push(`Allergies: ${patient.allergies.join(', ')}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-4 pt-3 sm:px-6">
      {/* Consultation status bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="font-semibold text-[var(--text-primary)]">
            {stage === 'result'
              ? 'Care Card ready'
              : stage === 'out_of_scope'
                ? 'Outside medical scope'
                : `Quick check-in • Step ${Math.min(Math.max(questionCount, 1), 6)} of 6`}
          </span>
        </div>
        {contextTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {contextTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--bg-chip)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Messages feed */}
      <div
        className="flex-1 space-y-4 pb-4"
        role="log"
        aria-live="polite"
        aria-label="Conversation with MediCare"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <motion.div
              key={msg.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {isUser ? (
                <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-gradient-to-br from-emerald-500 to-teal-600 px-4 py-3 text-sm leading-relaxed text-white shadow-md shadow-emerald-500/15 sm:max-w-[75%]">
                  {msg.text}
                </div>
              ) : msg.isError ? (
                <div
                  role="alert"
                  className="max-w-[88%] rounded-3xl rounded-bl-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-text)] sm:max-w-[78%]"
                >
                  <p>{msg.text}</p>
                  <button
                    type="button"
                    onClick={onRetryLast}
                    className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-rose-500/30"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : (
                <div className="flex max-w-[90%] items-start gap-2.5 sm:max-w-[82%]">
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Stethoscope className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="glass-panel rounded-3xl rounded-tl-lg px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] shadow-sm">
                    <p className="text-[var(--text-secondary)]">{msg.text}</p>
                    {msg.question && (
                      <p className="mt-1.5 font-semibold text-[var(--text-primary)]">
                        {msg.question}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Quick-reply chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap gap-2 pl-10" aria-label="Quick reply options">
            {activeChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSendMessage(chip)}
                className="min-h-10 rounded-full border border-emerald-500/35 bg-[var(--bg-glass)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-emerald-400 hover:bg-[var(--bg-chip-hover)] sm:text-sm"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Loading indicators */}
        {isLoading && (
          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-2.5">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Stethoscope className="h-4 w-4" aria-hidden="true" />
              </span>
              <PulseLoader variant="dots" />
            </div>
            <PulseLoader variant="ecg" />
          </div>
        )}

        {/* Slot for CareCard once result arrives */}
        {children}

        <div ref={bottomRef} />
      </div>

      {/* Sticky composer with optional voice mic */}
      {stage !== 'result' && (
        <form
          onSubmit={handleSubmit}
          className="glass-panel-strong sticky bottom-3 mt-2 flex items-center gap-1.5 rounded-3xl p-2 shadow-xl"
        >
          <label htmlFor={inputId} className="visually-hidden">
            Your reply to Dr. Pulse
          </label>
          {speech.supported && (
            <button
              type="button"
              onClick={speech.toggleListening}
              disabled={isLoading}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                speech.isListening
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-chip)] hover:text-[var(--text-primary)]'
              }`}
              aria-label={speech.isListening ? 'Stop voice input' : 'Dictate reply'}
            >
              {speech.isListening ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
          <input
            id={inputId}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={
              activeChips.length > 0
                ? 'Tap a quick reply or type…'
                : 'Type or speak your answer…'
            }
            className="min-h-11 min-w-0 flex-1 bg-transparent px-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20 transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
            aria-label="Send reply"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
}
