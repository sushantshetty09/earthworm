import { describe, it, expect } from 'vitest';
import { extractJson, toScanFields, CONFIDENCE_THRESHOLD, analyzeImage } from '../services/ai.service.js';

const base = {
  isPlant: true, crop: 'Tomato', isHealthy: false, diseaseName: 'Late Blight', confidence: 88, severity: 'moderate',
  infectedAreaPercent: 32,
  infectedRegions: [{ x: 20, y: 30, width: 25, height: 20, intensity: 85, label: 'Dark blight spot' }],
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
  it('marks confident disease answers as diseased with infected regions', () => {
    const f = toScanFields(base);
    expect(f.isPlant).toBe(true);
    expect(f.status).toBe('diseased');
    expect(f.diseaseName).toBe('Late Blight');
    expect(f.infectedAreaPercent).toBe(32);
    expect(f.infectedRegions).toHaveLength(1);
    expect(f.treatment).toEqual({ organic: ['o'], chemical: ['c'] });
  });
  it('marks healthy answers as healthy and clears infected regions', () => {
    const f = toScanFields({ ...base, isHealthy: true });
    expect(f.status).toBe('healthy');
    expect(f.infectedAreaPercent).toBe(0);
    expect(f.infectedRegions).toEqual([]);
  });
  it('marks low confidence as uncertain and clears infected regions', () => {
    const f = toScanFields({ ...base, confidence: CONFIDENCE_THRESHOLD - 1 });
    expect(f.status).toBe('uncertain');
    expect(f.severity).toBe('none');
    expect(f.infectedAreaPercent).toBe(0);
    expect(f.infectedRegions).toEqual([]);
  });
  it('marks non-plant photos as uncertain with isPlant false and no infection data', () => {
    const f = toScanFields({ ...base, isPlant: false });
    expect(f.isPlant).toBe(false);
    expect(f.status).toBe('uncertain');
    expect(f.crop).toBe('Unknown');
    expect(f.infectedAreaPercent).toBe(0);
    expect(f.infectedRegions).toEqual([]);
    expect(f.symptoms).toEqual([]);
    expect(f.prevention).toEqual([]);
    expect(f.treatment).toEqual({ organic: [], chemical: [] });
  });
});
