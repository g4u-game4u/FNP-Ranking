import React, { useMemo, useRef, useState } from 'react';
import { ChickenSprite } from './ChickenSprite';
import type { ChickenMap } from './chickenAssignment';
import { Movement } from './Movement';
import { BarChartIcon, ExpandIcon, SearchIcon, ShrinkIcon } from './icons';
import { formatPoints, rankClass, toPeriodLabel, type RaceEntry } from './model';
import { useFullscreen } from './useFullscreen';

type SortKey = 'position' | 'name' | 'points' | 'movement';
type SortDir = 'asc' | 'desc';

const SORT_LABELS: Record<SortKey, string> = {
  position: 'Posição',
  name: 'Nome',
  points: 'Pontos',
  movement: 'Movimento',
};

const DEFAULT_DIR: Record<SortKey, SortDir> = {
  position: 'asc',
  name: 'asc',
  points: 'desc',
  movement: 'desc',
};

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');

interface StandingsTableProps {
  entries: RaceEntry[];
  chickens: ChickenMap;
  title: string;
}

export const StandingsTable: React.FC<StandingsTableProps> = ({ entries, chickens, title }) => {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('position');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const cardRef = useRef<HTMLElement>(null);
  const { active: isFullscreen, toggle: toggleFullscreen } = useFullscreen(cardRef);

  const rows = useMemo(() => {
    const q = normalize(query.trim());
    const filtered = q ? entries.filter((e) => normalize(e.name).includes(q)) : entries;
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case 'name':
          return dir * a.name.localeCompare(b.name, 'pt-BR');
        case 'points':
          return dir * (a.points - b.points) || a.position - b.position;
        case 'movement':
          return dir * (a.movement - b.movement) || a.position - b.position;
        default:
          return dir * (a.position - b.position);
      }
    });
  }, [entries, query, sortKey, sortDir]);

  const chooseSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(DEFAULT_DIR[key]);
    }
  };

  const arrow = (key: SortKey) => (sortKey === key ? (sortDir === 'asc' ? '▲' : '▼') : '▴▾');
  const ariaSort = (key: SortKey) =>
    sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <section ref={cardRef} className={`fnp-card fnp-standings${isFullscreen ? ' fnp-standings--full' : ''}`}>
      <header className="fnp-standings-head">
        <BarChartIcon size={34} className="fnp-standings-icon" />
        <div className="fnp-standings-title">
          <h2>Classificação completa</h2>
          <p>
            Ranking {toPeriodLabel(title)} · {entries.length} jogador{entries.length === 1 ? '' : 'es'}
          </p>
        </div>
        <label className="fnp-search">
          <SearchIcon size={18} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar jogadores..."
            aria-label="Buscar jogadores"
          />
        </label>
        <button type="button" className="fnp-btn" onClick={toggleFullscreen}>
          {isFullscreen ? <ShrinkIcon size={16} /> : <ExpandIcon size={16} />}
          {isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
        </button>
        <label className="fnp-select">
          <span>Ordenar por:</span>
          <select
            value={sortKey}
            onChange={(e) => {
              const key = e.target.value as SortKey;
              setSortKey(key);
              setSortDir(DEFAULT_DIR[key]);
            }}
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="fnp-table-wrap">
        <table className="fnp-table">
          <thead>
            <tr>
              <th aria-sort={ariaSort('position')} className="fnp-col-pos">
                <button type="button" onClick={() => chooseSort('position')}>
                  Pos. <i>{arrow('position')}</i>
                </button>
              </th>
              <th className="fnp-col-icon">Ícone</th>
              <th aria-sort={ariaSort('name')} className="fnp-col-name">
                <button type="button" onClick={() => chooseSort('name')}>
                  Nome do jogador <i>{arrow('name')}</i>
                </button>
              </th>
              <th aria-sort={ariaSort('points')} className="fnp-col-points">
                <button type="button" onClick={() => chooseSort('points')}>
                  Pontos <i>{arrow('points')}</i>
                </button>
              </th>
              <th aria-sort={ariaSort('movement')} className="fnp-col-move">
                <button type="button" onClick={() => chooseSort('movement')}>
                  Movimento <i>{arrow('movement')}</i>
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry) => {
              const look = chickens[entry.id];
              return (
                <tr key={entry.id}>
                  <td className="fnp-col-pos">
                    <span className={`fnp-rank ${rankClass(entry.position)}`}>{entry.position}</span>
                  </td>
                  <td className="fnp-col-icon">
                    {look && (
                      <ChickenSprite chicken={look.chicken} headgear={look.headgear} size={40} animated={false} />
                    )}
                  </td>
                  <td className="fnp-col-name">{entry.displayName}</td>
                  <td className="fnp-col-points">{formatPoints(entry.points)}</td>
                  <td className="fnp-col-move">
                    <Movement value={entry.movement} />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="fnp-table-empty">
                  {entries.length === 0 ? 'Nenhum jogador no ranking ainda' : 'Nenhum jogador encontrado'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
