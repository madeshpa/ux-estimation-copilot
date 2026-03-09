import { ActivityBlock } from '../types';

/**
 * Default activity blocks for a UX Design workstream.
 * All multipliers start at 1.0 — adjust per feature complexity.
 *
 * Typical full-design sprint: ~14 baseline days.
 */
export const uxDesignTemplate: ActivityBlock[] = [
  {
    id: 'ux-design-01',
    name: 'Discovery & Kick-off',
    category: 'design',
    priority: 'critical',
    baselineDays: 1,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-02',
    name: 'Requirements Analysis',
    category: 'design',
    priority: 'high',
    baselineDays: 1,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-03',
    name: 'Low-Fidelity Wireframes',
    category: 'design',
    priority: 'high',
    baselineDays: 2,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-04',
    name: 'Mid-Fidelity Prototype',
    category: 'design',
    priority: 'high',
    baselineDays: 3,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-05',
    name: 'Design Review & Iteration',
    category: 'design',
    priority: 'high',
    baselineDays: 2,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-06',
    name: 'High-Fidelity Design',
    category: 'design',
    priority: 'medium',
    baselineDays: 3,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-07',
    name: 'Accessibility Review',
    category: 'validation',
    priority: 'medium',
    baselineDays: 1,
    multiplier: 1.0,
  },
  {
    id: 'ux-design-08',
    name: 'Design Handoff & Redlines',
    category: 'handoff',
    priority: 'high',
    baselineDays: 1,
    multiplier: 1.0,
  },
];
