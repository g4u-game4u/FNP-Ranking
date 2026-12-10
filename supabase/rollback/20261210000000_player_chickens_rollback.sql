-- Reverte 20261210000000_player_chickens.sql
-- O front continua funcionando sem a função: usa atribuição local temporária.
DROP FUNCTION IF EXISTS public.get_player_chickens();
DROP TABLE IF EXISTS public.player_chickens;
