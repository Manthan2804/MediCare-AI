import type { ChatMessage, CareCardData, PatientProfile } from './schema';

export const STARTER_SYMPTOMS = [
  { label: 'Headache 🤕', prompt: 'I have a headache that started recently.' },
  { label: 'Fever + chills 🥶', prompt: 'I have a fever with chills.' },
  { label: 'Stomach ache 🤢', prompt: 'My stomach is aching and feels upset.' },
  { label: 'Cold & cough 🤧', prompt: 'I have a cold, blocked nose, and cough.' },
  { label: 'Skin itch 🔥', prompt: 'I have an itchy rash on my skin.' },
] as const;

export const MOCK_CARE_CARD: CareCardData = {
  summary:
    'A mild-to-moderate tension-style headache since yesterday evening, with no neurological red flags reported.',
  possible_causes: [
    'Could be a tension headache from screen strain, stress, or tight neck muscles',
    'Could be mild dehydration or skipped meals',
    'Could be early viral fatigue or lack of sleep',
  ],
  home_remedy: {
    title: 'Dark-room hydration & warm neck compress',
    steps: [
      'Drink a full glass of water (or electrolytes if you have been sweating) slowly over 10 minutes.',
      'Step away from screens and rest in a dim, quiet room for 20–30 minutes.',
      'Place a warm cloth or heating pad gently at the base of your neck and shoulders to ease muscle tension.',
    ],
  },
  medicine_ids: ['paracetamol'],
  see_doctor_if: [
    'The headache turns sudden and explosive ("worst headache ever")',
    'You develop fever with a stiff neck, confusion, or blurred vision',
    'Pain keeps worsening beyond 48–72 hours or wakes you from sleep',
  ],
};

export const MOCK_PATIENT_PROFILE: PatientProfile = {
  age: 24,
  pregnant_or_breastfeeding: false,
  allergies: ['None reported'],
  conditions: ['None reported'],
  current_medicines: ['None'],
};

export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: 'mock-1',
    role: 'user',
    text: 'I have had a dull headache since last night.',
    timestamp: Date.now() - 180000,
  },
  {
    id: 'mock-2',
    role: 'assistant',
    text: 'Ugh, headaches are exhausting—let’s check this out calmly.',
    question: 'How intense does the pain feel right now?',
    chips: ['😌 Mild', '😣 Moderate', '😫 Severe'],
    timestamp: Date.now() - 160000,
  },
  {
    id: 'mock-3',
    role: 'user',
    text: '😣 Moderate',
    timestamp: Date.now() - 120000,
  },
  {
    id: 'mock-4',
    role: 'assistant',
    text: 'Got it. I have enough context to put together a clear next-step plan for you.',
    question: null,
    chips: [],
    timestamp: Date.now() - 60000,
  },
];
