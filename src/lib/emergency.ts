import type { EmergencyMatch } from './schema';

interface EmergencyRule {
  category: Exclude<EmergencyMatch['category'], 'model_flagged' | null>;
  isMentalHealth: boolean;
  reason: string;
  patterns: RegExp[];
}

const EMERGENCY_RULES: EmergencyRule[] = [
  {
    category: 'mental_health',
    isMentalHealth: true,
    reason:
      'You mentioned thoughts of self-harm or suicide. Immediate crisis support is available 24/7 through Tele-MANAS (14416) and emergency services (112).',
    patterns: [
      /\b(suicid(e|al)|kill myself|end my life|want to die|wanna die|self[- ]?harm|hurt myself|cut(ting)? myself|hang myself|no reason to live|better off dead)\b/i,
      /\b(khudkushi|aatmahatya|atmahatya|marna chaht[aei]|jeena nahi chaht[aei]|khud ko nuksan|jaan dena)\b/i,
      /आत्महत्या|खुदकुशी|मरना चाहता|मरना चाहती/,
    ],
  },
  {
    category: 'chest_pain',
    isMentalHealth: false,
    reason:
      'Chest pain, tightness, or pressure can indicate a cardiac emergency and requires urgent in-person evaluation.',
    patterns: [
      /\b(chest pain|chest pressure|chest tightness|chest heaviness|crushing chest|pain in (my )?chest|tightness in (my )?chest|heart attack|angina|pain radiating to (my )?(left )?(arm|jaw))\b/i,
      /\b(seen[ae] m(e|ein|ain) dard|seen[ae] m(e|ein|ain) bharipan|seen[ae] m(e|ein|ain) jakdan|cha?ati m(e|ein|ain) dard|dil ka daura)\b/i,
      /सीने में दर्द|छाती में दर्द|दिल का दौरा/,
    ],
  },
  {
    category: 'breathing',
    isMentalHealth: false,
    reason:
      'Difficulty breathing or severe shortness of breath requires immediate emergency medical attention.',
    patterns: [
      /\b(trouble breathing|difficulty breathing|shortness of breath|can'?t breathe|cannot breathe|unable to breathe|hard to breathe|gasping for air|suffocating|choking|lips turning blue)\b/i,
      /\b(saans nahi aa rahi|saans lene m(e|ein|ain) (dikkat|takleef|mushkil)|saans phool rahi|saans ruk rahi|dum ghut raha)\b/i,
      /सांस नहीं आ रही|सांस लेने में दिक्कत|दम घुट/,
    ],
  },
  {
    category: 'stroke',
    isMentalHealth: false,
    reason:
      'Sudden weakness, facial drooping, or slurred speech can be signs of a stroke where minutes matter.',
    patterns: [
      /\b(stroke|face droop(ing)?|facial droop|slurred speech|can'?t speak clearly|arm weakness|one side (is )?(weak|numb|paraly[sz]ed)|sudden numbness|sudden vision loss|paralysis)\b/i,
      /\b(lakwa|chehra tedha|zubaa?n ladkhada|ek (side|taraf) sunn)\b/i,
      /लकवा|चेहरा टेढ़ा/,
    ],
  },
  {
    category: 'bleeding',
    isMentalHealth: false,
    reason:
      'Severe or uncontrolled bleeding (or vomiting/coughing blood) needs urgent emergency care.',
    patterns: [
      /\b(severe bleeding|heavy bleeding|uncontrolled bleeding|won'?t stop bleeding|bleeding heavily|bleeding non[- ]?stop|vomiting blood|coughing (up )?blood|blood in vomit|black tarry stool)\b/i,
      /\b(bahut khoon|khoon nahi ruk raha|khoon ki ulti|khun ki ulti|khoon beh raha)\b/i,
      /खून की उल्टी|खून नहीं रुक/,
    ],
  },
  {
    category: 'seizure',
    isMentalHealth: false,
    reason:
      'Seizures or convulsions require prompt emergency assessment to keep the airway and brain safe.',
    patterns: [
      /\b(seizures?|convulsions?|epileptic fits?|having fits|getting fits|shaking uncontrollably)\b/i,
      /\b(mirgi|daur[ae] pad|jhatke aa rahe)\b/i,
      /मिर्गी|दौरा पड़/,
    ],
  },
  {
    category: 'unconscious',
    isMentalHealth: false,
    reason: 'Unconsciousness, fainting, or unresponsiveness is a medical emergency.',
    patterns: [
      /\b(unconscious|passed out|fainted|fainting|won'?t wake up|not waking up|unresponsive|blacked out|collapsed)\b/i,
      /\b(behosh|behoshi|hosh nahi aa raha|gir gay[ae] aur uth nahi)\b/i,
      /बेहोश|होश नहीं/,
    ],
  },
  {
    category: 'poisoning',
    isMentalHealth: false,
    reason:
      'Suspected poisoning or medicine overdose requires immediate emergency toxicological care.',
    patterns: [
      /\b(poison(ing|ed)?|overdos(e|ed|ing)|took too many (pills|tablets)|swallowed (bleach|detergent|acid|pesticide|rat poison|pills)|drank (phenyl|bleach|pesticide|acid))\b/i,
      /\b(zeher|zahar|dawai zyada kha li|zyada goli kha li|jyada goli kha li|phenyl pi liya)\b/i,
      /जहर|ओवरडोज/,
    ],
  },
];

/**
 * Scans user input locally BEFORE any Gemini API call for critical red flags
 * across English, Hinglish, and Hindi. Errs on the side of caution.
 */
export function scanEmergency(rawText: string): EmergencyMatch {
  const normalized = rawText.trim().replace(/\s+/g, ' ');
  if (!normalized) {
    return { matched: false, category: null, reason: '', isMentalHealth: false };
  }

  for (const rule of EMERGENCY_RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(normalized)) {
        return {
          matched: true,
          category: rule.category,
          reason: rule.reason,
          isMentalHealth: rule.isMentalHealth,
        };
      }
    }
  }

  return { matched: false, category: null, reason: '', isMentalHealth: false };
}
