-- =============================================================================
-- Migração 003 - tarefas prioritárias
-- Correr uma vez no SQL Editor do Supabase, depois da 002.
-- A versão atual da app continua a funcionar (p_is_priority é opcional).
-- =============================================================================


-- 1. COLUNA ------------------------------------------------------------------
-- Prioritária sim/não, como a estrela do Microsoft To Do. As tarefas
-- existentes ficam como não prioritárias.

alter table public.tasks
  add column is_priority boolean not null default false;


-- 2. FUNÇÕES DE CRIAR E EDITAR -------------------------------------------------
-- Uma função com parâmetros diferentes é outra função para o PostgreSQL,
-- por isso as antigas são apagadas e criadas de novo com p_is_priority.

drop function public.create_task(text, text, date, date, uuid[]);
drop function public.update_task(uuid, text, text, date, date, uuid[]);

create function public.create_task(
  p_title       text,
  p_description text,
  p_start_date  date,
  p_end_date    date,
  p_tag_ids     uuid[],
  p_is_priority boolean default false
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_task_id uuid;
begin
  if p_start_date is null or p_end_date is null then
    raise exception 'A tarefa tem de ter data de início e de fim.';
  end if;

  if coalesce(cardinality(p_tag_ids), 0) = 0 then
    raise exception 'A tarefa tem de ter pelo menos uma área.';
  end if;

  insert into public.tasks (title, description, start_date, end_date, is_priority)
  values (
    p_title,
    coalesce(p_description, ''),
    p_start_date,
    p_end_date,
    coalesce(p_is_priority, false)
  )
  returning id into v_task_id;

  insert into public.task_tags (task_id, tag_id)
  select v_task_id, tag_id
  from unnest(p_tag_ids) as tag_id
  group by tag_id;

  return v_task_id;
end;
$$;

create function public.update_task(
  p_task_id     uuid,
  p_title       text,
  p_description text,
  p_start_date  date,
  p_end_date    date,
  p_tag_ids     uuid[],
  p_is_priority boolean default false
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_start_date is null or p_end_date is null then
    raise exception 'A tarefa tem de ter data de início e de fim.';
  end if;

  if coalesce(cardinality(p_tag_ids), 0) = 0 then
    raise exception 'A tarefa tem de ter pelo menos uma área.';
  end if;

  update public.tasks
  set title = p_title,
      description = coalesce(p_description, ''),
      start_date = p_start_date,
      end_date = p_end_date,
      is_priority = coalesce(p_is_priority, false)
  where id = p_task_id;

  if not found then
    raise exception 'Tarefa não encontrada.';
  end if;

  delete from public.task_tags where task_id = p_task_id;

  insert into public.task_tags (task_id, tag_id)
  select p_task_id, tag_id
  from unnest(p_tag_ids) as tag_id
  group by tag_id;
end;
$$;

revoke execute on function public.create_task(text, text, date, date, uuid[], boolean) from public, anon;
revoke execute on function public.update_task(uuid, text, text, date, date, uuid[], boolean) from public, anon;
grant execute on function public.create_task(text, text, date, date, uuid[], boolean) to authenticated;
grant execute on function public.update_task(uuid, text, text, date, date, uuid[], boolean) to authenticated;


-- 3. TEXTO DA TAREFA DE BOAS-VINDAS -------------------------------------------
-- O texto antigo falava em "abrir os detalhes na seta", que já não existe.
-- Só afeta contas novas.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_task_id uuid;
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(new.email, '@', 1)
    )
  );

  insert into public.tasks (user_id, title, description, start_date, end_date)
  values (
    new.id,
    'Explorar a app',
    'Bem-vindo ao Gestor de Tarefas! Esta tarefa foi criada automaticamente '
    || 'com a tua conta. Experimenta marcá-la como concluída ou prioritária '
    || '(na estrela), abri-la no título para ver os detalhes e editá-la, '
    || 'vê-la no calendário e, no fim, apagá-la.',
    current_date,
    current_date
  )
  returning id into v_task_id;

  insert into public.task_tags (task_id, tag_id)
  select v_task_id, id
  from public.tags
  where user_id is null and name = 'Pessoal';

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
