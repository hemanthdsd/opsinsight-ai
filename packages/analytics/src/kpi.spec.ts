/**
 * OpsInsight AI — KPI Calculation Unit Tests
 *
 * Tests every formula with edge cases, null handling, and expected values.
 */

import {
  calculateYield,
  calculateFirstPassYield,
  calculateScrapRate,
  calculateReworkRate,
  calculateAvgCycleTime,
  calculateDefectRate,
  calculateDefectPareto,
  calculateDeviationAge,
  rollingMean,
  rollingStdDev,
  detectAnomalies,
  compareBySupplierLot,
  compareByShiftNormalised,
  countOutOfRange,
  RunData,
  QualityTestData,
} from './kpi';

const makeRun = (overrides: Partial<RunData> = {}): RunData => ({
  partsProduced: 100,
  partsAccepted: 95,
  partsRejected: 3,
  partsReworked: 2,
  cycleTimeMinutes: 45,
  date: '2025-01-15',
  lineId: 'line-1',
  lineName: 'AM-03',
  shift: 'DAY',
  materialLotId: 'lot-1',
  supplierId: 'sup-1',
  ...overrides,
});

describe('calculateYield', () => {
  it('returns correct yield for normal runs', () => {
    const runs = [makeRun({ partsProduced: 100, partsAccepted: 95 })];
    expect(calculateYield(runs)).toBe(0.95);
  });

  it('returns 0 for empty array', () => {
    expect(calculateYield([])).toBe(0);
  });

  it('excludes runs with 0 parts produced', () => {
    const runs = [
      makeRun({ partsProduced: 100, partsAccepted: 90 }),
      makeRun({ partsProduced: 0, partsAccepted: 0 }),
    ];
    expect(calculateYield(runs)).toBe(0.9);
  });

  it('aggregates across multiple runs', () => {
    const runs = [
      makeRun({ partsProduced: 100, partsAccepted: 90 }),
      makeRun({ partsProduced: 100, partsAccepted: 100 }),
    ];
    expect(calculateYield(runs)).toBe(0.95);
  });
});

describe('calculateFirstPassYield', () => {
  it('returns correct FPY', () => {
    const runs = [makeRun({ partsProduced: 100, partsRejected: 3, partsReworked: 2 })];
    expect(calculateFirstPassYield(runs)).toBe(0.95);
  });

  it('returns 0 for empty array', () => {
    expect(calculateFirstPassYield([])).toBe(0);
  });

  it('clamps to 0 if calculation goes negative', () => {
    const runs = [makeRun({ partsProduced: 10, partsRejected: 6, partsReworked: 6 })];
    expect(calculateFirstPassYield(runs)).toBe(0);
  });
});

describe('calculateScrapRate', () => {
  it('returns correct scrap rate', () => {
    const runs = [makeRun({ partsProduced: 100, partsRejected: 5 })];
    expect(calculateScrapRate(runs)).toBe(0.05);
  });

  it('returns 0 for empty array', () => {
    expect(calculateScrapRate([])).toBe(0);
  });
});

describe('calculateReworkRate', () => {
  it('returns correct rework rate', () => {
    const runs = [makeRun({ partsProduced: 100, partsReworked: 10 })];
    expect(calculateReworkRate(runs)).toBe(0.1);
  });
});

describe('calculateAvgCycleTime', () => {
  it('returns average cycle time', () => {
    const runs = [
      makeRun({ cycleTimeMinutes: 40 }),
      makeRun({ cycleTimeMinutes: 50 }),
    ];
    expect(calculateAvgCycleTime(runs)).toBe(45);
  });

  it('excludes runs with 0 cycle time', () => {
    const runs = [
      makeRun({ cycleTimeMinutes: 40 }),
      makeRun({ cycleTimeMinutes: 0 }),
    ];
    expect(calculateAvgCycleTime(runs)).toBe(40);
  });
});

describe('calculateDefectRate', () => {
  it('returns correct defect rate', () => {
    const tests: QualityTestData[] = [
      { result: 'PASS', defectCategory: null, date: '2025-01-15' },
      { result: 'FAIL', defectCategory: 'POROSITY', date: '2025-01-15' },
      { result: 'PASS', defectCategory: null, date: '2025-01-15' },
      { result: 'FAIL', defectCategory: 'DIMENSIONAL', date: '2025-01-15' },
    ];
    expect(calculateDefectRate(tests)).toBe(0.5);
  });

  it('returns 0 for empty array', () => {
    expect(calculateDefectRate([])).toBe(0);
  });
});

describe('calculateDefectPareto', () => {
  it('returns sorted defect categories with cumulative percentages', () => {
    const tests: QualityTestData[] = [
      { result: 'FAIL', defectCategory: 'POROSITY', date: '2025-01-15' },
      { result: 'FAIL', defectCategory: 'POROSITY', date: '2025-01-15' },
      { result: 'FAIL', defectCategory: 'POROSITY', date: '2025-01-15' },
      { result: 'FAIL', defectCategory: 'DIMENSIONAL', date: '2025-01-15' },
      { result: 'PASS', defectCategory: null, date: '2025-01-15' },
    ];
    const result = calculateDefectPareto(tests);
    expect(result.length).toBe(2);
    expect(result[0].category).toBe('POROSITY');
    expect(result[0].count).toBe(3);
    expect(result[0].percentage).toBe(0.75);
    expect(result[0].cumulativePercentage).toBe(0.75);
    expect(result[1].category).toBe('DIMENSIONAL');
    expect(result[1].count).toBe(1);
    expect(result[1].cumulativePercentage).toBe(1.0);
  });
});

describe('calculateDeviationAge', () => {
  it('calculates age from reported to closed', () => {
    const age = calculateDeviationAge('2025-01-01', '2025-01-11');
    expect(age).toBe(10);
  });
});

describe('rollingMean', () => {
  it('calculates rolling mean correctly', () => {
    const values = [1, 2, 3, 4, 5];
    const result = rollingMean(values, 3);
    expect(result).toEqual([1, 1.5, 2, 3, 4]);
  });

  it('returns empty for empty input', () => {
    expect(rollingMean([], 3)).toEqual([]);
  });
});

describe('rollingStdDev', () => {
  it('returns array of standard deviations', () => {
    const values = [2, 4, 4, 4, 5, 5, 7, 9];
    const result = rollingStdDev(values, 4);
    expect(result.length).toBe(8);
    expect(result[0]).toBe(0); // single value window
  });
});

describe('detectAnomalies', () => {
  it('detects anomalies from z-scores', () => {
    // Long stable baseline ensures low rolling std, making the outlier clearly anomalous
    const values = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 100, 10, 10];
    const result = detectAnomalies(values, 10, 2);
    // After 10+ stable values, the rolling std is very small, so 100 produces z >> 2
    const anomalies = result.filter((r) => r.isAnomaly);
    expect(anomalies.length).toBeGreaterThan(0);
    expect(anomalies.some((a) => a.value === 100)).toBe(true);
  });
});

describe('compareBySupplierLot', () => {
  it('sorts lots by yield ascending (worst first)', () => {
    const runs = [
      makeRun({ materialLotId: 'lot-A', partsProduced: 100, partsAccepted: 90 }),
      makeRun({ materialLotId: 'lot-A', partsProduced: 100, partsAccepted: 88 }),
      makeRun({ materialLotId: 'lot-B', partsProduced: 100, partsAccepted: 98 }),
      makeRun({ materialLotId: 'lot-B', partsProduced: 100, partsAccepted: 97 }),
    ];
    const result = compareBySupplierLot(runs);
    expect(result[0].lotId).toBe('lot-A');
    expect(result[0].yield).toBeCloseTo(0.89, 2);
    expect(result[1].lotId).toBe('lot-B');
    expect(result[1].yield).toBeCloseTo(0.975, 2);
  });
});

describe('compareByShiftNormalised', () => {
  it('normalises comparison by production volume', () => {
    const runs = [
      // Day shift: high volume, similar defect rate per unit
      makeRun({ shift: 'DAY', partsProduced: 200, partsAccepted: 190, partsRejected: 10 }),
      makeRun({ shift: 'DAY', partsProduced: 200, partsAccepted: 190, partsRejected: 10 }),
      // Night shift: low volume, same defect rate per unit
      makeRun({ shift: 'NIGHT', partsProduced: 50, partsAccepted: 47, partsRejected: 3 }),
    ];
    const result = compareByShiftNormalised(runs);
    // Both shifts should have similar defect rates per unit despite different volumes
    const day = result.find((r) => r.shift === 'DAY')!;
    const night = result.find((r) => r.shift === 'NIGHT')!;
    expect(day.defectRatePerUnit).toBeCloseTo(0.05, 2);
    expect(night.defectRatePerUnit).toBeCloseTo(0.06, 2);
  });
});

describe('countOutOfRange', () => {
  it('counts out-of-range measurements by parameter', () => {
    const measurements = [
      { value: 10, lowerLimit: 5, upperLimit: 15, parameterName: 'oxygen' },
      { value: 20, lowerLimit: 5, upperLimit: 15, parameterName: 'oxygen' },
      { value: 8, lowerLimit: 5, upperLimit: 15, parameterName: 'oxygen' },
      { value: 100, lowerLimit: 90, upperLimit: 110, parameterName: 'temperature' },
    ];
    const result = countOutOfRange(measurements);
    const oxygen = result.find((r) => r.parameterName === 'oxygen')!;
    expect(oxygen.outOfRangeCount).toBe(1);
    expect(oxygen.percentage).toBeCloseTo(0.333, 2);
  });
});
