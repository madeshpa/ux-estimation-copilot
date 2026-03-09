Run a UX sprint estimation using the local estimation engine.

## How to use

Ask the user for the following if not already provided in their message:
1. **Template** — which type of work? List available options by running: `npx ts-node src/index.ts --list` or reference the templates below.
2. **Available sprint days** — how many working days does the UX designer have in this sprint?
3. **Sprint name** (optional) — e.g. "Sprint 24"

## Available templates

**UX Design**
- `ux-feature-design` — Full feature design cycle (19d baseline)
- `ux-onboarding-design` — Onboarding flow design (19d baseline)
- `mobile-ux-design` — Mobile-first UX design (20d baseline)
- `content-ux-design` — Content-heavy surfaces (17d baseline)
- `accessibility-enhancement` — WCAG audit & remediation (11d baseline)
- `design-system-component` — New design system component (14d baseline)
- `rapid-prototype` — Fast stakeholder prototype (6d baseline)
- `interaction-refinement` — Micro-interactions & motion (8.5d baseline)

**UX Research**
- `ux-validation-study` — Moderated usability study (16d baseline)
- `generative-research` — Exploratory in-depth interviews (21d baseline)
- `unmoderated-usability` — Remote async usability testing (11d baseline)
- `survey-research` — Survey design & analysis (11d baseline)

## Running the estimation

Once you have the template ID and sprint days, run:

```bash
npx ts-node src/index.ts
```

Or call the engine programmatically:

```typescript
import { runEstimation } from './src/index';

const output = runEstimation({
  templateId: '<TEMPLATE_ID>',
  sprintContext: {
    availableSprintDays: <SPRINT_DAYS>,
    sprintName: '<SPRINT_NAME>',
  },
});

console.log(output.formatted);
```

## Interpreting results

- **compressionRatio < 1.0** → Healthy. Work fits the sprint.
- **compressionRatio 1.0–1.2** → Moderate pressure. Achievable but tight.
- **compressionRatio > 1.2** → Severe. Present adjustment options to the designer.

When compression is severe, show the designer the `adjustments` array — each option names a strategy, shows days recovered, and flags whether it resolves severity.

## Rules

- Never generate estimation numbers yourself. All calculations come from the engine.
- Present the formatted output as-is — do not rewrite or round numbers.
- Adjustments are only surfaced when ratio > 1.2. Do not mention them otherwise.
- The designer can always override recommendations.

## Web UI

If the designer prefers a visual interface, start the local web app:

```bash
npm run web
```

Then open http://localhost:3000
