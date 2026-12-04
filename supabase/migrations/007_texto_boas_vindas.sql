-- =============================================================================
-- Migração 007 - texto da tarefa de boas-vindas
-- Correr uma vez no SQL Editor do Supabase, depois da 006.
-- O texto passa a servir para qualquer pessoa ("Olá!" em vez de "Bem-vindo").
-- Só afeta contas novas.
-- =============================================================================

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
    'Olá! Esta tarefa foi criada com a tua conta. Experimenta marcá-la '
    || 'como concluída ou prioritária (na estrela), abri-la no título para '
    || 'ver os detalhes e editá-la, vê-la no calendário e, no fim, apagá-la.',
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
