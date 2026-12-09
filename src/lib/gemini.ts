import { buildSystemPrompt } from './prompt';
import {
  GEMINI_RESPONSE_SCHEMA,
  InvalidResponseJsonError,
  parseTriageResponse,
  type ChatMessage,
  type PatientProfile,
  type TriageResponse,
} from './schema';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

const REQUEST_TIMEOUT_MS = 20000;

export function getGeminiModel(): string {
  const override = import.meta.env.VITE_GEMINI_MODEL;
  return override && override.trim() ? override.trim() : DEFAULT_GEMINI_MODEL;
}

export class GeminiApiError extends Error {
  status?: number;
  retryable: boolean;

  constructor(message: string, options?: { status?: number; retryable?: boolean }) {
    super(message);
    this.name = 'GeminiApiError';
    this.status = options?.status;
    this.retryable = options?.retryable ?? false;
  }
}

interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

function buildContents(messages: ChatMessage[]): GeminiContentTurn[] {
  return messages
    .filter((m) => !m.isError)
    .map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [
        {
          text:
            m.role === 'assistant' && m.question ? `${m.text}\n${m.question}` : m.text,
        },
      ],
    }));
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

async function fetchGeminiRaw(
  apiKey: string,
  model: string,
  contents: GeminiContentTurn[],
  systemPrompt: string,
  signal?: AbortSignal,
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents,
    generationConfig: {
      temperature: 0.35,
      responseMimeType: 'application/json',
      responseSchema: GEMINI_RESPONSE_SCHEMA,
    },
  };

  const maxAttempts = 3;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const attemptController = new AbortController();
    const timeoutId = window.setTimeout(
      () => attemptController.abort(),
      REQUEST_TIMEOUT_MS,
    );
    const onParentAbort = () => attemptController.abort();
    signal?.addEventListener('abort', onParentAbort, { once: true });

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: attemptController.signal,
      });
    } catch (err) {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onParentAbort);
      if (signal?.aborted) {
        throw err;
      }
      if (attempt < maxAttempts - 1) {
        await sleep(700 * 2 ** attempt, signal);
        continue;
      }
      throw new GeminiApiError(
        'Request to Gemini timed out or failed to connect. Please check your connection and tap Retry.',
        { retryable: true },
      );
    }

    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onParentAbort);

    if (response.status === 429 || response.status === 503) {
      if (attempt < maxAttempts - 1) {
        const jitter = Math.floor(Math.random() * 300);
        await sleep(800 * 2 ** attempt + jitter, signal);
        continue;
      }
      throw new GeminiApiError(
        response.status === 429
          ? 'Dr. Pulse is getting too many requests right now (rate limit 429). Please wait a moment and tap Retry.'
          : 'Gemini is temporarily busy (503). Please tap Retry in a few seconds.',
        { status: response.status, retryable: true },
      );
    }

    if (!response.ok) {
      let detail = '';
      try {
        const errBody = (await response.json()) as { error?: { message?: string } };
        detail = errBody.error?.message ?? '';
      } catch {
        // Ignore error body parse failures
      }

      if (response.status === 400 || response.status === 401 || response.status === 403) {
        throw new GeminiApiError(
          detail ||
            'Your Gemini API key looks invalid or restricted for this origin. Check Settings.',
          { status: response.status, retryable: false },
        );
      }

      throw new GeminiApiError(
        detail || `Gemini returned an unexpected error (${response.status}).`,
        { status: response.status, retryable: true },
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new InvalidResponseJsonError('Gemini returned an empty candidate response.');
    }
    return rawText;
  }

  throw new GeminiApiError('Unable to get a response from Gemini.', { retryable: true });
}

export interface CallGeminiTriageParams {
  apiKey: string;
  messages: ChatMessage[];
  questionCount: number;
  savedProfile?: PatientProfile | null;
  signal?: AbortSignal;
}

/**
 * Sends the consult transcript to Gemini and returns a validated TriageResponse.
 * Automatically retries once if the returned JSON fails schema validation.
 */
export async function callGeminiTriage({
  apiKey,
  messages,
  questionCount,
  savedProfile,
  signal,
}: CallGeminiTriageParams): Promise<TriageResponse> {
  const model = getGeminiModel();
  const systemPrompt = buildSystemPrompt(questionCount, savedProfile);
  const contents = buildContents(messages);

  const rawText = await fetchGeminiRaw(apiKey, model, contents, systemPrompt, signal);
  try {
    return parseTriageResponse(rawText);
  } catch (err) {
    if (err instanceof InvalidResponseJsonError) {
      // One automatic retry on malformed JSON
      const retryContents: GeminiContentTurn[] = [
        ...contents,
        { role: 'model', parts: [{ text: rawText }] },
        {
          role: 'user',
          parts: [
            {
              text: 'Your previous output did not match the required JSON schema. Return ONLY valid JSON matching the schema.',
            },
          ],
        },
      ];
      const retryText = await fetchGeminiRaw(
        apiKey,
        model,
        retryContents,
        systemPrompt,
        signal,
      );
      return parseTriageResponse(retryText);
    }
    throw err;
  }
}
