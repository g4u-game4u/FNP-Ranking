import { CHICKEN_IDS, HEADGEAR_IDS } from './assets';

export interface ChickenLook {
  chicken: string;
  headgear: string;
}

export type ChickenMap = Record<string, ChickenLook>;

const key = (look: ChickenLook) => `${look.chicken}|${look.headgear}`;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function allCombinations(): ChickenLook[] {
  const combos: ChickenLook[] = [];
  for (const chicken of CHICKEN_IDS) {
    for (const headgear of HEADGEAR_IDS) {
      combos.push({ chicken, headgear });
    }
  }
  return combos;
}

/**
 * Atribuição local e determinística, usada como reserva enquanto o banco
 * não tem a tabela `player_chickens` (ou se a chamada falhar), e no modo demo.
 *
 * Garante combinações diferentes entre os jogadores enquanto houver
 * combinações livres. Só repete quando todas já estiverem em uso.
 */
export function assignLooksLocally(playerIds: string[], existing: ChickenMap = {}): ChickenMap {
  const result: ChickenMap = { ...existing };
  const combos = allCombinations();
  if (combos.length === 0) return result;

  const usage = new Map<string, number>();
  for (const look of Object.values(result)) {
    usage.set(key(look), (usage.get(key(look)) ?? 0) + 1);
  }

  // Ordena por id para que o resultado não dependa da ordem do ranking.
  const missing = playerIds.filter((id) => !result[id]).sort();

  for (const id of missing) {
    const start = hash(id) % combos.length;
    let best: ChickenLook | null = null;
    let bestUse = Infinity;
    for (let i = 0; i < combos.length; i++) {
      const candidate = combos[(start + i) % combos.length];
      const use = usage.get(key(candidate)) ?? 0;
      if (use < bestUse) {
        best = candidate;
        bestUse = use;
        if (use === 0) break;
      }
    }
    if (best) {
      result[id] = best;
      usage.set(key(best), bestUse + 1);
    }
  }

  return result;
}
