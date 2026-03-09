// Shared types for the UX Estimation Engine.
// All calculations are deterministic — AI must not generate math results.

export type ActivityCategory = 'design' | 'research' | 'validation' | 'handoff';

export type RiskLevel = 'healthy' | 'moderate' | 'severe';

export type ActivityPriority = 'critical' | 'high' | 'medium' | 'low';

export interface ActivityBlock {
  id: string;
  name: string;
  category: ActivityCategory;
  priority: ActivityPriority;
  /** Raw effort before multiplier is applied. */
  baselineDays: number;
  /** Complexity/context factor applied to baselineDays. Default: 1.0 */
  multiplier: number;
}

export interface AdjustedActivity extends ActivityBlock {
  /** baselineDays × multiplier, rounded to 1 decimal. */
  adjustedDays: number;
}

export interface EstimateResult {
  activities: AdjustedActivity[];
  /** Sum of all adjustedDays, rounded to 1 decimal. */
  totalDays: number;
}

export interface SprintContext {
  /** Working days available for UX in this sprint. */
  availableSprintDays: number;
  sprintName?: string;
}

export interface CompressionAnalysis {
  /** totalUXDays / availableSprintDays, rounded to 2 decimals. */
  compressionRatio: number;
  /** <1.0 healthy | 1.0–1.2 moderate | >1.2 severe */
  riskLevel: RiskLevel;
  totalUXDays: number;
  availableSprintDays: number;
  message: string;
}

export interface ScopeRecommendation {
  originalActivities: ActivityBlock[];
  recommendedActivities: ActivityBlock[];
  deferredActivities: ActivityBlock[];
  projectedTotalDays: number;
  projectedCompressionRatio: number;
  rationale: string[];
  /** True when the designer provided an explicit override list. */
  overriddenByUser: boolean;
}

export interface SimulationScenario {
  name: string;
  description: string;
  activities: ActivityBlock[];
  estimateResult: EstimateResult;
  compressionAnalysis: CompressionAnalysis;
}

export interface NegotiationSummary {
  currentState: CompressionAnalysis;
  scenarios: SimulationScenario[];
  recommendation: string;
  generatedAt: string;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  version: string;
  /** Grouping for UI organisation: 'design' | 'research' | 'custom' */
  group?: string;
  totalBaselineDays: number;
  activities: ActivityBlock[];
}
