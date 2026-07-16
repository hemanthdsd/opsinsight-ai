/**
 * OpsInsight AI — Synthetic Data Generator
 *
 * Generates reproducible synthetic manufacturing data with seeded random numbers.
 * ALL data is fictional. No real Stryker data, employee data, or patient data.
 *
 * Key seeded scenario (AM-03):
 * - Production line AM-03 experiences yield decline
 * - Material lot P-104 has elevated defect propensity
 * - Chamber oxygen readings exceed thresholds during several runs
 * - Preventive maintenance is overdue
 * - Shift correlation appears in raw counts but weakens after volume normalisation
 * - A historical deviation DEV-042 has a similar pattern
 *
 * Fixed seed: 42 (reproducible across runs)
 */

import seedrandom from 'seedrandom';

const SEED = 42;
const rng = seedrandom(String(SEED));

function randomFloat(min: number, max: number): number {
  return min + rng() * (max - min);
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomFloat(min, max + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function uuid(): string {
  const hex = '0123456789abcdef';
  let result = '';
  for (let i = 0; i < 32; i++) {
    if (i === 8 || i === 12 || i === 16 || i === 20) result += '-';
    result += hex[Math.floor(rng() * 16)];
  }
  return result;
}

function dateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

// ─── Reference Data ──────────────────────────────────────────────

export interface SeedData {
  sites: Array<Record<string, unknown>>;
  productionLines: Array<Record<string, unknown>>;
  equipment: Array<Record<string, unknown>>;
  products: Array<Record<string, unknown>>;
  suppliers: Array<Record<string, unknown>>;
  materialLots: Array<Record<string, unknown>>;
  workOrders: Array<Record<string, unknown>>;
  productionRuns: Array<Record<string, unknown>>;
  processMeasurements: Array<Record<string, unknown>>;
  qualityTests: Array<Record<string, unknown>>;
  maintenanceEvents: Array<Record<string, unknown>>;
  deviations: Array<Record<string, unknown>>;
  deviationLinks: Array<Record<string, unknown>>;
  capaActions: Array<Record<string, unknown>>;
}

export function generateSeedData(): SeedData {
  const sites = generateSites();
  const productionLines = generateProductionLines(sites);
  const equipment = generateEquipment(productionLines);
  const products = generateProducts();
  const suppliers = generateSuppliers();
  const materialLots = generateMaterialLots(suppliers);
  const workOrders = generateWorkOrders(products, productionLines);
  const { productionRuns, processMeasurements, qualityTests } = generateProductionData(
    productionLines, products, materialLots, equipment, workOrders,
  );
  const maintenanceEvents = generateMaintenanceEvents(equipment, productionLines);
  const { deviations, deviationLinks, capaActions } = generateDeviationData(
    productionLines, products, productionRuns, materialLots,
  );

  return {
    sites,
    productionLines,
    equipment,
    products,
    suppliers,
    materialLots,
    workOrders,
    productionRuns,
    processMeasurements,
    qualityTests,
    maintenanceEvents,
    deviations,
    deviationLinks,
    capaActions,
  };
}

function generateSites(): Array<Record<string, unknown>> {
  return [
    { id: uuid(), name: 'MedTech Cork Innovation Centre', code: 'CORK-01', location: 'Cork, Ireland', description: 'Primary manufacturing and R&D facility' },
    { id: uuid(), name: 'MedTech Galway Precision', code: 'GALW-01', location: 'Galway, Ireland', description: 'Precision manufacturing facility' },
  ];
}

function generateProductionLines(sites: Array<Record<string, unknown>>): Array<Record<string, unknown>> {
  const siteId0 = sites[0].id as string;
  const siteId1 = sites[1].id as string;
  return [
    { id: uuid(), siteId: siteId0, name: 'Additive Manufacturing Cell 01', code: 'AM-01', processType: 'Additive Manufacturing', description: 'Metal 3D printing cell 1', isActive: true },
    { id: uuid(), siteId: siteId0, name: 'Additive Manufacturing Cell 02', code: 'AM-02', processType: 'Additive Manufacturing', description: 'Metal 3D printing cell 2', isActive: true },
    { id: uuid(), siteId: siteId0, name: 'Additive Manufacturing Cell 03', code: 'AM-03', processType: 'Additive Manufacturing', description: 'Metal 3D printing cell 3 — KEY SCENARIO LINE', isActive: true },
    { id: uuid(), siteId: siteId0, name: 'CNC Machining Cell 01', code: 'CNC-01', processType: 'CNC Machining', description: 'CNC machining cell 1', isActive: true },
    { id: uuid(), siteId: siteId1, name: 'Additive Manufacturing Cell 04', code: 'AM-04', processType: 'Additive Manufacturing', description: 'Metal 3D printing cell 4', isActive: true },
    { id: uuid(), siteId: siteId1, name: 'Injection Moulding Cell 01', code: 'IM-01', processType: 'Injection Moulding', description: 'Injection moulding cell 1', isActive: true },
  ];
}

function generateEquipment(lines: Array<Record<string, unknown>>): Array<Record<string, unknown>> {
  const equipment: Array<Record<string, unknown>> = [];
  for (const line of lines) {
    equipment.push(
      { id: uuid(), productionLineId: line.id, name: `${line.code} Primary System`, code: `${line.code}-SYS-01`, equipmentType: 'Manufacturing System', manufacturer: 'FictionalTech GmbH', installDate: '2022-03-15', isActive: true },
      { id: uuid(), productionLineId: line.id, name: `${line.code} Chamber Sensor Array`, code: `${line.code}-SENS-01`, equipmentType: 'Sensor Array', manufacturer: 'SensorCorp Ltd', installDate: '2022-03-15', isActive: true },
    );
  }
  return equipment;
}

function generateProducts(): Array<Record<string, unknown>> {
  const families = ['Orthopaedic Implant', 'Spinal Component', 'Trauma Plate', 'Joint Component'];
  const products: Array<Record<string, unknown>> = [];
  for (let i = 1; i <= 12; i++) {
    products.push({
      id: uuid(),
      name: `FictionalDevice-${String(i).padStart(3, '0')}`,
      code: `FD-${String(i).padStart(3, '0')}`,
      family: families[(i - 1) % families.length],
      description: `Fictional medical device product ${i}`,
      isActive: true,
    });
  }
  return products;
}

function generateSuppliers(): Array<Record<string, unknown>> {
  const suppliers: Array<Record<string, unknown>> = [];
  const materials = ['Titanium Powder', 'Cobalt Chrome Powder', 'PEEK Polymer', 'Stainless Steel', 'UHMWPE'];
  for (let i = 1; i <= 20; i++) {
    suppliers.push({
      id: uuid(),
      name: `FictionalSupplier-${String(i).padStart(2, '0')}`,
      code: `FS-${String(i).padStart(2, '0')}`,
      materialType: materials[(i - 1) % materials.length],
      qualificationStatus: 'Qualified',
      location: pick(['Munich, Germany', 'Sheffield, UK', 'Pittsburgh, USA', 'Tokyo, Japan', 'Milan, Italy']),
    });
  }
  return suppliers;
}

function generateMaterialLots(suppliers: Array<Record<string, unknown>>): Array<Record<string, unknown>> {
  const lots: Array<Record<string, unknown>> = [];
  const baseDate = new Date('2024-01-01');

  for (let i = 1; i <= 100; i++) {
    const supplierId = (suppliers[(i - 1) % suppliers.length].id) as string;
    const receivedDate = new Date(baseDate.getTime() + randomInt(0, 365) * 86400000);
    const expiryDate = new Date(receivedDate.getTime() + 730 * 86400000);

    lots.push({
      id: uuid(),
      supplierId,
      lotNumber: `P-${String(i).padStart(3, '0')}`,
      materialType: suppliers[(i - 1) % suppliers.length].materialType,
      receivedDate: dateString(receivedDate),
      expiryDate: dateString(expiryDate),
      certificateOfAnalysis: `CoA-${i}`,
      status: 'Released',
    });
  }
  return lots;
}

function generateWorkOrders(
  products: Array<Record<string, unknown>>,
  lines: Array<Record<string, unknown>>,
): Array<Record<string, unknown>> {
  const orders: Array<Record<string, unknown>> = [];
  const baseDate = new Date('2024-01-01');

  for (let i = 1; i <= 500; i++) {
    const scheduledDate = new Date(baseDate.getTime() + randomInt(0, 365) * 86400000);
    orders.push({
      id: uuid(),
      productId: pick(products).id,
      productionLineId: pick(lines).id,
      orderNumber: `WO-${String(i).padStart(5, '0')}`,
      quantity: randomInt(10, 200),
      scheduledDate: dateString(scheduledDate),
      status: 'COMPLETED',
    });
  }
  return orders;
}

function generateProductionData(
  lines: Array<Record<string, unknown>>,
  products: Array<Record<string, unknown>>,
  lots: Array<Record<string, unknown>>,
  equipment: Array<Record<string, unknown>>,
  workOrders: Array<Record<string, unknown>>,
): {
  productionRuns: Array<Record<string, unknown>>;
  processMeasurements: Array<Record<string, unknown>>;
  qualityTests: Array<Record<string, unknown>>;
} {
  const runs: Array<Record<string, unknown>> = [];
  const measurements: Array<Record<string, unknown>> = [];
  const tests: Array<Record<string, unknown>> = [];

  const am03 = lines.find((l) => l.code === 'AM-03');
  const am03Id = am03?.id as string;
  const lot104 = lots.find((l) => l.lotNumber === 'P-104');
  const lot104Id = lot104?.id as string;
  const shifts = ['DAY', 'EVENING', 'NIGHT'];
  const operators = ['OP-001', 'OP-002', 'OP-003', 'OP-004', 'OP-005', 'OP-006'];
  const baseDate = new Date('2024-01-01');

  // Generate 10,000+ production runs across 12 months
  for (let day = 0; day < 365; day++) {
    const runDate = new Date(baseDate.getTime() + day * 86400000);

    for (const line of lines) {
      const lineId = line.id as string;
      const runsPerDay = randomInt(2, 6);

      for (let r = 0; r < runsPerDay; r++) {
        const runId = uuid();
        const shift = shifts[r % 3];
        const product = pick(products);
        const lot = pick(lots);
        const equip = equipment.find((e) => (e.productionLineId as string) === lineId);
        const wo = pick(workOrders);

        const isAM03 = lineId === am03Id;
        const isLot104 = (lot.lotNumber as string) === 'P-104' || (lot.id === lot104Id);

        // Scenario: AM-03 + lot P-104 → higher defect rate
        // Scenario: Recent period (last 4 weeks) → yield decline on AM-03
        const isRecentPeriod = day > 340;
        const isAffectedPeriod = isAM03 && isRecentPeriod;

        let baseYield = 0.95;
        if (isAM03 && isLot104) baseYield = 0.78; // Lot P-104 on AM-03: significantly lower
        else if (isAffectedPeriod) baseYield = 0.85; // Recent AM-03: declining
        else if (isAM03) baseYield = 0.93;

        const partsProduced = randomInt(20, 60);
        const rejectRate = 1 - baseYield + randomFloat(-0.03, 0.03);
        const partsRejected = Math.max(0, Math.round(partsProduced * Math.max(0, rejectRate)));
        const partsReworked = Math.max(0, Math.round(partsProduced * randomFloat(0, 0.03)));
        const partsAccepted = Math.max(0, partsProduced - partsRejected - partsReworked);

        const startHour = shift === 'DAY' ? 8 : shift === 'EVENING' ? 16 : 0;
        const startTime = new Date(runDate);
        startTime.setHours(startHour + r, randomInt(0, 59));
        const cycleTime = randomFloat(30, 90);
        const endTime = new Date(startTime.getTime() + cycleTime * 60000);

        runs.push({
          id: runId,
          workOrderId: wo.id,
          productionLineId: lineId,
          productId: product.id,
          materialLotId: lot.id,
          equipmentId: equip?.id ?? null,
          runNumber: `RUN-${String(runs.length + 1).padStart(6, '0')}`,
          shift,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          operatorId: pick(operators),
          partsProduced,
          partsAccepted,
          partsRejected,
          partsReworked,
          cycleTimeMinutes: Math.round(cycleTime * 100) / 100,
          status: 'COMPLETED',
        });

        // Process measurements — oxygen readings
        const oxygenValue = isAM03 && isRecentPeriod && rng() > 0.6
          ? randomFloat(600, 900) // Excursion: above 500 ppm limit
          : randomFloat(50, 450);
        measurements.push({
          id: uuid(),
          productionRunId: runId,
          parameterName: 'chamber_oxygen_ppm',
          value: Math.round(oxygenValue * 100) / 100,
          unit: 'ppm',
          lowerLimit: 0,
          upperLimit: 500,
          isWithinSpec: oxygenValue <= 500,
          measuredAt: startTime.toISOString(),
        });

        // Temperature measurement
        const tempValue = randomFloat(195, 215);
        measurements.push({
          id: uuid(),
          productionRunId: runId,
          parameterName: 'build_temperature_celsius',
          value: Math.round(tempValue * 10) / 10,
          unit: '°C',
          lowerLimit: 190,
          upperLimit: 220,
          isWithinSpec: tempValue >= 190 && tempValue <= 220,
          measuredAt: startTime.toISOString(),
        });

        // Quality tests (roughly 1 per 5 runs)
        if (rng() > 0.8 || (isAffectedPeriod && rng() > 0.5)) {
          const isFail = rng() > baseYield;
          const defectCat = isFail
            ? (isAM03 ? 'POROSITY' : pick(['POROSITY', 'DIMENSIONAL', 'SURFACE_FINISH', 'MECHANICAL_PROPERTIES']))
            : null;

          tests.push({
            id: uuid(),
            productionRunId: runId,
            testType: pick(['Density Test', 'Tensile Test', 'Visual Inspection', 'Dimensional Check', 'Porosity Scan']),
            testMethod: pick(['CT Scan', 'CMM', 'Manual Inspection', 'Mechanical Testing']),
            result: isFail ? 'FAIL' : 'PASS',
            value: isFail ? randomFloat(80, 94) : randomFloat(95, 100),
            unit: '%',
            specification: '>= 95%',
            defectCategory: defectCat,
            testedAt: endTime.toISOString(),
            testerId: pick(['QC-001', 'QC-002', 'QC-003']),
          });
        }
      }
    }
  }

  return { productionRuns: runs, processMeasurements: measurements, qualityTests: tests };
}

function generateMaintenanceEvents(
  equipment: Array<Record<string, unknown>>,
  lines: Array<Record<string, unknown>>,
): Array<Record<string, unknown>> {
  const events: Array<Record<string, unknown>> = [];
  const am03 = lines.find((l) => l.code === 'AM-03');
  const am03Id = am03?.id as string;
  const baseDate = new Date('2024-01-01');

  for (let i = 0; i < 200; i++) {
    const equip = pick(equipment);
    const lineId = equip.productionLineId as string;
    const scheduledDate = new Date(baseDate.getTime() + randomInt(0, 365) * 86400000);
    const isOverdue = lineId === am03Id && i > 180 && rng() > 0.5;
    const isCompleted = !isOverdue && rng() > 0.1;

    events.push({
      id: uuid(),
      equipmentId: equip.id,
      productionLineId: lineId,
      maintenanceType: pick(['PREVENTIVE', 'PREVENTIVE', 'CORRECTIVE', 'CALIBRATION']),
      status: isOverdue ? 'OVERDUE' : isCompleted ? 'COMPLETED' : 'SCHEDULED',
      scheduledDate: dateString(scheduledDate),
      completedDate: isCompleted ? dateString(new Date(scheduledDate.getTime() + randomInt(0, 3) * 86400000)) : null,
      description: pick([
        'Regular preventive maintenance check',
        'Laser source calibration',
        'Inert gas system inspection',
        'Build platform alignment check',
        'Powder handling system service',
        'Sensor array verification',
        'Filter replacement',
      ]),
      daysOverdue: isOverdue ? randomInt(3, 14) : null,
    });
  }

  return events;
}

function generateDeviationData(
  lines: Array<Record<string, unknown>>,
  products: Array<Record<string, unknown>>,
  runs: Array<Record<string, unknown>>,
  lots: Array<Record<string, unknown>>,
): {
  deviations: Array<Record<string, unknown>>;
  deviationLinks: Array<Record<string, unknown>>;
  capaActions: Array<Record<string, unknown>>;
} {
  const deviations: Array<Record<string, unknown>> = [];
  const links: Array<Record<string, unknown>> = [];
  const capas: Array<Record<string, unknown>> = [];

  const am03 = lines.find((l) => l.code === 'AM-03');
  const am03Id = am03?.id as string;
  const lot104 = lots.find((l) => l.lotNumber === 'P-104');

  const severities = ['CRITICAL', 'MAJOR', 'MAJOR', 'MINOR', 'MINOR'];
  const baseDate = new Date('2024-01-01');

  // Generate 300 deviations across the year
  for (let i = 1; i <= 300; i++) {
    const devId = uuid();
    const lineId = pick(lines).id as string;
    const reportedDate = new Date(baseDate.getTime() + randomInt(0, 365) * 86400000);
    const isClosed = rng() > 0.3;

    const isAM03PorosityDeviation = i === 42; // Historical similar case: DEV-042
    const isCurrentDeviation = i === 287; // Current AM-03 yield decline scenario

    let title: string;
    let description: string;
    let severity: string;
    let devLineId = lineId;

    if (isAM03PorosityDeviation) {
      devLineId = am03Id;
      title = 'Elevated porosity rates on AM-03 associated with material lot and chamber conditions';
      description = 'Investigation found elevated porosity in additive manufacturing builds on AM-03. Root cause analysis identified a combination of material lot variability and chamber oxygen excursions. Corrective actions included material quarantine, sensor verification, and process parameter review.';
      severity = 'MAJOR';
    } else if (isCurrentDeviation) {
      devLineId = am03Id;
      title = 'Weekly yield decline and increased porosity-related quality failures on AM-03';
      description = 'AM-03 has experienced a significant weekly yield decline with an increase in porosity-related quality test failures. Investigation required to determine contributing factors.';
      severity = 'CRITICAL';
    } else {
      title = pick([
        'Dimensional out-of-specification on production batch',
        'Surface finish non-conformance detected',
        'Material certificate deviation',
        'Equipment calibration drift detected',
        'Process parameter excursion during build',
        'Contamination found during inspection',
        'Mechanical test failure on sample batch',
        'Packaging integrity issue',
      ]);
      description = `Deviation reported on line ${lineId.substring(0, 8)} during routine operations. Investigation in progress.`;
      severity = pick(severities);
    }

    deviations.push({
      id: devId,
      deviationNumber: `DEV-${String(i).padStart(3, '0')}`,
      title,
      description,
      severity,
      status: isCurrentDeviation ? 'UNDER_INVESTIGATION' : isClosed ? 'CLOSED' : pick(['OPEN', 'UNDER_INVESTIGATION', 'PENDING_REVIEW']),
      productionLineId: devLineId,
      productId: rng() > 0.3 ? (pick(products).id as string) : null,
      reportedBy: pick(['Quality Engineer A', 'Quality Engineer B', 'Manufacturing Lead C', 'Process Engineer D']),
      reportedAt: isCurrentDeviation ? '2024-12-20T10:00:00Z' : reportedDate.toISOString(),
      closedAt: isClosed && !isCurrentDeviation ? new Date(reportedDate.getTime() + randomInt(3, 30) * 86400000).toISOString() : null,
      rootCauseSummary: isAM03PorosityDeviation ? 'Material lot variability combined with chamber oxygen excursions' : isClosed ? 'Root cause determined and corrective action implemented' : null,
      impactSummary: isCurrentDeviation ? 'Yield reduced from 95% to approximately 85% over the past week' : null,
      embedding: null,
    });

    // Link deviations to production runs
    if (rng() > 0.5) {
      const linkedRun = pick(runs);
      links.push({
        id: uuid(),
        deviationId: devId,
        linkedEntityType: 'production_run',
        linkedEntityId: linkedRun.id,
        linkType: 'RELATED',
        description: null,
      });
    }

    // Link current deviation to lot P-104
    if (isCurrentDeviation && lot104) {
      links.push({
        id: uuid(),
        deviationId: devId,
        linkedEntityType: 'material_lot',
        linkedEntityId: lot104.id as string,
        linkType: 'SUSPECTED',
        description: 'Material lot P-104 identified as potential contributing factor',
      });
    }

    // CAPA actions for historical similar case
    if (isAM03PorosityDeviation) {
      capas.push(
        {
          id: uuid(),
          deviationId: devId,
          actionType: 'CORRECTIVE',
          description: 'Quarantine remaining material from affected lot pending additional testing',
          assignee: 'Materials Engineer',
          dueDate: '2024-04-15',
          completedDate: '2024-04-10',
          status: 'COMPLETED',
          effectivenessVerified: true,
        },
        {
          id: uuid(),
          deviationId: devId,
          actionType: 'CORRECTIVE',
          description: 'Verify and recalibrate chamber oxygen sensors',
          assignee: 'Maintenance Lead',
          dueDate: '2024-04-20',
          completedDate: '2024-04-18',
          status: 'COMPLETED',
          effectivenessVerified: true,
        },
        {
          id: uuid(),
          deviationId: devId,
          actionType: 'PREVENTIVE',
          description: 'Review and tighten incoming material inspection criteria for powder lots',
          assignee: 'Quality Manager',
          dueDate: '2024-05-01',
          completedDate: '2024-04-28',
          status: 'COMPLETED',
          effectivenessVerified: true,
        },
      );
    }

    // Some random CAPAs for other deviations
    if (isClosed && !isAM03PorosityDeviation && rng() > 0.6) {
      capas.push({
        id: uuid(),
        deviationId: devId,
        actionType: pick(['CORRECTIVE', 'PREVENTIVE']),
        description: pick([
          'Retrain operators on updated procedure',
          'Update equipment maintenance schedule',
          'Review and revise process control limits',
          'Add additional inspection checkpoint',
          'Update work instruction documentation',
        ]),
        assignee: pick(['Quality Engineer', 'Manufacturing Lead', 'Process Engineer']),
        dueDate: dateString(new Date(reportedDate.getTime() + randomInt(14, 60) * 86400000)),
        completedDate: dateString(new Date(reportedDate.getTime() + randomInt(10, 45) * 86400000)),
        status: 'COMPLETED',
        effectivenessVerified: rng() > 0.3,
      });
    }
  }

  return { deviations, deviationLinks: links, capaActions: capas };
}

export { SEED };
