-- =============================================================================
-- Migração 004 - data de conclusão e regras das áreas
-- Correr uma vez no SQL Editor do Supabase, depois da 003.
-- A versão atual da app continua a funcionar.
-- =============================================================================


-- 1. DATA DE CONCLUSÃO ---------------------------------------------------------
-- Guarda quando a tarefa foi concluída, para o gráfico "Criadas vs Concluídas".
-- Quem a preenche é o trigger, nunca a app: marcar como concluída grava a hora,
-- desmarcar apaga-a, e qualquer outra alteração mantém o valor que já tinha.
-- As tarefas concluídas antes desta migração ficam sem data (não se sabe qual é).

alter table public.tasks
  add column completed_at timestamptz;

create function public.set_completed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.completed_at := case when new.is_completed then now() end;
  elsif new.is_completed and not old.is_completed then
    new.completed_at := now();
  elsif not new.is_completed then
    new.completed_at := null;
  else
    new.completed_at := old.completed_at;
  end if;

  return new;
end;
$$;

create trigger tasks_set_completed_at
  before insert or update on public.tasks
  for each row execute function public.set_completed_at();


-- 2. NÃO APAGAR UMA ÁREA EM USO -----------------------------------------------
-- Antes, apagar uma tag apagava as ligações (cascade) e uma tarefa podia ficar
-- sem área. Agora a BD recusa apagar uma tag que esteja ligada a tarefas.
-- "no action" (e não "restrict") é verificado só no fim da operação: quando uma
-- conta é apagada, as tarefas e as ligações desaparecem na mesma operação e
-- as tags da conta podem ser apagadas sem erro.

alter table public.task_tags
  drop constraint task_tags_tag_id_fkey,
  add constraint task_tags_tag_id_fkey
    foreign key (tag_id) references public.tags (id) on delete no action;


-- 3. NOMES DAS ÁREAS ----------------------------------------------------------
-- Tira os espaços à volta do nome e impede uma área própria com o mesmo nome
-- de uma área do sistema ("pessoal" ou "Pessoal"). O código de erro é o mesmo
-- de um nome repetido (23505), por isso a app trata os dois casos de igual forma.

create function public.check_tag_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.name := trim(new.name);

  if new.user_id is not null and exists (
    select 1 from public.tags
    where user_id is null and lower(name) = lower(new.name)
  ) then
    raise exception 'Já existe uma área com esse nome.'
      using errcode = '23505';
  end if;

  return new;
end;
$$;

create trigger tags_check_name
  before insert or update of name on public.tags
  for each row execute function public.check_tag_name();

revoke execute on function public.set_completed_at() from public, anon, authenticated;
revoke execute on function public.check_tag_name() from public, anon, authenticated;
