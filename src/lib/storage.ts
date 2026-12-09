import {
  EMPTY_PATIENT_PROFILE,
  type ConsultSession,
  type PatientProfile,
} from './schema';

const THEME_KEY = 'pulse_theme';
const CONSENT_KEY = 'pulse_consent_accepted';
const API_KEY = 'pulse_gemini_api_key';
const SESSIONS_KEY = 'pulse_sessions_v1';
const PROFILE_KEY = 'pulse_saved_profile_v1';
const MAX_SAVED_SESSIONS = 20;

export function loadTheme(): 'dark' | 'light' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadConsentAccepted(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveConsentAccepted(): void {
  try {
    localStorage.setItem(CONSENT_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

export function loadApiKey(): string {
  try {
    return localStorage.getItem(API_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(API_KEY, key.trim());
    } else {
      localStorage.removeItem(API_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadSessions(): ConsultSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ConsultSession[];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ConsultSession[]): void {
  try {
    const trimmed = sessions
      .filter((s) => s.messages.length > 0 || s.stage === 'emergency')
      .slice(0, MAX_SAVED_SESSIONS);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedProfile(): PatientProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PatientProfile>;
    return {
      ...EMPTY_PATIENT_PROFILE,
      ...parsed,
      allergies: Array.isArray(parsed.allergies) ? parsed.allergies : [],
      conditions: Array.isArray(parsed.conditions) ? parsed.conditions : [],
      current_medicines: Array.isArray(parsed.current_medicines)
        ? parsed.current_medicines
        : [],
    };
  } catch {
    return null;
  }
}

export function saveSavedProfile(profile: PatientProfile | null): void {
  try {
    if (!profile) {
      localStorage.removeItem(PROFILE_KEY);
    } else {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAllPulseData(): void {
  try {
    localStorage.removeItem(API_KEY);
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Ignore storage errors
  }
}
