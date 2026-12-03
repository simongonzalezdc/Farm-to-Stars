import type { AIProvider } from './types';

export const demoProvider: AIProvider = {
  async generateEvent({ scenario, phase }) {
    const project = scenario.victory.find(goal => goal.phase === phase && typeof goal.target === 'string');
    return {
      title: 'The settlement council',
      narrative: 'Families gather to plan the coming week. Where should the settlement put its efforts?',
      choices: [
        { id: 'settle', text: 'Welcome ten new settlers' },
        ...(project ? [{ id: 'project', text: `Complete the ${String(project.target).replace(/_/g, ' ')}` }] : []),
        { id: 'depart', text: 'Lead the families away (end settlement)' },
      ],
    };
  },
  async resolveDecision(decision, { scenario, phase, population }) {
    const choice = decision.choices[0].id;
    return {
      narrative: choice === 'depart' ? 'The families leave together.' : choice === 'settle' ? 'New families arrive.' : 'The project is complete.',
      populationChange: choice === 'depart' ? -population : choice === 'settle' ? 10 : 0,
      resourceChanges: { food: 0, water: 0, stone: 0, wood: 0, research: 0, influence: 0, population: 0 },
      advancePhase: phase === 'homestead',
      unlocks: choice === 'project' ? scenario.victory.filter(goal => goal.phase === phase && typeof goal.target === 'string').map(goal => String(goal.target)) : [],
    };
  },
  async generateNarrative({ scenario, week }) { return `${scenario.name}, week ${week}`; },
};
