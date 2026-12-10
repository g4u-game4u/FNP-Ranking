import React from 'react';
import { ChickenSprite } from './ChickenSprite';
import type { ChickenMap } from './chickenAssignment';
import { Movement } from './Movement';
import { TrophyIcon } from './icons';
import { TRACK_LANES, formatPoints, rankClass, toPeriodLabel, type RaceEntry } from './model';

interface HighlightsPanelProps {
  entries: RaceEntry[];
  chickens: ChickenMap;
  title: string;
}

export const HighlightsPanel: React.FC<HighlightsPanelProps> = ({ entries, chickens, title }) => {
  const shown = entries.slice(0, TRACK_LANES);
  return (
    <aside className="fnp-card fnp-highlights" aria-label="Destaques">
      <header className="fnp-highlights-head">
        <TrophyIcon size={26} className="fnp-highlights-icon" />
        <h2>Destaques</h2>
      </header>
      <p className="fnp-highlights-sub">Ranking {toPeriodLabel(title)}</p>
      <p className="fnp-highlights-count">
        Mostrando top {shown.length} de {entries.length} jogadores
      </p>
      <ol className="fnp-highlights-list">
        {shown.map((entry) => {
          const look = chickens[entry.id];
          return (
            <li key={entry.id} className={`fnp-highlight${entry.position === 1 ? ' fnp-highlight--first' : ''}`}>
              <span className={`fnp-rank ${rankClass(entry.position)}`}>{entry.position}</span>
              {look && (
                <ChickenSprite chicken={look.chicken} headgear={look.headgear} size={54} animated={false} />
              )}
              <span className="fnp-highlight-info">
                <span className="fnp-highlight-name">{entry.displayName}</span>
                <span className="fnp-highlight-points">{formatPoints(entry.points)} pts</span>
              </span>
              <Movement value={entry.movement} />
            </li>
          );
        })}
      </ol>
    </aside>
  );
};
