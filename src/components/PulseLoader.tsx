import { useEffect, useState } from 'react';

const STATUS_LINES = [
  'Checking your vibes…',
  'Asking Dr. Pulse to wash hands…',
  'Cross-checking symptoms…',
  'Scanning red flags first…',
];

interface PulseLoaderProps {
  variant?: 'ecg' | 'dots';
}

export function PulseLoader({ variant = 'ecg' }: PulseLoaderProps) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (variant !== 'ecg') return;
    const interval = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % STATUS_LINES.length);
    }, 2100);
    return () => window.clearInterval(interval);
  }, [variant]);

  if (variant === 'dots') {
    return (
      <div
        className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-4 py-3"
        role="status"
        aria-label="Dr. Pulse is typing"
      >
        <span className="pulse-dot-1 h-2 w-2 rounded-full bg-emerald-400" />
        <span className="pulse-dot-2 h-2 w-2 rounded-full bg-teal-400" />
        <span className="pulse-dot-3 h-2 w-2 rounded-full bg-sky-400" />
        <span className="visually-hidden">MediCare is thinking…</span>
      </div>
    );
  }

  return (
    <div
      className="glass-panel flex flex-col items-center justify-center gap-3 rounded-2xl px-6 py-5 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative w-full max-w-[220px]">
        <svg
          viewBox="0 0 220 56"
          className="h-14 w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="ecg-stroke"
              x1="0"
              y1="0"
              x2="220"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          {/* Baseline trace */}
          <path
            d="M4 30 H48 L60 30 L68 18 L76 42 L86 8 L96 48 L106 24 L114 30 H164 L172 22 L180 36 L188 30 H216"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Animated pulse trace */}
          <path
            d="M4 30 H48 L60 30 L68 18 L76 42 L86 8 L96 48 L106 24 L114 30 H164 L172 22 L180 36 L188 30 H216"
            fill="none"
            stroke="url(#ecg-stroke)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ecg-path"
          />
        </svg>
      </div>
      <p className="text-sm font-medium text-[var(--text-secondary)]">
        {STATUS_LINES[lineIndex]}
      </p>
    </div>
  );
}
