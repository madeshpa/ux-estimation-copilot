/**
 * Self-contained test runner for the UX Estimation Engine.
 * No test framework needed — run with: npx ts-node src/runTests.ts
 */
import { runEstimation, listTemplates, loadTemplate } from './index';
import { analyzeCompression } from './compressionAnalyzer';
import { calculateEstimate } from './estimateCalculator';

// ---------------------------------------------------------------------------
// Minimal test harness
// ---------------------------------------------------------------------------

let passed = 0;
let failed = 0;

function assert(label: string, condition: boolean, detail?: string): void {
  if (condition) {
    console.log(`  ✓  ${label}`);
    passed++;
  } else {
    console.error(`  ✗  ${label}${detail ? `  ← ${detail}` : ''}`);
    failed++;
  }
}

function section(title: string): void {
  console.log(`\n${title}`);
  console.log('─'.repeat(title.length));
}

// ---------------------------------------------------------------------------
// 1. Risk level classification
// ---------------------------------------------------------------------------

section('1. Risk level — all three thresholds');

const healthy = analyzeCompression(6, 10);
assert('ratio 0.60 → healthy',    healthy.riskLevel === 'healthy',  `got ${healthy.riskLevel}`);

const moderate = analyzeCompression(11, 10);
assert('ratio 1.10 → moderate',   moderate.riskLevel === 'moderate', `got ${moderate.riskLevel}`);

const severe = analyzeCompression(19, 10);
assert('ratio 1.90 → severe',     severe.riskLevel === 'severe',     `got ${severe.riskLevel}`);

const boundary = analyzeCompression(12, 10);
assert('ratio 1.20 → moderate (boundary)', boundary.riskLevel === 'moderate', `got ${boundary.riskLevel}`);

// ---------------------------------------------------------------------------
// 2. Estimate calculator
// ---------------------------------------------------------------------------

section('2. Estimate calculator — rounding');

const activities = [
  { id: 'x1', name: 'A', category: 'design' as const, priority: 'high' as const, baselineDays: 3, multiplier: 1.5 },
  { id: 'x2', name: 'B', category: 'design' as const, priority: 'high' as const, baselineDays: 2, multiplier: 1.0 },
  { id: 'x3', name: 'C', category: 'handoff' as const, priority: 'medium' as const, baselineDays: 1, multiplier: 0.5 },
];
const result = calculateEstimate(activities);
assert('3 × 1.5 = 4.5d',         result.activities[0].adjustedDays === 4.5,  `got ${result.activities[0].adjustedDays}`);
assert('2 × 1.0 = 2.0d',         result.activities[1].adjustedDays === 2,    `got ${result.activities[1].adjustedDays}`);
assert('1 × 0.5 = 0.5d',         result.activities[2].adjustedDays === 0.5,  `got ${result.activities[2].adjustedDays}`);
assert('total = 7.0d',            result.totalDays === 7,                     `got ${result.totalDays}`);

// ---------------------------------------------------------------------------
// 3. All 6 templates load correctly
// ---------------------------------------------------------------------------

section('3. Template loader — all 6 templates');

const templates = listTemplates();
assert('listTemplates returns 6', templates.length === 6, `got ${templates.length}`);

const expectedIds = [
  'accessibility-enhancement',
  'design-system-component',
  'interaction-refinement',
  'rapid-prototype',
  'ux-feature-design',
  'ux-validation-study',
];
for (const id of expectedIds) {
  const tpl = templates.find((t) => t.id === id);
  assert(`"${id}" loads`,         tpl !== undefined);
  assert(`"${id}" has activities`, (tpl?.activities.length ?? 0) > 0, `got ${tpl?.activities.length}`);
}

// ---------------------------------------------------------------------------
// 4. Full estimation flow — one scenario per risk level
// ---------------------------------------------------------------------------

section('4. runEstimation — healthy / moderate / severe');

// HEALTHY — rapid-prototype (6d) vs 10 sprint days → 0.60
const healthy_run = runEstimation({ templateId: 'rapid-prototype',            sprintContext: { availableSprintDays: 10 } });
assert('[healthy] rapid-prototype           6d / 10d = 0.60', healthy_run.compression.riskLevel === 'healthy',  `ratio ${healthy_run.compression.compressionRatio}`);
assert('[healthy] adjustments is null (no action needed)',     healthy_run.adjustments === null);
assert('[healthy] 4 scenarios generated',                      healthy_run.scenarios.length === 4);

// MODERATE — accessibility-enhancement (11d) vs 10 days → 1.10
const moderate_run = runEstimation({ templateId: 'accessibility-enhancement', sprintContext: { availableSprintDays: 10 } });
assert('[moderate] accessibility-enhancement 11d / 10d = 1.10', moderate_run.compression.riskLevel === 'moderate', `ratio ${moderate_run.compression.compressionRatio}`);
assert('[moderate] adjustments is null (threshold is 1.2)',      moderate_run.adjustments === null);

// SEVERE — ux-feature-design (19d) vs 10 days → 1.90
const severe_run = runEstimation({ templateId: 'ux-feature-design',           sprintContext: { availableSprintDays: 10 } });
assert('[severe] ux-feature-design           19d / 10d = 1.90', severe_run.compression.riskLevel === 'severe',   `ratio ${severe_run.compression.compressionRatio}`);
assert('[severe] 4 adjustment options returned',                  (severe_run.adjustments?.length ?? 0) === 4);

// ---------------------------------------------------------------------------
// 5. All templates with a realistic sprint capacity
// ---------------------------------------------------------------------------

section('5. All templates — realistic 12-day sprint');

const expectations: Record<string, string> = {
  'rapid-prototype':          'healthy',    //  6d / 12d = 0.50
  'interaction-refinement':   'healthy',    //  8.5d / 12d = 0.71
  'accessibility-enhancement':'healthy',    // 11d / 12d = 0.92
  'design-system-component':  'moderate',   // 14d / 12d = 1.17
  'ux-validation-study':      'severe',     // 16d / 12d = 1.33
  'ux-feature-design':        'severe',     // 19d / 12d = 1.58
};

for (const [id, expected] of Object.entries(expectations)) {
  const r = runEstimation({ templateId: id, sprintContext: { availableSprintDays: 12 } });
  assert(
    `${id.padEnd(30)} ${r.compression.totalUXDays}d / 12d = ${r.compression.compressionRatio.toFixed(2)} → ${r.compression.riskLevel}`,
    r.compression.riskLevel === expected,
    `expected ${expected}`
  );
}

// ---------------------------------------------------------------------------
// 6. Multiplier overrides
// ---------------------------------------------------------------------------

section('6. Multiplier overrides');

// Reduce high-fidelity design (ufd-07) from 1.0 to 0.5 → saves 2.5d
const base_run     = runEstimation({ templateId: 'ux-feature-design', sprintContext: { availableSprintDays: 10 } });
const override_run = runEstimation({ templateId: 'ux-feature-design', sprintContext: { availableSprintDays: 10 }, multiplierOverrides: { 'ufd-07': 0.5 } });
assert('override reduces total days',          override_run.estimate.totalDays < base_run.estimate.totalDays, `${override_run.estimate.totalDays} vs ${base_run.estimate.totalDays}`);
assert('override saves ~2.5d (5d × 0.5 diff)', base_run.estimate.totalDays - override_run.estimate.totalDays === 2.5, `saved ${base_run.estimate.totalDays - override_run.estimate.totalDays}`);

// ---------------------------------------------------------------------------
// 7. Error handling
// ---------------------------------------------------------------------------

section('7. Error handling');

let caught = false;
try { loadTemplate('not-a-real-template'); } catch { caught = true; }
assert('invalid template ID throws',                           caught);

let divisionCaught = false;
try { analyzeCompression(10, 0); } catch { divisionCaught = true; }
assert('availableSprintDays = 0 throws',                      divisionCaught);

// ---------------------------------------------------------------------------
// 8. Output format
// ---------------------------------------------------------------------------

section('8. Formatted output');

assert('formatted output is a non-empty string',  typeof severe_run.formatted === 'string' && severe_run.formatted.length > 0);
assert('formatted output contains "Scenarios"',   severe_run.formatted.includes('Scenarios'));
assert('formatted output contains "Recommendation"', severe_run.formatted.includes('Recommendation'));
assert('formatted output contains "Scope Adjustments"', severe_run.formatted.includes('Scope Adjustments'));

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

console.log(`\n${'─'.repeat(50)}`);
const total = passed + failed;
if (failed === 0) {
  console.log(`  ${passed} / ${total} passed\n`);
} else {
  console.log(`  ${passed} passed  |  ${failed} failed\n`);
  process.exit(1);
}
