import type { Agent } from '../types/agent';

export const dummyAgents: Agent[] = [
  {
    id: '1',
    name: 'Research Agent',
    role: 'Gathers and synthesizes information',
    description: 'Searches sources and summarizes findings',
    x: 80,
    y: 120,
  },
  {
    id: '2',
    name: 'Writer Agent',
    role: 'Drafts and edits content',
    description: 'Creates copy, articles, and documentation',
    x: 320,
    y: 80,
  },
  {
    id: '3',
    name: 'Code Agent',
    role: 'Generates and reviews code',
    description: 'Implements features, fixes bugs, writes tests',
    x: 560,
    y: 140,
  },
  {
    id: '4',
    name: 'Review Agent',
    role: 'Validates outputs and quality',
    description: 'Checks logic, style, and completeness',
    x: 200,
    y: 280,
  },
  {
    id: '5',
    name: 'Orchestrator Agent',
    role: 'Coordinates workflow between agents',
    description: 'Routes tasks and aggregates results',
    x: 420,
    y: 300,
  },
];
