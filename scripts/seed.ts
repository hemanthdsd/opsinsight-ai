/**
 * OpsInsight AI — Database Seed Script
 *
 * Populates the database with reproducible synthetic data.
 * Uses seed=42 for deterministic generation.
 *
 * Usage: npm run db:seed
 */

import { DataSource } from 'typeorm';
import { generateSeedData } from '@opsinsight/synthetic-data';

async function seed(): Promise<void> {
  console.log('🌱 OpsInsight AI — Seeding database with synthetic data...');
  console.log('⚠️  Independent portfolio prototype. Synthetic data only.\n');

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env['DATABASE_HOST'] || 'localhost',
    port: parseInt(process.env['DATABASE_PORT'] || '5432', 10),
    database: process.env['DATABASE_NAME'] || 'opsinsight',
    username: process.env['DATABASE_USER'] || 'opsinsight',
    password: process.env['DATABASE_PASSWORD'] || 'opsinsight_dev_password',
    synchronize: false,
    logging: false,
  });

  await dataSource.initialize();
  console.log('✅ Database connected');

  const data = generateSeedData();

  // Clear existing data in correct order (respecting foreign keys)
  const tables = [
    'ai_analysis_evidence',
    'ai_tool_calls',
    'review_decisions',
    'ai_analysis_runs',
    'audit_events',
    'capa_actions',
    'deviation_links',
    'deviations',
    'quality_tests',
    'process_measurements',
    'production_runs',
    'maintenance_events',
    'work_orders',
    'material_lots',
    'equipment',
    'production_lines',
    'products',
    'suppliers',
    'sites',
  ];

  for (const table of tables) {
    try {
      await dataSource.query(`DELETE FROM ${table}`);
    } catch {
      // Table may not exist yet if migrations haven't run
    }
  }
  console.log('🗑️  Existing data cleared');

  // Insert data in correct order
  await insertBatch(dataSource, 'sites', data.sites);
  await insertBatch(dataSource, 'production_lines', data.productionLines);
  await insertBatch(dataSource, 'equipment', data.equipment);
  await insertBatch(dataSource, 'products', data.products);
  await insertBatch(dataSource, 'suppliers', data.suppliers);
  await insertBatch(dataSource, 'material_lots', data.materialLots);
  await insertBatch(dataSource, 'work_orders', data.workOrders);

  console.log(`📊 Inserting ${data.productionRuns.length} production runs...`);
  await insertBatch(dataSource, 'production_runs', data.productionRuns, 500);

  console.log(`📊 Inserting ${data.processMeasurements.length} process measurements...`);
  await insertBatch(dataSource, 'process_measurements', data.processMeasurements, 500);

  console.log(`📊 Inserting ${data.qualityTests.length} quality tests...`);
  await insertBatch(dataSource, 'quality_tests', data.qualityTests, 500);

  await insertBatch(dataSource, 'maintenance_events', data.maintenanceEvents);
  await insertBatch(dataSource, 'deviations', data.deviations);
  await insertBatch(dataSource, 'deviation_links', data.deviationLinks);
  await insertBatch(dataSource, 'capa_actions', data.capaActions);

  // Summary
  console.log('\n📈 Seed Summary:');
  console.log(`   Sites:              ${data.sites.length}`);
  console.log(`   Production Lines:   ${data.productionLines.length}`);
  console.log(`   Equipment:          ${data.equipment.length}`);
  console.log(`   Products:           ${data.products.length}`);
  console.log(`   Suppliers:          ${data.suppliers.length}`);
  console.log(`   Material Lots:      ${data.materialLots.length}`);
  console.log(`   Work Orders:        ${data.workOrders.length}`);
  console.log(`   Production Runs:    ${data.productionRuns.length}`);
  console.log(`   Measurements:       ${data.processMeasurements.length}`);
  console.log(`   Quality Tests:      ${data.qualityTests.length}`);
  console.log(`   Maintenance Events: ${data.maintenanceEvents.length}`);
  console.log(`   Deviations:         ${data.deviations.length}`);
  console.log(`   Deviation Links:    ${data.deviationLinks.length}`);
  console.log(`   CAPA Actions:       ${data.capaActions.length}`);
  console.log('\n✅ Seeding complete!');

  await dataSource.destroy();
}

async function insertBatch(
  ds: DataSource,
  table: string,
  rows: Array<Record<string, unknown>>,
  batchSize: number = 100,
): Promise<void> {
  if (rows.length === 0) return;

  const columns = Object.keys(rows[0]);
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const values = batch.map((row) => {
      return `(${columns.map((col) => {
        const val = row[col];
        if (val === null || val === undefined) return 'NULL';
        if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
        if (typeof val === 'number') return String(val);
        if (Array.isArray(val)) return `'{${val.join(',')}}'`;
        return `'${String(val).replace(/'/g, "''")}'`;
      }).join(', ')})`;
    }).join(',\n');

    const query = `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(', ')}) VALUES ${values} ON CONFLICT DO NOTHING`;
    try {
      await ds.query(query);
    } catch (err) {
      console.error(`Error inserting into ${table}:`, (err as Error).message);
      // Try one at a time for debugging
      if (batch.length > 1) {
        for (const row of batch) {
          try {
            await insertBatch(ds, table, [row], 1);
          } catch {
            // Skip individual failures
          }
        }
      }
    }
  }

  if (rows.length >= 100) {
    console.log(`   ✅ ${table}: ${rows.length} rows`);
  }
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
