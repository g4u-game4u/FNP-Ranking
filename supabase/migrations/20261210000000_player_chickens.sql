-- ============================================================================
-- Frango de cada jogador (Corrida dos Frangos)
--
-- Cada jogador recebe, uma única vez, uma combinação de frango + acessório.
-- A combinação fica registrada e nunca muda. Ninguém escolhe: o sistema atribui.
--
-- Como funciona:
--   * Tabela player_chickens: uma linha por jogador.
--   * Função get_player_chickens(): atribui combinação aos jogadores ativos que
--     ainda não têm e devolve todas as combinações. O front chama essa função.
--   * A atribuição prefere sempre a combinação MENOS usada (sorteio entre as
--     empatadas). Enquanto houver combinações livres, nenhum jogador repete
--     a de outro. Só repete quando todas as 40 já estiverem em uso.
--
-- Para adicionar frangos ou acessórios novos: inclua o nome nas duas listas
-- dentro da função (devem ter o mesmo nome dos arquivos em src/assets/race).
--
-- Reversão: veja supabase/rollback/20261210000000_player_chickens_rollback.sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.player_chickens (
  player_id  UUID PRIMARY KEY REFERENCES public.players(id) ON DELETE CASCADE,
  chicken    TEXT NOT NULL,
  headgear   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.player_chickens ENABLE ROW LEVEL SECURITY;

-- Leitura pública (o ranking já é público). Sem política de escrita:
-- só a função abaixo (SECURITY DEFINER) grava na tabela.
DROP POLICY IF EXISTS "Public read access for player_chickens" ON public.player_chickens;
CREATE POLICY "Public read access for player_chickens" ON public.player_chickens
  FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.get_player_chickens()
RETURNS TABLE (player_id UUID, chicken TEXT, headgear TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
#variable_conflict use_column
DECLARE
  v_chickens TEXT[] := ARRAY['calico','charcoal','chestnut','golden','lavender','silver-blue','speckled','white'];
  v_headgear TEXT[] := ARRAY['blue-cap','gold-crown','mint-goggles','orange-helmet','violet-headband'];
  v_player   UUID;
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.players p
    WHERE p.is_active = true
      AND NOT EXISTS (SELECT 1 FROM public.player_chickens pc WHERE pc.player_id = p.id)
  ) THEN
    -- Evita que duas chamadas simultâneas atribuam a mesma combinação.
    PERFORM pg_advisory_xact_lock(hashtext('player_chickens'));

    FOR v_player IN
      SELECT p.id
      FROM public.players p
      WHERE p.is_active = true
        AND NOT EXISTS (SELECT 1 FROM public.player_chickens pc WHERE pc.player_id = p.id)
      ORDER BY p.created_at, p.id
    LOOP
      INSERT INTO public.player_chickens (player_id, chicken, headgear)
      SELECT v_player, combo.chicken, combo.headgear
      FROM (
        SELECT c.chicken AS chicken, h.headgear AS headgear, COUNT(pc.player_id) AS uses
        FROM unnest(v_chickens) AS c(chicken)
        CROSS JOIN unnest(v_headgear) AS h(headgear)
        LEFT JOIN public.player_chickens pc
          ON pc.chicken = c.chicken AND pc.headgear = h.headgear
        GROUP BY c.chicken, h.headgear
        ORDER BY COUNT(pc.player_id), random()
        LIMIT 1
      ) AS combo
      ON CONFLICT (player_id) DO NOTHING;
    END LOOP;
  END IF;

  RETURN QUERY
  SELECT pc.player_id, pc.chicken, pc.headgear
  FROM public.player_chickens pc;
END;
$$;

REVOKE ALL ON FUNCTION public.get_player_chickens() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_player_chickens() TO anon, authenticated;

-- Atribui já para os jogadores existentes.
SELECT * FROM public.get_player_chickens();

-- Teste rápido depois de aplicar:
--   SELECT p.name, pc.chicken, pc.headgear
--   FROM public.player_chickens pc JOIN public.players p ON p.id = pc.player_id
--   ORDER BY p.name;
