import { useEffect, useMemo, useRef, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CHICKEN_IDS, HEADGEAR_IDS } from './assets';
import { assignLooksLocally, type ChickenLook, type ChickenMap } from './chickenAssignment';

const CACHE_KEY = 'fnp.playerChickens.v1';
const RETRY_COOLDOWN_MS = 5 * 60 * 1000;
const MAX_FAILURES = 3;

let client: SupabaseClient | null = null;
function getClient(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

function isValidLook(look: ChickenLook | undefined): look is ChickenLook {
  return !!look && CHICKEN_IDS.includes(look.chicken) && HEADGEAR_IDS.includes(look.headgear);
}

function readCache(): ChickenMap {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ChickenMap;
    const clean: ChickenMap = {};
    for (const [id, look] of Object.entries(parsed)) {
      if (isValidLook(look)) clean[id] = look;
    }
    return clean;
  } catch {
    return {};
  }
}

function writeCache(map: ChickenMap) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {
    // armazenamento indisponível: segue sem cache
  }
}

interface ChickenRow {
  player_id: string;
  chicken: string;
  headgear: string;
}

/**
 * Devolve o frango + acessório de cada jogador.
 *
 * A atribuição definitiva é feita no banco (RPC `get_player_chickens`), que
 * registra uma combinação para cada jogador na primeira vez em que ele
 * aparece. Se o banco ainda não tiver a função, ou se a chamada falhar, usa
 * uma atribuição local determinística para a tela nunca ficar sem frangos.
 *
 * Em `demo`, nunca chama o banco.
 */
export function usePlayerChickens(playerIds: string[], options: { demo?: boolean } = {}): ChickenMap {
  const demo = options.demo === true;
  const idsKey = useMemo(() => [...playerIds].sort().join(','), [playerIds]);
  const [serverMap, setServerMap] = useState<ChickenMap>(() => (demo ? {} : readCache()));

  const failuresRef = useRef(0);
  const lastFailureRef = useRef(0);
  const inFlightRef = useRef(false);
  const requestedKeyRef = useRef('');

  useEffect(() => {
    if (demo || !idsKey) return;
    if (requestedKeyRef.current === idsKey) return; // já resolvido para este conjunto de jogadores
    if (inFlightRef.current) return;
    if (failuresRef.current >= MAX_FAILURES) return;
    if (failuresRef.current > 0 && Date.now() - lastFailureRef.current < RETRY_COOLDOWN_MS) return;

    const supabase = getClient();
    if (!supabase) return;

    let cancelled = false;
    inFlightRef.current = true;

    (async () => {
      try {
        const { data, error } = await supabase.rpc('get_player_chickens');
        if (error) throw error;
        if (cancelled) return;
        const next: ChickenMap = {};
        for (const row of (data ?? []) as ChickenRow[]) {
          const look = { chicken: row.chicken, headgear: row.headgear };
          if (isValidLook(look)) next[row.player_id] = look;
        }
        requestedKeyRef.current = idsKey;
        failuresRef.current = 0;
        setServerMap(next);
        writeCache(next);
      } catch (err) {
        failuresRef.current += 1;
        lastFailureRef.current = Date.now();
        console.warn('Não foi possível carregar os frangos do banco; usando atribuição local.', err);
      } finally {
        inFlightRef.current = false;
      }
    })();

    return () => {
      cancelled = true;
      inFlightRef.current = false;
    };
  }, [idsKey, demo]);

  return useMemo(() => {
    const ids = idsKey ? idsKey.split(',') : [];
    const known: ChickenMap = {};
    for (const id of ids) {
      if (serverMap[id]) known[id] = serverMap[id];
    }
    return assignLooksLocally(ids, known);
  }, [idsKey, serverMap]);
}
