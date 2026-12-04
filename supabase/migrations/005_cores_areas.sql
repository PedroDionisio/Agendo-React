-- =============================================================================
-- Migração 005 - cor das áreas
-- Correr uma vez no SQL Editor do Supabase, depois da 004.
-- A versão atual da app continua a funcionar (a cor tem valor por omissão).
-- =============================================================================

-- Só são aceites as 7 cores da paleta da app (cores do Notion que cumprem o
-- contraste WCAG). A BD guarda o nome da cor; os tons ficam na app.

alter table public.tags
  add column color text not null default 'cinzento'
    check (color in ('cinzento', 'castanho', 'laranja', 'verde', 'azul', 'roxo', 'rosa'));

update public.tags set color = 'verde' where user_id is null and name = 'Pessoal';
update public.tags set color = 'azul'  where user_id is null and name = 'Trabalho';
