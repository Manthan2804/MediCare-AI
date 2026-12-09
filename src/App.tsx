import { useCallback, useEffect, useState } from 'react';
import { CareCard } from './components/CareCard';
import { ChatView } from './components/ChatView';
import { ConsentModal } from './components/ConsentModal';
import { DisclaimerBar } from './components/DisclaimerBar';
import { EmergencyScreen } from './components/EmergencyScreen';
import { Header } from './components/Header';
import { HistoryDrawer } from './components/HistoryDrawer';
import { SettingsDialog } from './components/SettingsDialog';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useConsult } from './hooks/useConsult';
import { getGeminiModel } from './lib/gemini';
import { applyMedicineGuardrails } from './lib/guardrails';
import {
  clearAllPulseData,
  loadApiKey,
  loadConsentAccepted,
  loadSavedProfile,
  loadTheme,
  saveApiKey,
  saveConsentAccepted,
  saveSavedProfile,
  saveTheme,
} from './lib/storage';
import type { PatientProfile } from './lib/schema';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(loadTheme);
  const [consentAccepted, setConsentAccepted] = useState<boolean>(loadConsentAccepted);
  const [storedApiKey, setStoredApiKey] = useState<string>(loadApiKey);
  const [savedProfile, setSavedProfile] = useState<PatientProfile | null>(
    loadSavedProfile,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const envApiKey = (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
  const effectiveApiKey = storedApiKey.trim() || envApiKey;
  const modelName = getGeminiModel();

  const handleMissingApiKey = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  const {
    sessions,
    activeSession,
    isLoading,
    sendMessage,
    retryLast,
    newConsult,
    selectSession,
    deleteSession,
    clearHistory,
    previewSampleCareCard,
    previewSampleEmergency,
  } = useConsult(effectiveApiKey, handleMissingApiKey, savedProfile);

  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme);
    }
    saveTheme(theme);
  }, [theme]);

  const handleAcceptConsent = () => {
    setConsentAccepted(true);
    saveConsentAccepted();
  };

  const handleSaveApiKey = (key: string) => {
    setStoredApiKey(key);
    saveApiKey(key);
  };

  const handleSaveProfile = (profile: PatientProfile | null) => {
    setSavedProfile(profile);
    saveSavedProfile(profile);
  };

  const handleClearAllData = () => {
    clearAllPulseData();
    setStoredApiKey('');
    setSavedProfile(null);
    clearHistory();
  };

  const guardrailResult = activeSession.careCard
    ? applyMedicineGuardrails(activeSession.careCard.medicine_ids, activeSession.patient)
    : { medicines: [], withheldReason: null };

  return (
    <div className="pulse-backdrop flex min-h-dvh flex-col">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
        onNewConsult={newConsult}
        hasApiKey={Boolean(effectiveApiKey)}
        showNewConsult={activeSession.stage !== 'welcome'}
        historyCount={sessions.length}
      />

      <DisclaimerBar />

      <main className="flex flex-1 flex-col">
        {activeSession.stage === 'welcome' && (
          <WelcomeScreen
            onSubmitSymptom={sendMessage}
            hasApiKey={Boolean(effectiveApiKey)}
            onOpenSettings={() => setSettingsOpen(true)}
            savedProfile={savedProfile}
            onSaveProfile={handleSaveProfile}
            onPreviewSampleCard={previewSampleCareCard}
            onPreviewEmergency={previewSampleEmergency}
          />
        )}

        {activeSession.stage === 'emergency' && activeSession.emergencyReason && (
          <EmergencyScreen
            match={activeSession.emergencyReason}
            onNewConsult={newConsult}
          />
        )}

        {activeSession.stage !== 'welcome' && activeSession.stage !== 'emergency' && (
          <ChatView
            messages={activeSession.messages}
            questionCount={activeSession.questionCount}
            stage={activeSession.stage}
            patient={activeSession.patient}
            isLoading={isLoading}
            onSendMessage={sendMessage}
            onRetryLast={retryLast}
          >
            {activeSession.stage === 'result' && activeSession.careCard && (
              <CareCard
                careCard={activeSession.careCard}
                urgency={activeSession.urgency}
                medicines={guardrailResult.medicines}
                guardrailNote={guardrailResult.withheldReason}
                onNewConsult={newConsult}
              />
            )}
          </ChatView>
        )}
      </main>

      <ConsentModal open={!consentAccepted} onAccept={handleAcceptConsent} />

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={storedApiKey}
        envHasKey={Boolean(envApiKey)}
        modelName={modelName}
        onSaveApiKey={handleSaveApiKey}
        onClearAllData={handleClearAllData}
      />

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        sessions={sessions}
        activeSessionId={activeSession.id}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
        onClearAllData={handleClearAllData}
      />
    </div>
  );
}

export default App;
