import React, { useEffect, useRef, useState } from 'react';
import { SCENE } from './assets';
import { ChickenSprite } from './ChickenSprite';
import type { ChickenMap } from './chickenAssignment';
import { FlagIcon } from './icons';
import { TRACK_LANES, formatPoints, type RaceEntry } from './model';

interface RaceTrackProps {
  entries: RaceEntry[];
  chickens: ChickenMap;
}

const ordinal = (n: number) => `${n}º`;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(960);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth || 960);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((items) => {
      const w = items[0]?.contentRect.width;
      if (w) setWidth(Math.round(w));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

const Flag: React.FC<{ left: string; top: number }> = ({ left, top }) => (
  <svg className="fnp-flag" style={{ left, top }} width="34" height="58" viewBox="0 0 34 58" aria-hidden="true">
    <rect x="2" y="2" width="3" height="56" rx="1.5" fill="#c9d4ff" />
    <path d="M5 4h26l-6 9 6 9H5z" fill="#7c4dff" stroke="#f1ecff" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="16" cy="13" r="4" fill="#f1ecff" />
  </svg>
);

export const RaceTrack: React.FC<RaceTrackProps> = ({ entries, chickens }) => {
  const { ref, width } = useWidth<HTMLDivElement>();
  const lanes = entries.slice(0, TRACK_LANES);
  const leaderPoints = lanes.reduce((max, e) => Math.max(max, e.points), 0);
  const compact = width < 640;

  const laneHeight = Math.max(46, Math.min(86, Math.round(width * 0.075)));
  const spriteSize = Math.round(laneHeight * 1.55);
  const sceneTop = Math.round(laneHeight * 2.5);

  return (
    <div
      ref={ref}
      className={`fnp-scene${compact ? ' fnp-scene--compact' : ''}`}
      style={
        {
          '--lane-h': `${laneHeight}px`,
          '--scene-top': `${sceneTop}px`,
          '--sprite': `${spriteSize}px`,
        } as React.CSSProperties
      }
    >
      <div className="fnp-sky" aria-hidden="true">
        <span className="fnp-cloud fnp-cloud--a" />
        <span className="fnp-cloud fnp-cloud--b" />
      </div>
      <div className="fnp-hills" style={{ backgroundImage: `url(${SCENE.hills})` }} aria-hidden="true" />
      <div className="fnp-stands" style={{ backgroundImage: `url(${SCENE.stands})` }} aria-hidden="true" />
      <Flag left="31%" top={Math.round(sceneTop * 0.22)} />
      <Flag left="50%" top={Math.round(sceneTop * 0.3)} />

      <div className="fnp-rail" aria-hidden="true" />

      <div className="fnp-lanes">
        {lanes.map((entry, index) => {
          const look = chickens[entry.id];
          const ratio = leaderPoints > 0 ? Math.min(entry.points / leaderPoints, 1) : 0;
          return (
            <div className="fnp-lane" key={entry.id}>
              <div
                className="fnp-lane-arrows"
                style={{ backgroundImage: `url(${SCENE.arrows})` }}
                aria-hidden="true"
              />
              <div className="fnp-lane-label">
                <span className="fnp-lane-rank">{ordinal(entry.position)}</span>
                {look && (
                  <ChickenSprite
                    chicken={look.chicken}
                    headgear={look.headgear}
                    size={Math.round(laneHeight * 0.85)}
                    animated={false}
                    className="fnp-lane-avatar"
                  />
                )}
                <span className="fnp-lane-info">
                  <span className="fnp-lane-name">{entry.displayName.split(' ')[0]}</span>
                  <span className="fnp-lane-points">{formatPoints(entry.points)} pts</span>
                </span>
              </div>
              <div className="fnp-runway">
                <div
                  className="fnp-runner"
                  style={{ left: `calc((100% - ${spriteSize}px) * ${ratio})` }}
                  title={`${entry.displayName} · ${formatPoints(entry.points)} pts`}
                >
                  <span className="fnp-dust" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  {look && (
                    <ChickenSprite
                      chicken={look.chicken}
                      headgear={look.headgear}
                      size={spriteSize}
                      phase={index}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {lanes.length === 0 && <div className="fnp-lanes-empty">Nenhum jogador no ranking ainda</div>}
      </div>

      <div className="fnp-finish" aria-hidden="true">
        <div className="fnp-finish-arch">
          <FlagIcon size={22} />
        </div>
        <div className="fnp-finish-pole" />
      </div>

      <div className="fnp-foliage" style={{ backgroundImage: `url(${SCENE.foliage})` }} aria-hidden="true" />
    </div>
  );
};
