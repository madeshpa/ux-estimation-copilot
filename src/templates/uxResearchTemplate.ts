import { ActivityBlock } from '../types';

/**
 * Default activity blocks for a UX Research workstream.
 * All multipliers start at 1.0 — adjust for study type and participant count.
 *
 * Typical full-research sprint: ~12 baseline days.
 */
export const uxResearchTemplate: ActivityBlock[] = [
  {
    id: 'ux-research-01',
    name: 'Research Planning',
    category: 'research',
    priority: 'critical',
    baselineDays: 1,
    multiplier: 1.0,
  },
  {
    id: 'ux-research-02',
    name: 'Participant Recruitment',
    category: 'research',
    priority: 'high',
    baselineDays: 2,
    multiplier: 1.0,
  },
  {
    id: 'ux-research-03',
    name: 'Study Materials Preparation',
    category: 'research',
    priority: 'high',
    baselineDays: 1,
    multiplier: 1.0,
  },
  {
    id: 'ux-research-04',
    name: 'Research Sessions',
    category: 'research',
    priority: 'critical',
    baselineDays: 3,
    multiplier: 1.0,
  },
  {
    id: 'ux-research-05',
    name: 'Data Analysis & Synthesis',
    category: 'research',
    priority: 'high',
    baselineDays: 2,
    multiplier: 1.0,
  },
  {
    id: 'ux-research-06',
    name: 'Research Report & Recommendations',
    category: 'research',
    priority: 'high',
    baselineDays: 2,
    multiplier: 1.0,
  },
  {
    id: 'ux-research-07',
    name: 'Stakeholder Readout',
    category: 'research',
    priority: 'medium',
    baselineDays: 1,
    multiplier: 1.0,
  },
];
