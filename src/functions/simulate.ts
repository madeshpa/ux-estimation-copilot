import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { loadTemplate, simulateScenarios } from '../index';

interface SimulateRequestBody {
  templateId: string;
  availableSprintDays: number;
  sprintName?: string;
}

async function handler(
  req: HttpRequest,
  _ctx: InvocationContext
): Promise<HttpResponseInit> {
  let body: SimulateRequestBody;

  try {
    body = (await req.json()) as SimulateRequestBody;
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
    const template = loadTemplate(body.templateId);
    const scenarios = simulateScenarios(template.activities, {
      availableSprintDays: body.availableSprintDays,
      sprintName: body.sprintName,
    });

    return {
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      jsonBody: {
        templateId: body.templateId,
        availableSprintDays: body.availableSprintDays,
        scenarios: scenarios.map((s) => ({
          name: s.name,
          description: s.description,
          totalDays: s.estimateResult.totalDays,
          compressionRatio: s.compressionAnalysis.compressionRatio,
          riskLevel: s.compressionAnalysis.riskLevel,
          message: s.compressionAnalysis.message,
        })),
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { status: 400, jsonBody: { error: message } };
  }
}

app.http('simulate', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'simulate',
  handler,
});
