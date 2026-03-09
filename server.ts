import express, { Request, Response } from 'express';
import path from 'path';
import { runEstimation, listTemplates } from './src/index';

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// GET /api/templates
app.get('/api/templates', (_req: Request, res: Response) => {
  const templates = listTemplates().map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    group: t.group ?? 'design',
    totalBaselineDays: t.totalBaselineDays,
    activities: t.activities,
  }));
  res.json({ templates });
});

// POST /api/estimate
// Returns estimate + compression + scenarios + adjustments in one call
app.post('/api/estimate', (req: Request, res: Response) => {
  const { templateId, template, availableSprintDays, sprintName, multiplierOverrides } = req.body;

  if (!availableSprintDays || (!templateId && !template)) {
    res.status(400).json({ error: 'availableSprintDays and either templateId or template are required.' });
    return;
  }

  try {
    const output = runEstimation({
      templateId,
      template,
      sprintContext: { availableSprintDays, sprintName },
      multiplierOverrides,
    });

    res.json({
      template: {
        id: output.template.id,
        name: output.template.name,
        description: output.template.description,
        totalBaselineDays: output.template.totalBaselineDays,
      },
      estimate: output.estimate,
      compression: output.compression,
      scenarios: output.scenarios.map((s) => ({
        name: s.name,
        description: s.description,
        totalDays: s.estimateResult.totalDays,
        compressionRatio: s.compressionAnalysis.compressionRatio,
        riskLevel: s.compressionAnalysis.riskLevel,
      })),
      adjustments: output.adjustments
        ? output.adjustments.map((a) => ({
            strategy: a.strategy,
            description: a.description,
            daysRecovered: a.daysRecovered,
            projectedTotalDays: a.estimateResult.totalDays,
            compressionRatio: a.compressionRatio,
            resolvesSeverity: a.resolvesSeverity,
          }))
        : null,
      summary: {
        recommendation: output.summary.recommendation,
        generatedAt: output.summary.generatedAt,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(400).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`\n  UX Estimation Copilot`);
  console.log(`  http://localhost:${PORT}\n`);
});
