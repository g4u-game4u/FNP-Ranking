import type { Player } from '../types';

export interface RaceEntry {
  id: string;
  name: string;
  displayName: string;
  points: number;
  position: number;
  /** Positivo: subiu no ranking. Negativo: caiu. Zero: sem mudança ou sem histórico. */
  movement: number;
}

export interface DailyGoal {
  current: number;
  target: number;
  goalMet: boolean;
}

export const TRACK_LANES = 5;

export function toDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleUpperCase('pt-BR');
}

export function toRaceEntries(players: Player[]): RaceEntry[] {
  return [...players]
    .sort((a, b) => a.position - b.position)
    .map((p) => {
      const hasHistory = typeof p.previous_position === 'number' && p.previous_position > 0;
      return {
        id: p._id,
        name: p.name,
        displayName: toDisplayName(p.name),
        points: p.total,
        position: p.position,
        movement: hasHistory ? (p.previous_position as number) - p.position : 0,
      };
    });
}

/** "Ranking Dezembro 2026" -> "Dezembro 2026" */
export function toPeriodLabel(title: string | undefined | null): string {
  if (!title) return '';
  return title.replace(/^ranking\s+/i, '').trim();
}

const integerFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export const formatPoints = (value: number) => integerFormat.format(value);
export const formatAmount = (value: number) => decimalFormat.format(value);

export const rankClass = (position: number) =>
  position === 1 ? 'fnp-rank--gold' : position === 2 ? 'fnp-rank--silver' : position === 3 ? 'fnp-rank--bronze' : 'fnp-rank--base';
