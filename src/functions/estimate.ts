import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { runEstimation } from '../index';

interface EstimateRequestBody {
  templateId: string;
  availableSprintDays: number;
  sprintName?: string;
  multiplierOverrides?: Record<string, number>;
}

async function handler(
  req: HttpRequest,
  _ctx: InvocationContext
): Promise<HttpResponseInit> {
  let body: EstimateRequestBody;

  try {
    body = (await req.json()) as EstimateRequestBody;
  } catch {
    return { status: 400, jsonBody: { error: 'Request body must be valid JSON.' } };
  }

  if (!body.templateId || !body.availableSprintDays) {
    return {
      status: 400,
      jsonBody: { error: 'templateId and availableSprintDays are required.' },
    };
  }

  try {
    const output = runEstimation({
      templateId: body.templateId,
      sprintContext: {
        availableSprintDays: body.availableSprintDays,
        sprintName: body.sprintName,
      },
      multiplierOverrides: body.multiplierOverrides,
    });

    return {
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      jsonBody: {
        template: {
          id: output.template.id,
          name: output.template.name,
          description: output.template.description,
          totalBaselineDays: output.template.totalBaselineDays,
        },
        estimate: {
          totalDays: output.estimate.totalDays,
          activities: output.estimate.activities.map((a) => ({
            id: a.id,
            name: a.name,
            category: a.category,
            priority: a.priority,
            baselineDays: a.baselineDays,
            multiplier: a.multiplier,
            adjustedDays: a.adjustedDays,
          })),
        },
        compression: output.compression,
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
        formatted: output.formatted,
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { status: 400, jsonBody: { error: message } };
  }
}

app.http('estimate', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'estimate',
  handler,
});
