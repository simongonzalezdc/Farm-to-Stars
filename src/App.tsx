import { useState } from 'react';
import { createConfiguredAIProvider, getMinimaxApiKey } from './ai';
import { createDecisionEngine } from './game/decisions/engine';
import { getOfficialScenarios, loadScenario } from './game/scenario/loader';
import { createInitialState, type GameState } from './game/state/gameState';
import { ending, loadSession, saveSession, type Session } from './game/state/session';
import { ScenarioSelect } from './ui/ScenarioSelect';
import { GameScreen } from './ui/GameScreen';
import './App.css';

export function App() {
  const [saved, setSaved] = useState(loadSession);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const scenario = session && loadScenario(session.state.scenarioId);
  const result = session && scenario && ending(scenario, session.state);

  async function play(state: GameState, choiceId?: string) {
    const selected = loadScenario(state.scenarioId);
    if (!selected || loading) return;
    setError(null);
    setLoading(true);
    try {
      const engine = createDecisionEngine(createConfiguredAIProvider());
      const next = choiceId && session?.event
        ? (await engine.makeChoice(selected, state, session.event.id, choiceId)).newState
        : state;
      const event = ending(selected, next) ? null : await engine.presentEvent(selected, next);
      const checkpoint = { state: next, event };
      setSession(checkpoint);
      setSaved(checkpoint);
      try {
        saveSession(checkpoint);
        setWarning(null);
      } catch { setWarning('Browser storage is unavailable. Progress will be lost on reload.'); }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the next turn.');
    } finally { setLoading(false); }
  }

  function menu() { if (!loading) { setError(null); setSession(null); } }

  return <div className="app" aria-busy={loading}>
    {warning && <p role="status">{warning}</p>}
    {!session && <>
      <p>{getMinimaxApiKey() ? 'MiniMax mode' : 'Offline demo — no API key needed.'} Progress saves after each turn.</p>
      {saved && <button disabled={loading} onClick={() => { setError(null); setSession(saved); }}>Resume saved game</button>}
      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading scenario…</p> : <ScenarioSelect scenarios={getOfficialScenarios()} onSelect={id => {
        const selected = loadScenario(id);
        if (selected) void play(createInitialState(id, selected.civilization, selected.startingResources, selected.startingPopulation));
      }} />}
    </>}
    {session && scenario && (result ? <section>
      <h1>{result}</h1>
      <p>{result === 'Victory' ? `You completed the goals for ${scenario.name}.` : 'No settlers remain.'}</p>
      <button onClick={menu}>Return to menu</button>
    </section> : <GameScreen scenario={scenario} gameState={session.state} currentEvent={session.event}
      loading={loading} error={error} onChoice={id => void play(session.state, id)} onReturn={menu} />)}
  </div>;
}
