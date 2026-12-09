export type Stage = 'followup' | 'result' | 'emergency' | 'out_of_scope';

export type Urgency = 'self_care' | 'see_doctor_soon' | 'emergency';

export const MEDICINE_IDS = [
  'paracetamol',
  'ors',
  'cetirizine',
  'antacid',
  'saline_nasal_drops',
  'throat_lozenges',
  'calamine_lotion',
] as const;

export type MedicineId = (typeof MEDICINE_IDS)[number];

export interface PatientProfile {
  age: number | null;
  pregnant_or_breastfeeding: boolean | null;
  allergies: string[];
  conditions: string[];
  current_medicines: string[];
}

export interface HomeRemedy {
  title: string;
  steps: string[];
}

export interface CareCardData {
  summary: string;
  possible_causes: string[];
  home_remedy: HomeRemedy;
  medicine_ids: MedicineId[];
  see_doctor_if: string[];
}

export interface TriageResponse {
  stage: Stage;
  message: string;
  question: string | null;
  chips: string[];
  urgency: Urgency;
  patient: PatientProfile;
  care_card: CareCardData | null;
}

export interface EmergencyMatch {
  matched: boolean;
  category:
    | 'chest_pain'
    | 'breathing'
    | 'stroke'
    | 'bleeding'
    | 'seizure'
    | 'unconscious'
    | 'poisoning'
    | 'mental_health'
    | 'model_flagged'
    | null;
  reason: string;
  isMentalHealth: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  question?: string | null;
  chips?: string[];
  timestamp: number;
  isError?: boolean;
}

export interface ConsultSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  patient: PatientProfile;
  questionCount: number;
  stage: Stage | 'welcome';
  urgency: Urgency;
  careCard: CareCardData | null;
  emergencyReason: EmergencyMatch | null;
}

export const EMPTY_PATIENT_PROFILE: PatientProfile = {
  age: null,
  pregnant_or_breastfeeding: null,
  allergies: [],
  conditions: [],
  current_medicines: [],
};

export function createEmptySession(id: string): ConsultSession {
  const now = Date.now();
  return {
    id,
    title: 'New check-in',
    createdAt: now,
    updatedAt: now,
    messages: [],
    patient: { ...EMPTY_PATIENT_PROFILE },
    questionCount: 0,
    stage: 'welcome',
    urgency: 'self_care',
    careCard: null,
    emergencyReason: null,
  };
}

/**
 * Gemini v1beta REST responseSchema (OpenAPI 3.0 subset).
 */
export const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    stage: {
      type: 'STRING',
      enum: ['followup', 'result', 'emergency', 'out_of_scope'],
    },
    message: {
      type: 'STRING',
      description: 'Short warm reply from Dr. Pulse (max 2 sentences).',
    },
    question: {
      type: 'STRING',
      nullable: true,
      description: 'Exactly one follow-up question when stage is followup, else null.',
    },
    chips: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description:
        '2-4 short quick-reply options, or empty array when free text is needed.',
    },
    urgency: {
      type: 'STRING',
      enum: ['self_care', 'see_doctor_soon', 'emergency'],
    },
    patient: {
      type: 'OBJECT',
      properties: {
        age: { type: 'INTEGER', nullable: true },
        pregnant_or_breastfeeding: { type: 'BOOLEAN', nullable: true },
        allergies: { type: 'ARRAY', items: { type: 'STRING' } },
        conditions: { type: 'ARRAY', items: { type: 'STRING' } },
        current_medicines: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: [
        'age',
        'pregnant_or_breastfeeding',
        'allergies',
        'conditions',
        'current_medicines',
      ],
    },
    care_card: {
      type: 'OBJECT',
      nullable: true,
      properties: {
        summary: { type: 'STRING' },
        possible_causes: { type: 'ARRAY', items: { type: 'STRING' } },
        home_remedy: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            steps: { type: 'ARRAY', items: { type: 'STRING' } },
          },
          required: ['title', 'steps'],
        },
        medicine_ids: {
          type: 'ARRAY',
          items: {
            type: 'STRING',
            enum: [...MEDICINE_IDS],
          },
        },
        see_doctor_if: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: [
        'summary',
        'possible_causes',
        'home_remedy',
        'medicine_ids',
        'see_doctor_if',
      ],
    },
  },
  required: ['stage', 'message', 'question', 'chips', 'urgency', 'patient', 'care_card'],
} as const;

export class InvalidResponseJsonError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidResponseJsonError';
  }
}

const VALID_STAGES: ReadonlySet<string> = new Set([
  'followup',
  'result',
  'emergency',
  'out_of_scope',
]);

const VALID_URGENCIES: ReadonlySet<string> = new Set([
  'self_care',
  'see_doctor_soon',
  'emergency',
]);

const VALID_MEDICINE_IDS: ReadonlySet<string> = new Set(MEDICINE_IDS);

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Parses and validates raw JSON text returned by Gemini against TriageResponse.
 */
export function parseTriageResponse(rawText: string): TriageResponse {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new InvalidResponseJsonError('Model response was not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new InvalidResponseJsonError('Model JSON root must be an object.');
  }

  const obj = parsed as Record<string, unknown>;

  if (typeof obj.stage !== 'string' || !VALID_STAGES.has(obj.stage)) {
    throw new InvalidResponseJsonError('Missing or invalid stage field.');
  }

  if (typeof obj.message !== 'string' || !obj.message.trim()) {
    throw new InvalidResponseJsonError('Missing or empty message field.');
  }

  if (typeof obj.urgency !== 'string' || !VALID_URGENCIES.has(obj.urgency)) {
    throw new InvalidResponseJsonError('Missing or invalid urgency field.');
  }

  const question =
    typeof obj.question === 'string' && obj.question.trim() ? obj.question.trim() : null;
  const chips = toStringArray(obj.chips).slice(0, 4);

  const rawPatient =
    obj.patient && typeof obj.patient === 'object' && !Array.isArray(obj.patient)
      ? (obj.patient as Record<string, unknown>)
      : {};

  const age =
    typeof rawPatient.age === 'number' &&
    Number.isFinite(rawPatient.age) &&
    rawPatient.age > 0
      ? Math.round(rawPatient.age)
      : null;

  const pregnant =
    typeof rawPatient.pregnant_or_breastfeeding === 'boolean'
      ? rawPatient.pregnant_or_breastfeeding
      : null;

  const patient: PatientProfile = {
    age,
    pregnant_or_breastfeeding: pregnant,
    allergies: toStringArray(rawPatient.allergies),
    conditions: toStringArray(rawPatient.conditions),
    current_medicines: toStringArray(rawPatient.current_medicines),
  };

  let careCard: CareCardData | null = null;
  if (
    obj.care_card &&
    typeof obj.care_card === 'object' &&
    !Array.isArray(obj.care_card)
  ) {
    const rawCard = obj.care_card as Record<string, unknown>;
    const rawRemedy =
      rawCard.home_remedy &&
      typeof rawCard.home_remedy === 'object' &&
      !Array.isArray(rawCard.home_remedy)
        ? (rawCard.home_remedy as Record<string, unknown>)
        : null;

    const summary = typeof rawCard.summary === 'string' ? rawCard.summary.trim() : '';
    const remedyTitle =
      rawRemedy && typeof rawRemedy.title === 'string' ? rawRemedy.title.trim() : '';
    const remedySteps = rawRemedy ? toStringArray(rawRemedy.steps) : [];
    const possibleCauses = toStringArray(rawCard.possible_causes).slice(0, 3);
    const seeDoctorIf = toStringArray(rawCard.see_doctor_if);
    const medicineIds = toStringArray(rawCard.medicine_ids)
      .filter((id): id is MedicineId => VALID_MEDICINE_IDS.has(id))
      .slice(0, 3);

    if (summary && remedyTitle && remedySteps.length > 0 && possibleCauses.length > 0) {
      careCard = {
        summary,
        possible_causes: possibleCauses,
        home_remedy: {
          title: remedyTitle,
          steps: remedySteps,
        },
        medicine_ids: medicineIds,
        see_doctor_if:
          seeDoctorIf.length > 0
            ? seeDoctorIf
            : ['Symptoms worsen, last longer than expected, or new red flags appear.'],
      };
    }
  }

  if (obj.stage === 'result' && !careCard) {
    throw new InvalidResponseJsonError(
      'Stage is result but care_card is missing or incomplete.',
    );
  }

  return {
    stage: obj.stage as Stage,
    message: obj.message.trim(),
    question,
    chips,
    urgency: obj.urgency as Urgency,
    patient,
    care_card: careCard,
  };
}
