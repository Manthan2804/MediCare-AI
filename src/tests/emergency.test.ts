import { describe, expect, it } from 'vitest';
import { scanEmergency } from '../lib/emergency';

describe('scanEmergency', () => {
  it('detects English chest pain and pressure phrases', () => {
    const res = scanEmergency('I am having severe chest pain and pressure since 20 mins');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('chest_pain');
    expect(res.isMentalHealth).toBe(false);
  });

  it('detects Hinglish chest pain ("seene me dard")', () => {
    const res = scanEmergency('mujhe achanak seene me dard ho raha hai');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('chest_pain');
  });

  it('detects Hinglish breathing difficulty ("saans nahi aa rahi")', () => {
    const res = scanEmergency('bhai saans nahi aa rahi hai bilkul bhi');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('breathing');
  });

  it('detects English shortness of breath', () => {
    const res = scanEmergency('I have trouble breathing and cannot catch my breath');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('breathing');
  });

  it('detects Hinglish unconsciousness ("behosh")', () => {
    const res = scanEmergency('meri sister abhi behosh ho gayi hai');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('unconscious');
  });

  it('detects stroke signs', () => {
    const res = scanEmergency('his face is drooping on one side and slurred speech');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('stroke');
  });

  it('detects severe bleeding and blood vomiting', () => {
    const res = scanEmergency('I am vomiting blood since morning');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('bleeding');
  });

  it('detects seizures in English and Hinglish', () => {
    expect(scanEmergency('He is having convulsions right now').category).toBe('seizure');
    expect(scanEmergency('usko mirgi ka daura pada hai').category).toBe('seizure');
  });

  it('detects poisoning or overdose', () => {
    const res = scanEmergency('I accidentally took too many pills and think I overdosed');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('poisoning');
  });

  it('flags suicidal thoughts and marks isMentalHealth for Tele-MANAS', () => {
    const res = scanEmergency('I feel like I want to end my life tonight');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('mental_health');
    expect(res.isMentalHealth).toBe(true);
  });

  it('flags Hinglish self-harm intent', () => {
    const res = scanEmergency('mujhe ab jeena nahi chahta, khudkushi ke khayal aa rahe');
    expect(res.matched).toBe(true);
    expect(res.category).toBe('mental_health');
    expect(res.isMentalHealth).toBe(true);
  });

  it('does NOT trigger false positives on routine non-emergency symptoms', () => {
    expect(scanEmergency('Mild headache and runny nose since yesterday').matched).toBe(
      false,
    );
    expect(scanEmergency('I have acidity after spicy lunch').matched).toBe(false);
    expect(scanEmergency('Skin is itchy after walking in the park').matched).toBe(false);
  });
});
