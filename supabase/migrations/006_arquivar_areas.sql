-- =============================================================================
-- Migração 006 - arquivar e apagar áreas
-- Correr uma vez no SQL Editor do Supabase, depois da 005.
-- A versão atual da app continua a funcionar.
-- =============================================================================


-- 1. ARQUIVAR -----------------------------------------------------------------
-- archived_at vazio = área ativa. Uma área arquivada continua nas tarefas que
-- já a têm, mas não pode ser ligada a tarefas novas. As do sistema não se
-- arquivam.

alter table public.tags
  add column archived_at timestamptz,
  add constraint tags_system_not_archived
    check (user_id is not null or archived_at is null);


-- 2. NÃO LIGAR ÁREAS ARQUIVADAS -----------------------------------------------
-- A política de insert em task_tags passa a recusar áreas arquivadas.

drop policy "Ligar tags visíveis às próprias tarefas" on public.task_tags;

create policy "Ligar tags ativas às próprias tarefas"
  on public.task_tags for insert
  to authenticated
  with check (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.tags g
      where g.id = tag_id
        and (g.user_id is null or g.user_id = (select auth.uid()))
        and g.archived_at is null
    )
  );


-- 3. CRIAR E EDITAR TAREFAS -----------------------------------------------------
-- create_task recusa áreas arquivadas com uma mensagem clara.
-- update_task passa a mexer só nas ligações que mudam: uma área arquivada que
-- a tarefa já tinha fica onde está; uma área arquivada nova é recusada.

create or replace function public.create_task(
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

  if exists (
    select 1 from public.tags
    where id = any (p_tag_ids) and archived_at is not null
  ) then
    raise exception 'Não podes usar uma área arquivada.';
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

create or replace function public.update_task(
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

  if exists (
    select 1 from public.tags g
    where g.id = any (p_tag_ids)
      and g.archived_at is not null
      and not exists (
        select 1 from public.task_tags tt
        where tt.task_id = p_task_id and tt.tag_id = g.id
      )
  ) then
    raise exception 'Não podes usar uma área arquivada.';
  end if;

  delete from public.task_tags
  where task_id = p_task_id and tag_id <> all (p_tag_ids);

  insert into public.task_tags (task_id, tag_id)
  select p_task_id, new_tag.tag_id
  from (select distinct unnest(p_tag_ids) as tag_id) as new_tag
  where not exists (
    select 1 from public.task_tags tt
    where tt.task_id = p_task_id and tt.tag_id = new_tag.tag_id
  );
end;
$$;


-- 4. APAGAR UMA ÁREA EM USO -------------------------------------------------------
-- Tudo numa transação: as tarefas que ficariam sem nenhuma área passam para a
-- área de destino, a área sai de todas as tarefas e é apagada.
-- O destino só é obrigatório quando há tarefas que ficariam sem área, e tem de
-- ser uma área ativa que o utilizador possa usar.
-- Apagar diretamente pela API continua bloqueado se a área estiver em uso
-- (migração 004), por isso esta função é o único caminho e garante a regra
-- "pelo menos uma área".

create function public.delete_tag(
  p_tag_id             uuid,
  p_replacement_tag_id uuid default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_orphans integer;
begin
  if not exists (
    select 1 from public.tags
    where id = p_tag_id and user_id = (select auth.uid())
  ) then
    raise exception 'Área não encontrada.';
  end if;

  select count(*) into v_orphans
  from public.task_tags tt
  where tt.tag_id = p_tag_id
    and not exists (
      select 1 from public.task_tags other
      where other.task_id = tt.task_id and other.tag_id <> p_tag_id
    );

  if v_orphans > 0 then
    if p_replacement_tag_id is null or p_replacement_tag_id = p_tag_id
      or not exists (
        select 1 from public.tags
        where id = p_replacement_tag_id
          and archived_at is null
          and (user_id is null or user_id = (select auth.uid()))
      )
    then
      raise exception 'Escolhe uma área ativa para as tarefas que ficam sem área.';
    end if;

    insert into public.task_tags (task_id, tag_id)
    select tt.task_id, p_replacement_tag_id
    from public.task_tags tt
    where tt.tag_id = p_tag_id
      and not exists (
        select 1 from public.task_tags other
        where other.task_id = tt.task_id and other.tag_id <> p_tag_id
      );
  end if;

  delete from public.task_tags where tag_id = p_tag_id;
  delete from public.tags where id = p_tag_id;
end;
$$;

revoke execute on function public.delete_tag(uuid, uuid) from public, anon;
grant execute on function public.delete_tag(uuid, uuid) to authenticated;
