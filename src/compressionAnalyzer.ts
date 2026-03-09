import { CompressionAnalysis, RiskLevel } from './types';

/**
 * Determines risk level from a compression ratio.
 *
 * <1.0  → healthy   (UX work fits the sprint)
 * 1.0–1.2 → moderate (sprint is tight)
 * >1.2  → severe    (work cannot fit; scope adjustment required)
 */
export function getRiskLevel(ratio: number): RiskLevel {
  if (ratio < 1.0) return 'healthy';
  if (ratio <= 1.2) return 'moderate';
  return 'severe';
}

function buildMessage(riskLevel: RiskLevel, ratio: number): string {
  const r = ratio.toFixed(2);
  switch (riskLevel) {
    case 'healthy':
      return `Compression ratio ${r}: UX work fits within the sprint.`;
    case 'moderate':
      return `Compression ratio ${r}: Sprint is tight. Review scope with PM before committing.`;
    case 'severe':
      return `Compression ratio ${r}: UX work cannot fit this sprint. Scope adjustment required.`;
  }
}

/**
 * Analyzes sprint compression for a given UX workload.
 *
 * compressionRatio = totalUXDays / availableSprintDays
 */
export function analyzeCompression(
  totalUXDays: number,
  availableSprintDays: number
): CompressionAnalysis {
  if (availableSprintDays <= 0) {
    throw new Error('availableSprintDays must be greater than 0.');
  }

  const compressionRatio =
    Math.round((totalUXDays / availableSprintDays) * 100) / 100;
  const riskLevel = getRiskLevel(compressionRatio);

  return {
    compressionRatio,
    riskLevel,
    totalUXDays,
    availableSprintDays,
    message: buildMessage(riskLevel, compressionRatio),
  };
}
