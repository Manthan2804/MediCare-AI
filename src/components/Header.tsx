import { Activity, History, Moon, Plus, Settings, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onNewConsult: () => void;
  hasApiKey: boolean;
  showNewConsult: boolean;
  historyCount: number;
}

export function Header({
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenHistory,
  onNewConsult,
  hasApiKey,
  showNewConsult,
  historyCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-3 sm:px-6">
        <button
          type="button"
          onClick={onNewConsult}
          className="group flex min-h-10 min-w-0 items-center gap-2 rounded-xl px-1 text-left transition-colors hover:bg-[var(--bg-chip)] sm:gap-2.5 sm:px-1.5"
          aria-label="MediCare AI home — start a new consultation"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 text-white shadow-md shadow-emerald-500/20 sm:h-9 sm:w-9">
            <Activity
              className="h-4 w-4 sm:h-5 sm:w-5"
              aria-hidden="true"
            />
          </span>

          <span className="flex min-w-0 flex-col leading-tight">
            <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] sm:text-base">
              MediCare AI
            </span>

            <span className="hidden whitespace-nowrap text-[11px] font-medium text-[var(--text-muted)] sm:block">
              Healthcare Assistant
            </span>
          </span>
        </button>

        <nav
          aria-label="Workspace controls"
          className="flex shrink-0 items-center gap-1 sm:gap-2"
        >
          {showNewConsult && (
            <button
              type="button"
              onClick={onNewConsult}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-chip-hover)] sm:min-h-10 sm:gap-1.5 sm:px-3 sm:text-sm"
            >
              <Plus
                className="h-3.5 w-3.5 text-emerald-400 sm:h-4 sm:w-4"
                aria-hidden="true"
              />

              <span className="sm:hidden">New</span>
              <span className="hidden sm:inline">New consult</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHistory}
            className="relative inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:min-h-10 sm:min-w-10 sm:px-2.5"
            aria-label={`Consultation history (${historyCount} saved)`}
          >
            <History className="h-4 w-4" aria-hidden="true" />

            <span className="hidden sm:inline">History</span>

            {historyCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500/20 px-1 text-[10px] font-bold text-emerald-400">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:min-h-10 sm:min-w-10"
            aria-label={
              theme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
          >
            {theme === 'dark' ? (
              <Sun
                className="h-4 w-4 text-amber-300"
                aria-hidden="true"
              />
            ) : (
              <Moon
                className="h-4 w-4 text-slate-700"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="relative inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:min-h-10 sm:min-w-10 sm:px-2.5"
            aria-label={
              hasApiKey
                ? 'Open settings and API key'
                : 'Add Gemini API key in settings'
            }
          >
            <Settings className="h-4 w-4" aria-hidden="true" />

            {!hasApiKey && (
              <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400"
                aria-hidden="true"
              />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}