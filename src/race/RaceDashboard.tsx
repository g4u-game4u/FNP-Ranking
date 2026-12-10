import React, { useMemo, useRef } from 'react';
import type { Player } from '../types';
import { ChickenSprite } from './ChickenSprite';
import { GoalBar } from './GoalBar';
import { HighlightsPanel } from './HighlightsPanel';
import { RaceTrack } from './RaceTrack';
import { StandingsTable } from './StandingsTable';
import { ExpandIcon, ShrinkIcon, TrophyIcon, UsersIcon } from './icons';
import { formatPoints, toPeriodLabel, toRaceEntries, type DailyGoal } from './model';
import { usePlayerChickens } from './usePlayerChickens';
import { useFullscreen } from './useFullscreen';
import './race.css';

interface RaceDashboardProps {
  players: Player[];
  /** Título do ranking, ex.: "Ranking Dezembro 2026". */
  title: string;
  dailyGoal: DailyGoal;
  connected?: boolean;
  lastUpdated?: string | number | null;
  /** No modo demo, os frangos são atribuídos localmente e o banco não é consultado. */
  demo?: boolean;
  children?: React.ReactNode;
}

export const RaceDashboard: React.FC<RaceDashboardProps> = ({
  players,
  title,
  dailyGoal,
  connected = true,
  lastUpdated,
  demo = false,
  children,
}) => {
  const entries = useMemo(() => toRaceEntries(players), [players]);
  const playerIds = useMemo(() => entries.map((e) => e.id), [entries]);
  const chickens = usePlayerChickens(playerIds, { demo });
  const leaderPoints = entries[0]?.points ?? 0;

  const raceRef = useRef<HTMLElement>(null);
  const { active: raceFullscreen, toggle: toggleRaceFullscreen } = useFullscreen(raceRef);

  const logoLook = chickens[entries[0]?.id ?? ''];

  return (
    <div className="fnp-app">
      <div className="fnp-page">
        <header className="fnp-topbar">
          <div className="fnp-brand">
            {logoLook ? (
              <ChickenSprite chicken={logoLook.chicken} headgear={logoLook.headgear} size={46} animated={false} />
            ) : (
              <span className="fnp-brand-fallback" aria-hidden="true" />
            )}
            <h1>Game FNP</h1>
          </div>
          <span className={`fnp-status${connected ? '' : ' fnp-status--off'}`}>
            <i aria-hidden="true" />
            {connected ? 'Conectado' : 'Sem conexão'}
          </span>
          {lastUpdated && (
            <span className="fnp-updated">
              Atualizado: {new Date(lastUpdated).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </header>

        <div className="fnp-hero">
          <section
            ref={raceRef}
            className={`fnp-card fnp-race${raceFullscreen ? ' fnp-race--full' : ''}`}
            aria-label="Corrida dos Frangos"
          >
            <header className="fnp-race-head">
              <h2>Corrida dos Frangos</h2>
              <span className="fnp-race-period">{toPeriodLabel(title)}</span>
              <span className="fnp-chip">
                <UsersIcon size={16} /> {entries.length} jogador{entries.length === 1 ? '' : 'es'}
              </span>
              <span className="fnp-chip fnp-chip--gold">
                <TrophyIcon size={16} /> {formatPoints(leaderPoints)} pts do líder
              </span>
              <button type="button" className="fnp-btn fnp-btn--ghost" onClick={toggleRaceFullscreen}>
                {raceFullscreen ? <ShrinkIcon size={16} /> : <ExpandIcon size={16} />}
                {raceFullscreen ? 'Sair' : 'Tela cheia'}
              </button>
            </header>
            <RaceTrack entries={entries} chickens={chickens} />
          </section>

          <HighlightsPanel entries={entries} chickens={chickens} title={title} />
        </div>

        <GoalBar {...dailyGoal} />

        <StandingsTable entries={entries} chickens={chickens} title={title} />

        {children}
      </div>
    </div>
  );
};
