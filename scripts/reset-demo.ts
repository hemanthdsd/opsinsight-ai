/**
 * OpsInsight AI — Demo Reset Script
 *
 * Resets the database to a clean demo-ready state by:
 * 1. Clearing all AI analysis runs, tool calls, evidence, reviews
 * 2. Clearing audit events
 * 3. Re-seeding the base data
 *
 * This allows the recruiter demo to be run multiple times
 * without stale investigation data.
 *
 * Usage: npm run db:reset-demo
 */

import { DataSource } from 'typeorm';

async function resetDemo(): Promise<void> {
  console.log('🔄 OpsInsight AI — Resetting Demo State');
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

  // Clear AI-generated data (preserving base synthetic data)
  const aiTables = [
    'ai_analysis_evidence',
    'ai_tool_calls',
    'review_decisions',
    'ai_analysis_runs',
    'audit_events',
  ];

  for (const table of aiTables) {
    try {
      const result = await dataSource.query(`DELETE FROM ${table}`);
      console.log(`🗑️  Cleared ${table}: ${result[1]} rows`);
    } catch {
      console.log(`⚠️  Table ${table} not found (skipped)`);
    }
  }

  // Log the reset itself
  try {
    await dataSource.query(`
      INSERT INTO audit_events (id, event_type, entity_type, entity_id, user_id, details, created_at)
      VALUES (
        gen_random_uuid(),
        'DEMO_RESET',
        'system',
        'demo',
        'demo-reset-script',
        'Demo state reset for recruiter demonstration',
        NOW()
      )
    `);
    console.log('📝 Reset event logged to audit trail');
  } catch {
    // Audit table may not exist yet
  }

  console.log('\n✅ Demo reset complete! Ready for recruiter demonstration.');
  console.log('   Start guided demo at: http://localhost:4200/dashboard\n');

  await dataSource.destroy();
}

resetDemo().catch((err) => {
  console.error('❌ Demo reset failed:', err);
  process.exit(1);
});
