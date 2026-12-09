import { useCallback, useEffect, useRef, useState } from 'react';
import { scanEmergency } from '../lib/emergency';
import { callGeminiTriage, GeminiApiError } from '../lib/gemini';
import { MOCK_CARE_CARD, MOCK_MESSAGES, MOCK_PATIENT_PROFILE } from '../lib/mockData';
import {
  createEmptySession,
  type ChatMessage,
  type ConsultSession,
  type EmergencyMatch,
  type PatientProfile,
} from '../lib/schema';
import { loadSessions, saveSessions } from '../lib/storage';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useConsult(
  apiKey: string,
  onMissingApiKey: () => void,
  savedProfile: PatientProfile | null,
) {
  const [sessions, setSessions] = useState<ConsultSession[]>(() => loadSessions());
  const [activeSession, setActiveSession] = useState<ConsultSession>(() => ({
    ...createEmptySession(makeId('consult')),
    ...(savedProfile ? { patient: savedProfile } : {}),
  }));
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const persistSession = useCallback((updated: ConsultSession) => {
    setActiveSession(updated);
    if (updated.messages.length === 0 && updated.stage !== 'emergency') {
      return;
    }
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== updated.id);
      const next = [updated, ...filtered];
      saveSessions(next);
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runGeminiTurn = useCallback(
    async (draftSession: ConsultSession) => {
      if (!apiKey.trim()) {
        onMissingApiKey();
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsLoading(true);

      try {
        const result = await callGeminiTriage({
          apiKey: apiKey.trim(),
          messages: draftSession.messages,
          questionCount: draftSession.questionCount,
          savedProfile,
          signal: controller.signal,
        });

        const isEmergency =
          result.stage === 'emergency' || result.urgency === 'emergency';

        if (isEmergency) {
          const emergencyReason: EmergencyMatch = {
            matched: true,
            category: 'model_flagged',
            reason: result.message,
            isMentalHealth: false,
          };
          persistSession({
            ...draftSession,
            updatedAt: Date.now(),
            stage: 'emergency',
            urgency: 'emergency',
            patient: result.patient,
            careCard: null,
            emergencyReason,
          });
          return;
        }

        const assistantMsg: ChatMessage = {
          id: makeId('a'),
          role: 'assistant',
          text: result.message,
          question: result.question,
          chips: result.chips,
          timestamp: Date.now(),
        };

        const nextQuestionCount =
          result.stage === 'followup' && result.question
            ? draftSession.questionCount + 1
            : draftSession.questionCount;

        persistSession({
          ...draftSession,
          updatedAt: Date.now(),
          messages: [...draftSession.messages, assistantMsg],
          patient: result.patient,
          questionCount: nextQuestionCount,
          stage: result.stage,
          urgency: result.urgency,
          careCard: result.stage === 'result' ? result.care_card : null,
          emergencyReason: null,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const errorText =
          err instanceof GeminiApiError
            ? err.message
            : 'Something went wrong while reaching Dr. Pulse. Please tap Retry.';

        const errorMsg: ChatMessage = {
          id: makeId('err'),
          role: 'assistant',
          text: errorText,
          timestamp: Date.now(),
          isError: true,
        };

        persistSession({
          ...draftSession,
          updatedAt: Date.now(),
          messages: [...draftSession.messages, errorMsg],
        });
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, onMissingApiKey, persistSession, savedProfile],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isLoading) return;

      const cleanedMessages = activeSession.messages.filter((m) => !m.isError);
      const userMsg: ChatMessage = {
        id: makeId('u'),
        role: 'user',
        text,
        timestamp: Date.now(),
      };

      const nextTitle =
        cleanedMessages.length === 0
          ? text.length > 44
            ? `${text.slice(0, 44)}…`
            : text
          : activeSession.title;

      // Safety centerpiece: scan locally BEFORE any Gemini API call or API-key prompt
      const emergencyMatch = scanEmergency(text);
      if (emergencyMatch.matched) {
        abortRef.current?.abort();
        setIsLoading(false);
        persistSession({
          ...activeSession,
          title: nextTitle,
          updatedAt: Date.now(),
          stage: 'emergency',
          urgency: 'emergency',
          messages: [...cleanedMessages, userMsg],
          careCard: null,
          emergencyReason: emergencyMatch,
        });
        return;
      }

      if (!apiKey.trim()) {
        onMissingApiKey();
        return;
      }

      const draftSession: ConsultSession = {
        ...activeSession,
        title: nextTitle,
        updatedAt: Date.now(),
        stage: activeSession.stage === 'welcome' ? 'followup' : activeSession.stage,
        messages: [...cleanedMessages, userMsg],
      };

      persistSession(draftSession);
      await runGeminiTurn(draftSession);
    },
    [activeSession, apiKey, isLoading, onMissingApiKey, persistSession, runGeminiTurn],
  );

  const retryLast = useCallback(async () => {
    if (isLoading) return;
    const cleanedMessages = activeSession.messages.filter((m) => !m.isError);
    if (cleanedMessages.length === 0) return;

    const draftSession: ConsultSession = {
      ...activeSession,
      messages: cleanedMessages,
    };
    persistSession(draftSession);
    await runGeminiTurn(draftSession);
  }, [activeSession, isLoading, persistSession, runGeminiTurn]);

  const newConsult = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setActiveSession({
      ...createEmptySession(makeId('consult')),
      ...(savedProfile ? { patient: savedProfile } : {}),
    });
  }, [savedProfile]);

  const selectSession = useCallback(
    (id: string) => {
      abortRef.current?.abort();
      setIsLoading(false);
      const found = sessions.find((s) => s.id === id);
      if (found) {
        setActiveSession(found);
      }
    },
    [sessions],
  );

  const deleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => {
        const next = prev.filter((s) => s.id !== id);
        saveSessions(next);
        return next;
      });
      if (activeSession.id === id) {
        setActiveSession(createEmptySession(makeId('consult')));
      }
    },
    [activeSession.id],
  );

  const clearHistory = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setSessions([]);
    setActiveSession(createEmptySession(makeId('consult')));
  }, []);

  const previewSampleCareCard = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setActiveSession({
      id: makeId('sample'),
      title: 'Sample Headache Care Card',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: MOCK_MESSAGES,
      patient: MOCK_PATIENT_PROFILE,
      questionCount: 4,
      stage: 'result',
      urgency: 'self_care',
      careCard: MOCK_CARE_CARD,
      emergencyReason: null,
    });
  }, []);

  const previewSampleEmergency = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setActiveSession({
      ...createEmptySession(makeId('emergency')),
      title: 'Emergency Alert Preview',
      stage: 'emergency',
      urgency: 'emergency',
      emergencyReason: {
        matched: true,
        category: 'chest_pain',
        reason:
          'Detected urgent chest pain keywords ("chest pain / seene me dard"). Chest pain or pressure requires immediate in-person evaluation.',
        isMentalHealth: false,
      },
    });
  }, []);

  return {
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
  };
}
