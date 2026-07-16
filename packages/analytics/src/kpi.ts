/**
 * OpsInsight AI — Deterministic KPI Calculations
 *
 * All manufacturing KPI formulas are implemented here as pure functions.
 * These MUST be independent of any AI model — calculations are code, not LLM reasoning.
 *
 * Formula documentation:
 * - yield = partsAccepted / partsProduced
 * - firstPassYield = partsAccepted (no rework) / partsProduced
 * - scrapRate = partsRejected / partsProduced
 * - reworkRate = partsReworked / partsProduced
 * - cycleTime = direct measurement in minutes
 * - deviationRate = deviations / productionRuns in period
 * - defectRate = failedTests / totalTests
 * - deviationAge = today - reportedAt (in days)
 *
 * Null handling: Records with null/zero partsProduced are excluded from rate calculations.
 * Units: Rates are 0-1 (multiply by 100 for percentage display).
 * Filter: All functions accept pre-filtered arrays.
 */

export interface RunData {
  partsProduced: number;
  partsAccepted: number;
  partsRejected: number;
  partsReworked: number;
  cycleTimeMinutes: number;
  date: string;
  lineId: string;
  lineName?: string;
  shift?: string;
  materialLotId?: string;
  supplierId?: string;
}

export interface QualityTestData {
  result: 'PASS' | 'FAIL' | 'CONDITIONAL';
  defectCategory: string | null;
  date: string;
}

export interface DeviationData {
  id: string;
  severity: string;
  status: string;
  reportedAt: string;
  closedAt: string | null;
  lineId: string;
}

/**
 * Overall yield: total parts accepted / total parts produced.
 * Returns 0-1 range. Excludes runs with 0 parts produced.
 */
export function calculateYield(runs: RunData[]): number {
  const validRuns = runs.filter((r) => r.partsProduced > 0);
  if (validRuns.length === 0) return 0;
  const totalProduced = validRuns.reduce((sum, r) => sum + r.partsProduced, 0);
  const totalAccepted = validRuns.reduce((sum, r) => sum + r.partsAccepted, 0);
  if (totalProduced === 0) return 0;
  return totalAccepted / totalProduced;
}

/**
 * First-pass yield: parts accepted without rework / total parts produced.
 * Formula: (partsAccepted - partsReworked) / partsProduced
 * Note: if partsAccepted already excludes reworked items in the data model,
 * we use: (partsProduced - partsRejected - partsReworked) / partsProduced
 */
export function calculateFirstPassYield(runs: RunData[]): number {
  const validRuns = runs.filter((r) => r.partsProduced > 0);
  if (validRuns.length === 0) return 0;
  const totalProduced = validRuns.reduce((sum, r) => sum + r.partsProduced, 0);
  const totalFirstPass = validRuns.reduce(
    (sum, r) => sum + (r.partsProduced - r.partsRejected - r.partsReworked),
    0,
  );
  if (totalProduced === 0) return 0;
  return Math.max(0, totalFirstPass / totalProduced);
}

/**
 * Scrap rate: total parts rejected / total parts produced.
 */
export function calculateScrapRate(runs: RunData[]): number {
  const validRuns = runs.filter((r) => r.partsProduced > 0);
  if (validRuns.length === 0) return 0;
  const totalProduced = validRuns.reduce((sum, r) => sum + r.partsProduced, 0);
  const totalRejected = validRuns.reduce((sum, r) => sum + r.partsRejected, 0);
  if (totalProduced === 0) return 0;
  return totalRejected / totalProduced;
}

/**
 * Rework rate: total parts reworked / total parts produced.
 */
export function calculateReworkRate(runs: RunData[]): number {
  const validRuns = runs.filter((r) => r.partsProduced > 0);
  if (validRuns.length === 0) return 0;
  const totalProduced = validRuns.reduce((sum, r) => sum + r.partsProduced, 0);
  const totalReworked = validRuns.reduce((sum, r) => sum + r.partsReworked, 0);
  if (totalProduced === 0) return 0;
  return totalReworked / totalProduced;
}

/**
 * Average cycle time in minutes across runs.
 * Excludes runs with 0 or negative cycle time.
 */
export function calculateAvgCycleTime(runs: RunData[]): number {
  const validRuns = runs.filter((r) => r.cycleTimeMinutes > 0);
  if (validRuns.length === 0) return 0;
  return validRuns.reduce((sum, r) => sum + r.cycleTimeMinutes, 0) / validRuns.length;
}

/**
 * Defect rate: failed quality tests / total quality tests.
 */
export function calculateDefectRate(tests: QualityTestData[]): number {
  if (tests.length === 0) return 0;
  const failures = tests.filter((t) => t.result === 'FAIL').length;
  return failures / tests.length;
}

/**
 * Defect Pareto: count and percentage by defect category, sorted descending.
 * Includes cumulative percentage for Pareto chart.
 */
export function calculateDefectPareto(
  tests: QualityTestData[],
): Array<{ category: string; count: number; percentage: number; cumulativePercentage: number }> {
  const failures = tests.filter((t) => t.result === 'FAIL' && t.defectCategory);
  if (failures.length === 0) return [];

  const counts = new Map<string, number>();
  for (const t of failures) {
    const cat = t.defectCategory!;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }

  const sorted = Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const total = sorted.reduce((sum, item) => sum + item.count, 0);
  let cumulative = 0;

  return sorted.map((item) => {
    const percentage = total > 0 ? item.count / total : 0;
    cumulative += percentage;
    return {
      category: item.category,
      count: item.count,
      percentage,
      cumulativePercentage: cumulative,
    };
  });
}

/**
 * Yield trend: daily yield calculated per date.
 * Returns array sorted by date.
 */
export function calculateYieldTrend(
  runs: RunData[],
  target: number = 0.95,
): Array<{ date: string; yield: number; firstPassYield: number; target: number; lineId: string; lineName: string }> {
  const byDate = new Map<string, RunData[]>();

  for (const run of runs) {
    const key = `${run.date}|${run.lineId}`;
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key)!.push(run);
  }

  const trend = Array.from(byDate.entries()).map(([key, dateRuns]) => {
    const [date, lineId] = key.split('|');
    return {
      date,
      yield: calculateYield(dateRuns),
      firstPassYield: calculateFirstPassYield(dateRuns),
      target,
      lineId,
      lineName: dateRuns[0].lineName ?? lineId,
    };
  });

  return trend.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Deviation age in days from reported date to now (or close date).
 */
export function calculateDeviationAge(reportedAt: string, closedAt: string | null): number {
  const reported = new Date(reportedAt);
  const endDate = closedAt ? new Date(closedAt) : new Date();
  return Math.floor((endDate.getTime() - reported.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Average deviation age across open deviations.
 */
export function calculateAvgDeviationAge(deviations: DeviationData[]): number {
  const open = deviations.filter((d) => d.status !== 'CLOSED');
  if (open.length === 0) return 0;
  const ages = open.map((d) => calculateDeviationAge(d.reportedAt, null));
  return ages.reduce((sum, a) => sum + a, 0) / ages.length;
}

/**
 * Rolling mean over a window of values.
 */
export function rollingMean(values: number[], windowSize: number): number[] {
  if (windowSize <= 0 || values.length === 0) return [];
  const result: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = values.slice(start, i + 1);
    result.push(window.reduce((sum, v) => sum + v, 0) / window.length);
  }
  return result;
}

/**
 * Rolling standard deviation over a window of values.
 */
export function rollingStdDev(values: number[], windowSize: number): number[] {
  if (windowSize <= 1 || values.length === 0) return [];
  const result: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = values.slice(start, i + 1);
    if (window.length < 2) {
      result.push(0);
      continue;
    }
    const mean = window.reduce((sum, v) => sum + v, 0) / window.length;
    const variance = window.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (window.length - 1);
    result.push(Math.sqrt(variance));
  }
  return result;
}

/**
 * Simple anomaly score using z-score relative to rolling statistics.
 * Score > 2 is considered anomalous.
 * Returns array of { index, value, zScore, isAnomaly }.
 */
export function detectAnomalies(
  values: number[],
  windowSize: number = 7,
  threshold: number = 2,
): Array<{ index: number; value: number; zScore: number; isAnomaly: boolean }> {
  const means = rollingMean(values, windowSize);
  const stds = rollingStdDev(values, windowSize);

  return values.map((value, i) => {
    const std = stds[i] ?? 0;
    const mean = means[i] ?? value;
    const zScore = std > 0 ? Math.abs(value - mean) / std : 0;
    return {
      index: i,
      value,
      zScore,
      isAnomaly: zScore > threshold,
    };
  });
}

/**
 * Compare yield by supplier lot. Useful for identifying problematic material lots.
 * Returns lots sorted by yield ascending (worst first).
 */
export function compareBySupplierLot(
  runs: RunData[],
): Array<{ lotId: string; runCount: number; yield: number; scrapRate: number }> {
  const byLot = new Map<string, RunData[]>();
  for (const run of runs) {
    if (!run.materialLotId) continue;
    if (!byLot.has(run.materialLotId)) byLot.set(run.materialLotId, []);
    byLot.get(run.materialLotId)!.push(run);
  }

  return Array.from(byLot.entries())
    .map(([lotId, lotRuns]) => ({
      lotId,
      runCount: lotRuns.length,
      yield: calculateYield(lotRuns),
      scrapRate: calculateScrapRate(lotRuns),
    }))
    .sort((a, b) => a.yield - b.yield);
}

/**
 * Compare yield by shift, NORMALISED by production volume.
 * Raw counts can be misleading if shifts have different volumes.
 *
 * WARNING: Shift correlation must not be described as confirmed causation.
 * The normalised comparison reduces but does not eliminate confounding.
 */
export function compareByShiftNormalised(
  runs: RunData[],
): Array<{
  shift: string;
  runCount: number;
  totalProduced: number;
  yield: number;
  scrapRate: number;
  defectRatePerUnit: number;
}> {
  const byShift = new Map<string, RunData[]>();
  for (const run of runs) {
    const shift = run.shift ?? 'UNKNOWN';
    if (!byShift.has(shift)) byShift.set(shift, []);
    byShift.get(shift)!.push(run);
  }

  return Array.from(byShift.entries())
    .map(([shift, shiftRuns]) => {
      const totalProduced = shiftRuns.reduce((sum, r) => sum + r.partsProduced, 0);
      const totalRejected = shiftRuns.reduce((sum, r) => sum + r.partsRejected, 0);
      return {
        shift,
        runCount: shiftRuns.length,
        totalProduced,
        yield: calculateYield(shiftRuns),
        scrapRate: calculateScrapRate(shiftRuns),
        defectRatePerUnit: totalProduced > 0 ? totalRejected / totalProduced : 0,
      };
    })
    .sort((a, b) => a.yield - b.yield);
}

/**
 * Count process measurements that are out of specification range.
 */
export function countOutOfRange(
  measurements: Array<{ value: number; lowerLimit: number; upperLimit: number; parameterName: string }>,
): Array<{ parameterName: string; totalCount: number; outOfRangeCount: number; percentage: number }> {
  const byParam = new Map<string, { total: number; oor: number }>();

  for (const m of measurements) {
    if (!byParam.has(m.parameterName)) {
      byParam.set(m.parameterName, { total: 0, oor: 0 });
    }
    const entry = byParam.get(m.parameterName)!;
    entry.total++;
    if (m.value < m.lowerLimit || m.value > m.upperLimit) {
      entry.oor++;
    }
  }

  return Array.from(byParam.entries())
    .map(([parameterName, data]) => ({
      parameterName,
      totalCount: data.total,
      outOfRangeCount: data.oor,
      percentage: data.total > 0 ? data.oor / data.total : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage);
}
