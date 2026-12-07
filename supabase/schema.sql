-- =============================================================================
-- Agendo - esquema da base de dados (Supabase / PostgreSQL)
-- Instalação do zero: correr uma vez no SQL Editor do Supabase.
-- Numa BD que já existe, correr só as migrações em falta (supabase/migrations).
--
--   auth.users (Supabase)  1 ── 1  profiles  1 ── N  tasks  N ── N  tags
--                                                    (ligadas por task_tags)
-- =============================================================================


-- 1. TABELAS -----------------------------------------------------------------
-- auth.users é gerida pelo Supabase (email, palavra-passe, sessões).
-- profiles guarda os dados públicos de cada conta: o id é o mesmo da conta,
-- por isso é ao mesmo tempo chave primária e chave estrangeira (relação 1:1).
-- Cada tarefa pertence a um perfil (relação 1:N).

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null check (char_length(trim(name)) between 1 and 60),
  bio         text not null default '' check (char_length(bio) <= 300),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  -- Preferências: vista inicial do calendário e ordenação da lista de tarefas.
  calendar_view text not null default 'mes'
    check (calendar_view in ('mes', 'semana')),
  task_sort   text not null default 'criacao'
    check (task_sort in ('criacao', 'prazo', 'prioridade', 'titulo')),
  -- A foto só pode ser a da própria conta, no Storage (ver secção de Storage).
  constraint profiles_avatar_url_check check (
    avatar_url is null
    or avatar_url ~ ('^https://[^/]+/storage/v1/object/public/avatars/' || id || '/avatar\?v=[0-9]+$')
  )
);

-- Prazos: tipo date (sem hora), para a tarefa do dia 20 ser sempre do dia 20,
-- qualquer que seja o fuso horário. Tarefa de um dia: início = fim.
-- Título até 255 caracteres e descrição até 5000.

create table public.tasks (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
               references public.profiles (id) on delete cascade,
  title        text not null check (char_length(trim(title)) > 0),
  description  text not null default '',
  is_completed boolean not null default false,
  is_priority  boolean not null default false,
  start_date   date not null,
  end_date     date not null,
  created_at   timestamptz not null default now(),
  completed_at timestamptz,
  constraint tasks_dates_order
    check (end_date >= start_date),
  constraint tasks_title_length check (char_length(title) <= 255),
  constraint tasks_description_length check (char_length(description) <= 5000)
);

create index tasks_user_id_idx on public.tasks (user_id);
create index tasks_dates_idx on public.tasks (user_id, start_date, end_date);
-- Lista principal e arquivo: concluídas há mais de 30 dias ficam no arquivo.
create index tasks_user_completed_idx
  on public.tasks (user_id, is_completed, completed_at desc);

-- Tags (na app chamam-se "áreas").
-- user_id null = tag do sistema, visível para todos e só de leitura.
-- user_id preenchido = tag criada por esse utilizador, só ele a vê.
-- O nome não se repete dentro do mesmo dono (sem distinguir maiúsculas).
-- color: uma das 7 cores da paleta da app (cores do Notion que cumprem o
-- contraste WCAG). A BD guarda o nome da cor; os tons ficam na app.
-- archived_at vazio = área ativa. Uma área arquivada continua nas tarefas que
-- já a têm, mas não pode ser ligada a tarefas novas. As do sistema não se
-- arquivam.

create table public.tags (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid default auth.uid()
              references public.profiles (id) on delete cascade,
  name        text not null check (char_length(trim(name)) between 1 and 30),
  color       text not null default 'cinzento'
              check (color in ('cinzento', 'castanho', 'laranja', 'verde', 'azul', 'roxo', 'rosa')),
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  constraint tags_system_not_archived
    check (user_id is not null or archived_at is null)
);

create unique index tags_owner_name_key
  on public.tags (user_id, lower(name)) nulls not distinct;

insert into public.tags (user_id, name, color)
values (null, 'Pessoal', 'verde'), (null, 'Trabalho', 'azul');

-- task_tags: relação N:N entre tarefas e tags, uma linha por ligação.
-- A chave primária composta impede a mesma tag duas vezes na mesma tarefa.
-- Apagar a tarefa apaga as ligações. Apagar uma tag em uso é recusado, para
-- nenhuma tarefa ficar sem área; "no action" só é verificado no fim da
-- operação, por isso apagar uma conta (tarefas + ligações + tags) funciona.

create table public.task_tags (
  task_id  uuid not null references public.tasks (id) on delete cascade,
  tag_id   uuid not null references public.tags (id) on delete no action,
  primary key (task_id, tag_id)
);

create index task_tags_tag_id_idx on public.task_tags (tag_id);


-- 2. ROW LEVEL SECURITY ------------------------------------------------------
-- Com a RLS ligada, ninguém lê nem altera linhas sem uma política que o permita.

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.tags enable row level security;
alter table public.task_tags enable row level security;

-- profiles: cada utilizador vê e edita só o seu perfil.
-- Não há política de insert (o perfil é criado pelo trigger) nem de delete
-- (o perfil é apagado em cascata quando a conta é apagada).

create policy "Ver o próprio perfil"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Editar o próprio perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- tasks: cada utilizador só vê, cria, edita e apaga as suas tarefas.

create policy "Ver as próprias tarefas"
  on public.tasks for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Criar tarefas para si próprio"
  on public.tasks for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Editar as próprias tarefas"
  on public.tasks for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Apagar as próprias tarefas"
  on public.tasks for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- tags: todos veem as do sistema; cada utilizador gere só as suas.

create policy "Ver tags do sistema e as próprias"
  on public.tags for select
  to authenticated
  using (user_id is null or (select auth.uid()) = user_id);

create policy "Criar tags próprias"
  on public.tags for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Editar tags próprias"
  on public.tags for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Apagar tags próprias"
  on public.tags for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- task_tags não tem user_id: o dono é o dono da tarefa.
-- Não há política de update: mudar as tags é apagar e voltar a inserir.

create policy "Ver tags das próprias tarefas"
  on public.task_tags for select
  to authenticated
  using (exists (
    select 1 from public.tasks t
    where t.id = task_id and t.user_id = (select auth.uid())
  ));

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

create policy "Desligar tags das próprias tarefas"
  on public.task_tags for delete
  to authenticated
  using (exists (
    select 1 from public.tasks t
    where t.id = task_id and t.user_id = (select auth.uid())
  ));


-- 3. CRIAR E EDITAR TAREFAS NUMA SÓ OPERAÇÃO --------------------------------
-- A tarefa e as suas tags têm de ser gravadas juntas: se uma parte falhar,
-- nada fica gravado (a função corre numa transação).
-- security invoker: a função corre com as permissões de quem a chama, por
-- isso a RLS continua a aplicar-se a todos os inserts, updates e deletes.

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

-- delete_tag: apaga uma área em uso numa transação. As tarefas que ficariam
-- sem nenhuma área passam para a área de destino (obrigatória nesse caso).
-- Apagar diretamente pela API continua bloqueado se a área estiver em uso,
-- por isso esta função é o único caminho e garante a regra "pelo menos uma área".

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

revoke execute on function public.create_task(text, text, date, date, uuid[], boolean) from public, anon;
revoke execute on function public.update_task(uuid, text, text, date, date, uuid[], boolean) from public, anon;
grant execute on function public.create_task(text, text, date, date, uuid[], boolean) to authenticated;
grant execute on function public.update_task(uuid, text, text, date, date, uuid[], boolean) to authenticated;
revoke execute on function public.delete_tag(uuid, uuid) from public, anon;
grant execute on function public.delete_tag(uuid, uuid) to authenticated;


-- 4. NOVA CONTA: PERFIL + TAREFA DE BOAS-VINDAS ------------------------------
-- Sempre que é criada uma conta (nova linha em auth.users), o trigger:
--   1) cria o perfil, com o nome enviado no registo (options.data.name),
--      cortado aos 60 caracteres;
--   2) cria a tarefa "Explorar a app", com a data do dia e a área "Pessoal".
-- A ordem importa: a tarefa aponta para o perfil, por isso o perfil tem de
-- existir primeiro.
-- security definer: a função corre com permissões de dono, porque no momento
-- do registo ainda não há sessão e a RLS bloquearia os inserts.

create function public.handle_new_user()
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
    trim(left(coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(new.email, '@', 1)
    ), 60))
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- APAGAR CONTA:  só apaga a conta de quem chama (auth.uid()), nunca outra.
-- Apagar a linha em auth.users apaga em cascata o perfil, as tarefas, as
-- áreas e as ligações. A foto tem de ser apagada antes pela API do Storage
-- (a app faz isso); se ainda existir, a função recusa, para não ficar
-- nenhum ficheiro esquecido.
-- security definer: quem tem sessão não tem permissão sobre auth.users.

create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Sem sessão.';
  end if;

  if exists (
    select 1 from storage.objects
    where bucket_id = 'avatars' and name = v_user_id::text || '/avatar'
  ) then
    raise exception 'Remove primeiro a foto de perfil.';
  end if;

  delete from auth.users where id = v_user_id;
end;
$$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;


-- 5. REGRAS AUTOMÁTICAS -------------------------------------------------------
-- completed_at: guarda quando a tarefa foi concluída (gráfico do Início).
-- Quem a preenche é o trigger, nunca a app: marcar grava a hora, desmarcar
-- apaga-a, e qualquer outra alteração mantém o valor que já tinha.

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

-- Nomes das áreas: tira os espaços à volta e impede uma área própria com o
-- nome de uma área do sistema. Usa o mesmo código de erro de um nome repetido.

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


-- Pelo menos uma área por tarefa. Verificado no fim da operação, para criar,
-- editar e apagar áreas com substituição funcionarem dentro da mesma transação.

create function public.check_task_has_tag()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_task_id uuid;
begin
  if tg_table_name = 'tasks' then
    v_task_id := new.id;
  else
    v_task_id := old.task_id;
  end if;

  if exists (select 1 from public.tasks where id = v_task_id)
    and not exists (select 1 from public.task_tags where task_id = v_task_id)
  then
    raise exception 'A tarefa tem de ter pelo menos uma área.';
  end if;

  return null;
end;
$$;

create constraint trigger tasks_must_have_tag
  after insert on public.tasks
  deferrable initially deferred
  for each row execute function public.check_task_has_tag();

create constraint trigger task_tags_keep_one
  after delete on public.task_tags
  deferrable initially deferred
  for each row execute function public.check_task_has_tag();

-- Máximo por conta: 1000 tarefas ativas (por fazer ou concluídas nos últimos
-- 30 dias), 10 000 no total e 50 áreas (contam também as arquivadas).
-- O lock evita que dois pedidos ao mesmo tempo passem os dois o limite.
-- 54000 = "program_limit_exceeded": a app usa o código para mostrar a mensagem.

create function public.check_account_limits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.user_id is null then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtext(tg_table_name || new.user_id::text));

  if tg_table_name = 'tasks' then
    if (
      select count(*) from public.tasks
      where user_id = new.user_id
        and (not is_completed or completed_at >= now() - interval '30 days')
    ) >= 1000 then
      raise exception 'Chegaste ao limite de 1000 tarefas ativas (por fazer ou concluídas nos últimos 30 dias). Apaga as que já não precisas para criar novas.'
        using errcode = '54000';
    end if;

    if (select count(*) from public.tasks where user_id = new.user_id) >= 10000 then
      raise exception 'Chegaste ao limite de 10 000 tarefas. Apaga tarefas do arquivo para criar novas.'
        using errcode = '54000';
    end if;
  end if;

  if tg_table_name = 'tags'
    and (select count(*) from public.tags where user_id = new.user_id) >= 50
  then
    raise exception 'Chegaste ao limite de 50 áreas. Apaga as áreas arquivadas que já não usas para criar novas.'
      using errcode = '54000';
  end if;

  return new;
end;
$$;

create trigger tasks_account_limit
  before insert on public.tasks
  for each row execute function public.check_account_limits();

create trigger tags_account_limit
  before insert on public.tags
  for each row execute function public.check_account_limits();

revoke execute on function public.check_task_has_tag() from public, anon, authenticated;
revoke execute on function public.check_account_limits() from public, anon, authenticated;


-- 6. PERMISSÕES POR COLUNA ---------------------------------------------------
-- user_id, created_at e completed_at deixam de poder ser enviados pela API.
-- Quem não tem sessão não escreve em nenhuma tabela (já era assim pela RLS).

revoke insert, update on public.tasks, public.tags, public.profiles from anon, authenticated;

grant insert (title, description, is_completed, is_priority, start_date, end_date)
  on public.tasks to authenticated;
grant update (title, description, is_completed, is_priority, start_date, end_date)
  on public.tasks to authenticated;

grant insert (name, color) on public.tags to authenticated;
grant update (name, color, archived_at) on public.tags to authenticated;

grant update (name, bio, avatar_url, calendar_view, task_sort) on public.profiles to authenticated;

-- 7. STORAGE: FOTO DE PERFIL --------------------------------------------------
-- Uma foto por conta, sempre em avatars/<id da conta>/avatar.
-- A app reduz a imagem para 256×256 antes de enviar.

-- Bucket público: a foto abre por link direto, sem pedir sessão.
-- O Storage recusa ficheiros acima de 1 MB e tipos que não sejam imagem.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/webp', 'image/jpeg'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Cada conta só mexe no seu ficheiro, e só pode ter um.

create policy "Ver a própria foto"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar');

create policy "Enviar a própria foto"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar');

create policy "Trocar a própria foto"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar')
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar');

create policy "Apagar a própria foto"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar');
