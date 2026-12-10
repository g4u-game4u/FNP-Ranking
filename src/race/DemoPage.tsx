import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Player } from '../types';
import { RaceDashboard } from './RaceDashboard';

/**
 * Página oculta em /demo. Usa dados fictícios, não consulta o banco e não
 * aparece em nenhum menu. Serve para testar e apresentar o visual.
 */

const NAMES = [
  'Amanda Santos Braga',
  'Gean de Carvalho Pereira',
  'Patricia Nunes Silva',
  'Gustavo Ferreira da Silva',
  'Mariana Lopes Duarte',
  'Rafael Almeida Costa',
  'Juliana Rocha Mendes',
  'Bruno Carvalho Lima',
];

const INITIAL_POINTS = [19719, 15775, 11174, 7230, 6120, 4890, 3200, 1500];

const MAX_PLAYERS = NAMES.length;

function rank(points: number[], count: number, previous: Player[] | null): Player[] {
  const rows = NAMES.slice(0, count).map((name, i) => ({ id: `demo-${i + 1}`, name, total: points[i] }));
  rows.sort((a, b) => b.total - a.total);
  const before = new Map((previous ?? []).map((p) => [p._id, p.position]));
  return rows.map((row, index) => ({
    _id: row.id,
    player: row.id,
    name: row.name,
    total: row.total,
    position: index + 1,
    previous_position: before.get(row.id) ?? index + 1,
  }));
}

export const DemoPage: React.FC = () => {
  const [count, setCount] = useState(4);
  const [points, setPoints] = useState<number[]>(INITIAL_POINTS);
  const [players, setPlayers] = useState<Player[]>(() => rank(INITIAL_POINTS, 4, null));
  const [goalCurrent, setGoalCurrent] = useState(4200);
  const [goalTarget, setGoalTarget] = useState(6600);
  const [auto, setAuto] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const apply = useCallback((nextPoints: number[], nextCount: number) => {
    setPoints(nextPoints);
    setCount(nextCount);
    setPlayers((prev) => rank(nextPoints, nextCount, prev));
  }, []);

  const bump = useCallback(
    (index: number, delta: number) => {
      const next = points.map((p, i) => (i === index ? Math.max(0, p + delta) : p));
      apply(next, count);
    },
    [points, count, apply]
  );

  const shuffle = useCallback(() => {
    const next = points.map((p) => Math.max(0, p + Math.round((Math.random() - 0.4) * 4000)));
    apply(next, count);
  }, [points, count, apply]);

  const reset = useCallback(() => {
    setGoalCurrent(4200);
    setGoalTarget(6600);
    setAuto(false);
    setPoints(INITIAL_POINTS);
    setCount(4);
    setPlayers(rank(INITIAL_POINTS, 4, null));
  }, []);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      setPoints((prev) => {
        const next = prev.map((p) => p + Math.round(Math.random() * 900));
        setPlayers((old) => rank(next, count, old));
        return next;
      });
    }, 3000);
    return () => clearInterval(id);
  }, [auto, count]);

  const dailyGoal = useMemo(
    () => ({ current: goalCurrent, target: goalTarget, goalMet: goalCurrent >= goalTarget }),
    [goalCurrent, goalTarget]
  );

  return (
    <RaceDashboard
      players={players}
      title="Ranking Dezembro 2026"
      dailyGoal={dailyGoal}
      connected
      lastUpdated={Date.now()}
      demo
    >
      <div className="fnp-demo">
        <button type="button" className="fnp-btn fnp-demo-toggle" onClick={() => setPanelOpen((v) => !v)}>
          {panelOpen ? 'Fechar controles' : 'Controles do demo'}
        </button>
        {panelOpen && (
          <div className="fnp-card fnp-demo-panel">
            <h3>Modo demo</h3>
            <p>Dados fictícios. Nada é enviado ao banco.</p>

            <label className="fnp-demo-row">
              Jogadores: <b>{count}</b>
              <input
                type="range"
                min={1}
                max={MAX_PLAYERS}
                value={count}
                onChange={(e) => apply(points, Number(e.target.value))}
              />
            </label>

            <div className="fnp-demo-actions">
              <button type="button" className="fnp-btn" onClick={shuffle}>
                Embaralhar pontos
              </button>
              <button type="button" className="fnp-btn" onClick={() => setAuto((v) => !v)}>
                {auto ? 'Parar simulação' : 'Simular corrida'}
              </button>
              <button type="button" className="fnp-btn" onClick={reset}>
                Reiniciar
              </button>
            </div>

            <label className="fnp-demo-row">
              Meta do dia: <b>{goalCurrent.toLocaleString('pt-BR')}</b> / {goalTarget.toLocaleString('pt-BR')}
              <input
                type="range"
                min={0}
                max={goalTarget * 1.5}
                step={50}
                value={goalCurrent}
                onChange={(e) => setGoalCurrent(Number(e.target.value))}
              />
            </label>

            <ul className="fnp-demo-players">
              {players.map((p) => {
                const index = Number(p._id.replace('demo-', '')) - 1;
                return (
                  <li key={p._id}>
                    <span>
                      {p.position}º {p.name.split(' ')[0]}
                    </span>
                    <button type="button" onClick={() => bump(index, -1500)} aria-label={`Tirar pontos de ${p.name}`}>
                      −1.500
                    </button>
                    <button type="button" onClick={() => bump(index, 1500)} aria-label={`Dar pontos a ${p.name}`}>
                      +1.500
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </RaceDashboard>
  );
};

export default DemoPage;
