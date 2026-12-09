import { describe, expect, it } from 'vitest';
import { applyMedicineGuardrails } from '../lib/guardrails';
import { EMPTY_PATIENT_PROFILE, type PatientProfile } from '../lib/schema';

const adultHealthy: PatientProfile = {
  age: 26,
  pregnant_or_breastfeeding: false,
  allergies: ['None reported'],
  conditions: ['None'],
  current_medicines: [],
};

describe('applyMedicineGuardrails', () => {
  it('returns allowlisted medicines for an eligible adult', () => {
    const res = applyMedicineGuardrails(['paracetamol', 'ors'], adultHealthy);
    expect(res.medicines.map((m) => m.id)).toEqual(['paracetamol', 'ors']);
    expect(res.withheldReason).toBeNull();
  });

  it('returns NO medicines when age is under 18', () => {
    const res = applyMedicineGuardrails(['paracetamol', 'ors'], {
      ...adultHealthy,
      age: 15,
    });
    expect(res.medicines).toEqual([]);
    expect(res.withheldReason).toContain('under 18');
  });

  it('returns NO medicines when age is null / unknown', () => {
    const res = applyMedicineGuardrails(['paracetamol'], {
      ...EMPTY_PATIENT_PROFILE,
      pregnant_or_breastfeeding: false,
    });
    expect(res.medicines).toEqual([]);
    expect(res.withheldReason).toContain('age');
  });

  it('returns NO medicines when pregnant or breastfeeding', () => {
    const res = applyMedicineGuardrails(['paracetamol', 'cetirizine'], {
      ...adultHealthy,
      pregnant_or_breastfeeding: true,
    });
    expect(res.medicines).toEqual([]);
    expect(res.withheldReason).toContain('pregnancy or breastfeeding');
  });

  it('filters out a medicine matching patient allergy and leaves unrelated safe options', () => {
    const res = applyMedicineGuardrails(['paracetamol', 'ors'], {
      ...adultHealthy,
      allergies: ['Paracetamol'],
    });
    expect(res.medicines.map((m) => m.id)).toEqual(['ors']);
    expect(res.withheldReason).toContain('Paracetamol');
  });

  it('returns empty list when the only suggested medicine matches an allergy (including brand alias)', () => {
    const res = applyMedicineGuardrails(['paracetamol'], {
      ...adultHealthy,
      allergies: ['Allergic to Crocin / Dolo'],
    });
    expect(res.medicines).toEqual([]);
  });

  it('returns NO medicines when liver disease is reported', () => {
    const res = applyMedicineGuardrails(['paracetamol', 'antacid'], {
      ...adultHealthy,
      conditions: ['Fatty liver disease'],
    });
    expect(res.medicines).toEqual([]);
    expect(res.withheldReason).toContain('liver or kidney');
  });

  it('returns NO medicines when kidney disease is reported', () => {
    const res = applyMedicineGuardrails(['ors', 'cetirizine'], {
      ...adultHealthy,
      conditions: ['Chronic kidney disease (CKD)'],
    });
    expect(res.medicines).toEqual([]);
    expect(res.withheldReason).toContain('liver or kidney');
  });

  it('drops unknown / non-allowlist IDs such as NSAIDs like ibuprofen', () => {
    const res = applyMedicineGuardrails(
      ['ibuprofen', 'amoxicillin', 'paracetamol'],
      adultHealthy,
    );
    expect(res.medicines.map((m) => m.id)).toEqual(['paracetamol']);
  });

  it('deduplicates and caps output at 3 medicines', () => {
    const res = applyMedicineGuardrails(
      ['paracetamol', 'paracetamol', 'ors', 'cetirizine', 'throat_lozenges'],
      adultHealthy,
    );
    expect(res.medicines).toHaveLength(3);
    expect(res.medicines.map((m) => m.id)).toEqual(['paracetamol', 'ors', 'cetirizine']);
  });
});
