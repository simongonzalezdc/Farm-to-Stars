import type { PresentedEvent } from '../decisions/engine';
import { loadScenario, type ScenarioDefinition } from '../scenario/loader';
import { createInitialState, type GameState } from './gameState';

const SAVE_KEY = 'f2s:pivot-save:v1';
const phases = ['homestead', 'township', 'nation', 'stellar'];

export function ending(scenario: ScenarioDefinition, state: GameState) {
  if (state.population <= 0) return 'Defeat';
  const won = scenario.victory.length > 0 && scenario.victory.every(goal => {
    if (phases.indexOf(state.phase) < phases.indexOf(goal.phase)) return false;
    switch (goal.type) {
      case 'population': return state.population >= Number(goal.target);
      case 'building': return state.unlockedBuildings.includes(String(goal.target));
      case 'research': return state.unlockedTechnologies.includes(String(goal.target));
      case 'diplomatic': return state.phaseProgress.nation.treatiesSigned.includes(String(goal.target));
    }
  });
  return won ? 'Victory' : null;
}

export interface Session { state: GameState; event: PresentedEvent | null }

export function saveSession(session: Session) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(session));
}

function matchesShape(value: unknown, sample: unknown): boolean {
  if (Array.isArray(sample)) return Array.isArray(value);
  if (sample && typeof sample === 'object') {
    return !!value && typeof value === 'object' && Object.entries(sample).every(([key, child]) =>
      matchesShape((value as Record<string, unknown>)[key], child));
  }
  return typeof value === typeof sample && (typeof value !== 'number' || Number.isFinite(value));
}

export function loadSession(): Session | null {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    const state = saved?.state;
    const scenario = loadScenario(state?.scenarioId);
    if (!scenario || state.civilization !== scenario.civilization || !phases.includes(state.phase)) return null;
    if (!matchesShape(state, createInitialState(scenario.id, scenario.civilization, {}, 0))) return null;
    if (!state.decisions.every((record: unknown) => matchesShape(record, { week: 0, decisionId: '', choiceId: '', outcome: '' }))) return null;
    const event = saved.event;
    if (ending(scenario, state)) return { state, event: null };
    if (!matchesShape(event, { id: '', title: '', narrative: '', choices: [] }) || !event.choices.length ||
        !event.choices.every((choice: unknown) => matchesShape(choice, { id: '', text: '' }))) return null;
    return { state, event };
  } catch { return null; }
}
