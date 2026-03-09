import * as fs from 'fs';
import * as path from 'path';
import { TemplateDefinition } from './types';

const TEMPLATES_DIR = path.resolve(__dirname, '../templates');

function templatePath(id: string): string {
  return path.join(TEMPLATES_DIR, `${id}.json`);
}

/**
 * Returns all template IDs found in the templates/ directory.
 */
export function listTemplateIds(): string[] {
  return fs
    .readdirSync(TEMPLATES_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace('.json', ''))
    .sort();
}

/**
 * Loads a single template by ID.
 * Throws if the ID does not match any file in templates/.
 */
export function loadTemplate(id: string): TemplateDefinition {
  const filePath = templatePath(id);

  if (!fs.existsSync(filePath)) {
    const available = listTemplateIds().join(', ');
    throw new Error(
      `Template "${id}" not found. Available templates: ${available}`
    );
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as TemplateDefinition;
}

/**
 * Loads all templates from the templates/ directory.
 */
export function listTemplates(): TemplateDefinition[] {
  return listTemplateIds().map(loadTemplate);
}
