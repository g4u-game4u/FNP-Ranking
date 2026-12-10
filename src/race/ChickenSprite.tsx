import React, { useSyncExternalStore } from 'react';
import {
  FRAME_COUNT,
  FRAME_DURATION_MS,
  FRAME_OFFSETS,
  SPRITE_CANVAS,
  getChickenFrames,
  getHeadgearUrl,
} from './assets';

// Relógio único compartilhado por todos os sprites: um só setInterval,
// que só existe enquanto houver ao menos um sprite na tela.
let tick = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(() => {
      tick = (tick + 1) % 1_000_000;
      listeners.forEach((l) => l());
    }, FRAME_DURATION_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getTick = () => tick;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

interface ChickenSpriteProps {
  chicken: string;
  headgear: string;
  /** Lado do sprite em pixels. O quadro de origem tem 256 px. */
  size: number;
  /** Defasagem de quadros, para os frangos não correrem em uníssono. */
  phase?: number;
  /** Quando false, o frango fica parado no primeiro quadro. */
  animated?: boolean;
  className?: string;
}

export const ChickenSprite: React.FC<ChickenSpriteProps> = React.memo(
  ({ chicken, headgear, size, phase = 0, animated = true, className }) => {
    const currentTick = useSyncExternalStore(subscribe, getTick, getTick);
    const frames = getChickenFrames(chicken);
    const headgearUrl = getHeadgearUrl(headgear);
    const moving = animated && !prefersReducedMotion();
    const frameIndex = moving ? (currentTick + phase) % FRAME_COUNT : 0;
    const scale = size / SPRITE_CANVAS;
    const offset = FRAME_OFFSETS[frameIndex] ?? { x: 0, y: 0 };

    return (
      <div
        className={className}
        style={{ position: 'relative', width: size, height: size }}
        aria-hidden="true"
      >
        {frames.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            draggable={false}
            width={size}
            height={size}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: i === frameIndex ? 1 : 0,
              pointerEvents: 'none',
            }}
          />
        ))}
        {headgearUrl && (
          <img
            src={headgearUrl}
            alt=""
            draggable={false}
            width={size}
            height={size}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate(${offset.x * scale}px, ${offset.y * scale}px)`,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    );
  }
);

ChickenSprite.displayName = 'ChickenSprite';
