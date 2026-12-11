import { describe, it, expect } from 'vitest';
import { extractJson, toScanFields, CONFIDENCE_THRESHOLD } from '../services/ai.service.js';

const base = {
  isPlant: true, crop: 'Tomato', isHealthy: false, diseaseName: 'Late Blight', confidence: 88, severity: 'moderate',
  description: 'd', symptoms: ['s'], prevention: ['p'], treatmentOrganic: ['o'], treatmentChemical: ['c'], top3: [],
};

describe('extractJson', () => {
  it('parses JSON wrapped in code fences', () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
  it('throws when there is no JSON', () => {
    expect(() => extractJson('sorry')).toThrow();
  });
});

describe('toScanFields', () => {
  it('marks confident disease answers as diseased', () => {
    const f = toScanFields(base);
    expect(f.status).toBe('diseased');
    expect(f.diseaseName).toBe('Late Blight');
    expect(f.treatment).toEqual({ organic: ['o'], chemical: ['c'] });
  });
  it('marks healthy answers as healthy', () => {
    expect(toScanFields({ ...base, isHealthy: true }).status).toBe('healthy');
  });
  it('marks low confidence as uncertain', () => {
    const f = toScanFields({ ...base, confidence: CONFIDENCE_THRESHOLD - 1 });
    expect(f.status).toBe('uncertain');
    expect(f.severity).toBe('none');
  });
  it('marks non-plant photos as uncertain with Unknown crop', () => {
    const f = toScanFields({ ...base, isPlant: false });
    expect(f.status).toBe('uncertain');
    expect(f.crop).toBe('Unknown');
  });
});
