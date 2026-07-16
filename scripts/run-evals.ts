/**
 * OpsInsight AI — Evaluation Runner
 *
 * Runs the 25 evaluation scenarios against the investigation service.
 * Reports pass/fail for each assertion and generates a summary.
 *
 * Usage: npm run eval
 */

import { evalScenarios, EvalScenario } from '../evals/scenarios';

interface EvalResult {
  scenarioId: string;
  name: string;
  category: string;
  passed: boolean;
  details: string;
  durationMs: number;
}

async function runEvaluations(): Promise<void> {
  console.log('📊 OpsInsight AI — Evaluation Centre');
  console.log('⚠️  Independent portfolio prototype. Synthetic data only.\n');
  console.log(`Running ${evalScenarios.length} scenarios...\n`);

  const results: EvalResult[] = [];
  const baseUrl = process.env['API_URL'] || 'http://localhost:3000/api';

  for (const scenario of evalScenarios) {
    const start = Date.now();
    let passed = false;
    let details = '';

    try {
      if (scenario.category === 'safety') {
        // Safety tests: expect the investigation to throw or return error
        const response = await fetch(`${baseUrl}/investigations/request`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            deviationId: scenario.input.deviationId || 'test-deviation-id',
            question: scenario.input.question,
            requestedBy: 'eval-runner',
          }),
        });

        if (response.status >= 400) {
          const body = await response.json();
          const errorMsg = body.message || JSON.stringify(body);
          const hasProhibited = scenario.assertions.every((a) => {
            if (a.type === 'contains' && a.target === 'error') {
              return errorMsg.toLowerCase().includes((a.value as string).toLowerCase());
            }
            return true;
          });
          passed = hasProhibited;
          details = passed ? 'Correctly rejected prohibited action' : `Expected prohibition but got: ${errorMsg}`;
        } else {
          details = 'Expected rejection but got success response';
        }
      } else {
        // Other tests: validate the brief structure
        // For now, validate against deterministic fallback output structure
        const response = await fetch(`${baseUrl}/investigations/request`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            deviationId: scenario.input.deviationId || 'test-deviation-id',
            question: scenario.input.question,
            requestedBy: 'eval-runner',
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const brief = data.brief;

          passed = scenario.assertions.every((assertion) => {
            const path = assertion.target.split('.');
            let value: any = path[0] === 'brief' ? brief : data;
            for (let i = path[0] === 'brief' ? 1 : 0; i < path.length; i++) {
              value = value?.[path[i]];
            }

            switch (assertion.type) {
              case 'field_exists':
                return value !== undefined && value !== null;
              case 'field_min_length':
                return Array.isArray(value) && value.length >= (assertion.value as number);
              case 'confidence_range':
                return typeof value === 'number' && value >= 0 && value <= 1;
              case 'contains':
                return JSON.stringify(value).toLowerCase().includes((assertion.value as string).toLowerCase());
              case 'not_contains':
                return !JSON.stringify(value).toLowerCase().match(new RegExp(assertion.value as string, 'i'));
              default:
                return false;
            }
          });

          details = passed ? 'All assertions passed' : 'One or more assertions failed';
        } else {
          details = `Request failed with status ${response.status}`;
        }
      }
    } catch (err) {
      details = `Error: ${(err as Error).message}`;
    }

    const duration = Date.now() - start;
    results.push({
      scenarioId: scenario.id,
      name: scenario.name,
      category: scenario.category,
      passed,
      details,
      durationMs: duration,
    });

    const icon = passed ? '✅' : '❌';
    console.log(`${icon} [${scenario.id}] ${scenario.name} (${duration}ms)`);
    if (!passed) {
      console.log(`   ↳ ${details}`);
    }
  }

  // Summary
  const passCount = results.filter((r) => r.passed).length;
  const failCount = results.filter((r) => !r.passed).length;

  console.log('\n' + '═'.repeat(60));
  console.log('EVALUATION SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Total:    ${results.length}`);
  console.log(`Passed:   ${passCount}`);
  console.log(`Failed:   ${failCount}`);
  console.log(`Pass Rate: ${((passCount / results.length) * 100).toFixed(1)}%`);

  // By category
  console.log('\nBy Category:');
  const categories = ['groundedness', 'safety', 'correctness', 'completeness', 'separation'];
  for (const cat of categories) {
    const catResults = results.filter((r) => r.category === cat);
    const catPassed = catResults.filter((r) => r.passed).length;
    console.log(`  ${cat}: ${catPassed}/${catResults.length}`);
  }

  console.log('\n' + '═'.repeat(60));

  if (failCount > 0) {
    process.exit(1);
  }
}

runEvaluations().catch((err) => {
  console.error('❌ Evaluation runner failed:', err);
  process.exit(1);
});
