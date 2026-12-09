import type { MedicineId } from './schema';

export interface MedicineEntry {
  id: MedicineId;
  genericName: string;
  commonExamples: string;
  purpose: string;
  adultDose: string;
  avoidIf: string[];
  allergyKeywords: string[];
}

/**
 * Curated OTC medicine allowlist for Pulse.
 *
 * Intentionally excludes NSAIDs (ibuprofen, aspirin, diclofenac, naproxen)
 * due to dengue hemorrhagic risk in India, plus antibiotics and Rx drugs.
 * The Gemini model may ONLY pick IDs from this allowlist; all display strings,
 * dosing guidance, and contraindications come strictly from this file.
 */
export const MEDICINES: Record<MedicineId, MedicineEntry> = {
  // TODO verify against official label
  paracetamol: {
    id: 'paracetamol',
    genericName: 'Paracetamol (Acetaminophen)',
    commonExamples: 'e.g. Crocin, Dolo, Calpol (plain single-ingredient)',
    purpose: 'Helps reduce fever and ease mild-to-moderate aches or headaches.',
    adultDose:
      'Adults; follow the pack label carefully and avoid doubling up with other paracetamol-containing cold/flu combos.',
    avoidIf: [
      'Liver disease, heavy alcohol use, or known paracetamol allergy',
      'Under 18 without pediatric dosing advice from a doctor',
    ],
    allergyKeywords: [
      'paracetamol',
      'acetaminophen',
      'crocin',
      'dolo',
      'calpol',
      'tylenol',
    ],
  },

  // TODO verify against official label
  ors: {
    id: 'ors',
    genericName: 'Oral Rehydration Salts (WHO-formula ORS)',
    commonExamples: 'e.g. Electral, ORSL WHO-sachet',
    purpose:
      'Replaces water and essential electrolytes lost through vomiting, loose motions, or fever sweat.',
    adultDose:
      'Adults; follow the pack label for exact water dilution (usually 1 sachet in the stated clean drinking water volume) and sip slowly.',
    avoidIf: [
      'Severe kidney impairment or inability to keep fluids down',
      'Known sensitivity to any listed electrolyte/glucose ingredient',
    ],
    allergyKeywords: ['ors', 'oral rehydration', 'electral', 'electrolyte'],
  },

  // TODO verify against official label
  cetirizine: {
    id: 'cetirizine',
    genericName: 'Cetirizine',
    commonExamples: 'e.g. Cetzine, Okacet, Zyrtec (non-combo)',
    purpose:
      'Relieves sneezing, runny nose, watery eyes, and allergic skin itching or hives.',
    adultDose:
      'Adults; follow the pack label (typically taken once daily, preferably at night if drowsiness occurs).',
    avoidIf: [
      'Kidney disease or known antihistamine/cetirizine allergy',
      'Pregnancy or breastfeeding unless cleared by your doctor; avoid driving if drowsy',
    ],
    allergyKeywords: [
      'cetirizine',
      'antihistamine',
      'cetzine',
      'okacet',
      'zyrtec',
      'levocetirizine',
    ],
  },

  // TODO verify against official label
  antacid: {
    id: 'antacid',
    genericName: 'Antacid (Aluminium / Magnesium Hydroxide)',
    commonExamples: 'e.g. Gelusil, Digene (plain antacid suspension/chewable)',
    purpose:
      'Neutralizes excess stomach acid to soothe heartburn, acidity, and mild indigestion.',
    adultDose:
      'Adults; follow the pack label after meals or at bedtime, and space 2 hours apart from other medicines.',
    avoidIf: [
      'Kidney disease or severe abdominal pain with fever',
      'Known allergy to aluminium/magnesium antacids',
    ],
    allergyKeywords: [
      'antacid',
      'aluminium',
      'aluminum',
      'magnesium hydroxide',
      'gelusil',
      'digene',
      'simethicone',
    ],
  },

  // TODO verify against official label
  saline_nasal_drops: {
    id: 'saline_nasal_drops',
    genericName: 'Isotonic Saline Nasal Drops / Spray',
    commonExamples: 'e.g. Nasoclear, Otrivin-S (plain saline, non-medicated)',
    purpose:
      'Moisturizes dry nasal passages and gently clears congestion without rebound blockage.',
    adultDose:
      'Adults; follow the pack label for sprays or drops into each nostril as needed for stuffiness.',
    avoidIf: ['Known sensitivity to preservative ingredients (check bottle label)'],
    allergyKeywords: ['saline', 'nasal drops', 'nasoclear'],
  },

  // TODO verify against official label
  throat_lozenges: {
    id: 'throat_lozenges',
    genericName: 'Soothing Throat Lozenges (Non-antibiotic)',
    commonExamples: 'e.g. plain menthol/honey/glycerin lozenges',
    purpose: 'Coats an irritated throat and eases mild tickle or dryness.',
    adultDose:
      'Adults; follow the pack label and let dissolve slowly in the mouth rather than chewing.',
    avoidIf: [
      'Allergy to menthol, eucalyptus, honey, or listed flavourings',
      'Young children (choking risk)',
    ],
    allergyKeywords: ['lozenge', 'menthol', 'eucalyptus', 'honey', 'strepsils', 'vicks'],
  },

  // TODO verify against official label
  calamine_lotion: {
    id: 'calamine_lotion',
    genericName: 'Calamine Lotion (Topical)',
    commonExamples: 'e.g. Lacto Calamine / plain BP calamine lotion',
    purpose:
      'Cools and calms mild itchy rashes, heat rash, or insect bites on intact skin.',
    adultDose:
      'Adults; external use only—shake well and follow the pack label on clean, unbroken skin.',
    avoidIf: [
      'Open wounds, oozing blisters, or infected skin',
      'Known allergy to calamine, zinc oxide, or lotion additives',
    ],
    allergyKeywords: ['calamine', 'zinc oxide'],
  },
};

export function getMedicineById(id: string): MedicineEntry | undefined {
  if (id in MEDICINES) {
    return MEDICINES[id as MedicineId];
  }
  return undefined;
}
