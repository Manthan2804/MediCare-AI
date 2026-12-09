import { getMedicineById, type MedicineEntry } from './medicines';
import type { MedicineId, PatientProfile } from './schema';

export interface GuardrailResult {
  medicines: MedicineEntry[];
  withheldReason: string | null;
}

const NO_ALLERGY_TOKENS = new Set([
  'none',
  'none reported',
  'no',
  'no allergies',
  'no known allergies',
  'nil',
  'na',
  'n/a',
  'nothing',
  'nahi',
  'koi nahi',
]);

const ORGAN_RISK_PATTERN =
  /\b(liver|hepatic|hepatitis|cirrhosis|fatty liver|jaundice|kidney|renal|ckd|dialysis|nephr(o|itis)|gurda|jigar)\b/i;

const GENERIC_DRUG_ALLERGY_PATTERN =
  /\b(all medicines?|all drugs?|any medicine|any drug|multiple drugs?|otc medicines?|unknown medicine)\b/i;

function normalizeAllergies(allergies: string[]): string[] {
  return allergies
    .map((a) => a.trim().toLowerCase())
    .filter((a) => a.length > 0 && !NO_ALLERGY_TOKENS.has(a));
}

function medicineMatchesAllergy(
  entry: MedicineEntry,
  activeAllergies: string[],
): boolean {
  for (const allergy of activeAllergies) {
    if (GENERIC_DRUG_ALLERGY_PATTERN.test(allergy)) {
      return true;
    }
    if (entry.allergyKeywords.some((kw) => allergy.includes(kw.toLowerCase()))) {
      return true;
    }
    const genericToken = entry.genericName.toLowerCase().split(/[\s(/]+/)[0];
    if (genericToken && allergy.includes(genericToken)) {
      return true;
    }
  }
  return false;
}

/**
 * Deterministic post-LLM safety filter for suggested OTC medicines.
 *
 * Returns NO medicines when:
 * - Age is under 18 or unknown (`null`)
 * - Patient is pregnant or breastfeeding
 * - Liver or kidney disease is reported in conditions
 * - All suggested medicines are excluded by allergies or invalid allowlist IDs
 *
 * Caps output at 3 verified entries from the local `MEDICINES` allowlist.
 */
export function applyMedicineGuardrails(
  medicineIds: readonly (MedicineId | string)[],
  patient: PatientProfile,
): GuardrailResult {
  if (patient.age === null || patient.age < 18) {
    return {
      medicines: [],
      withheldReason:
        patient.age === null
          ? 'OTC options are withheld because age could not be confirmed.'
          : 'OTC options are withheld for patients under 18 — pediatric dosing requires a doctor.',
    };
  }

  if (patient.pregnant_or_breastfeeding === true) {
    return {
      medicines: [],
      withheldReason:
        'OTC options are withheld during pregnancy or breastfeeding. Confirm every medicine with your doctor first.',
    };
  }

  const hasOrganRisk = patient.conditions.some((cond) =>
    ORGAN_RISK_PATTERN.test(cond.trim()),
  );
  if (hasOrganRisk) {
    return {
      medicines: [],
      withheldReason:
        'OTC options are withheld because a liver or kidney condition was reported.',
    };
  }

  const activeAllergies = normalizeAllergies(patient.allergies);
  const seen = new Set<MedicineId>();
  const filtered: MedicineEntry[] = [];
  const droppedForAllergy: string[] = [];

  for (const rawId of medicineIds) {
    const entry = getMedicineById(rawId);
    if (!entry || seen.has(entry.id)) continue;

    if (activeAllergies.length > 0 && medicineMatchesAllergy(entry, activeAllergies)) {
      droppedForAllergy.push(entry.genericName);
      continue;
    }

    seen.add(entry.id);
    filtered.push(entry);

    if (filtered.length >= 3) break;
  }

  const withheldReason =
    droppedForAllergy.length > 0
      ? `Filtered out ${droppedForAllergy.join(', ')} based on your reported allergies.`
      : null;

  return {
    medicines: filtered,
    withheldReason,
  };
}
