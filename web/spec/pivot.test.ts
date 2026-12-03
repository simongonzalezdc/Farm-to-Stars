import { afterEach, expect, it, vi } from 'vitest';
import { createConfiguredAIProvider } from '../../src/ai';
import { createDecisionEngine } from '../../src/game/decisions/engine';
import { getOfficialScenarios } from '../../src/game/scenario/loader';
import { createInitialState } from '../../src/game/state/gameState';
import { ending, loadSession, saveSession } from '../../src/game/state/session';

afterEach(() => vi.unstubAllGlobals());

it.each(getOfficialScenarios())('plays $name through both endings without a key or network', async scenario => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) });
  const fetch = vi.fn(() => { throw new Error('Unexpected network call'); });
  vi.stubGlobal('fetch', fetch);
  const engine = createDecisionEngine(createConfiguredAIProvider());
  let state = createInitialState(scenario.id, scenario.civilization, scenario.startingResources, scenario.startingPopulation);
  const first = await engine.presentEvent(scenario, state);
  saveSession({ state, event: first });
  expect(loadSession()).toEqual({ state, event: first });
  const lost = await engine.makeChoice(scenario, state, first.id, 'depart');
  expect(ending(scenario, lost.newState)).toBe('Defeat');

  const target = Number(scenario.victory.find(goal => goal.type === 'population')?.target);
  for (let turn = 0; turn < 20 && !ending(scenario, state); turn++) {
    const event = await engine.presentEvent(scenario, state);
    const choice = state.population >= target && state.phase === 'township' ? 'project' : 'settle';
    expect(event.choices.map(option => option.id)).toContain(choice);
    state = (await engine.makeChoice(scenario, state, event.id, choice)).newState;
  }
  expect(ending(scenario, state)).toBe('Victory');
  saveSession({ state, event: null });
  expect(loadSession()).toEqual({ state, event: null });
  expect(fetch).not.toHaveBeenCalled();
});

it.each(['{', 'null', '{"state":{"scenarioId":"solar-awakening"}}'])('ignores a damaged save: %s', raw => {
  vi.stubGlobal('localStorage', { getItem: () => raw });
  expect(loadSession()).toBeNull();
});
