import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { listTemplates } from '../index';

async function handler(
  _req: HttpRequest,
  _ctx: InvocationContext
): Promise<HttpResponseInit> {
  try {
    const templates = listTemplates().map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      totalBaselineDays: t.totalBaselineDays,
      activityCount: t.activities.length,
    }));

    return {
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      jsonBody: { templates },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { status: 500, jsonBody: { error: message } };
  }
}

app.http('templates', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'templates',
  handler,
});
