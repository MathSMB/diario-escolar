-- Banco do Refúgio Familiar (Supabase). Cole no SQL Editor e execute uma vez.
--
-- Cada registro do aplicativo (filho, aula, receita...) é uma linha com o conteúdo em JSON.
-- É o mesmo formato do backup e equivale a uma coleção do Firestore, caso um dia haja troca.

create table public.familias (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(nome) between 1 and 80),
  codigo_convite text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  criada_em timestamptz not null default now()
);

create table public.membros (
  familia_id uuid not null references public.familias (id) on delete cascade,
  usuario_id uuid not null references auth.users (id) on delete cascade,
  entrou_em timestamptz not null default now(),
  primary key (familia_id, usuario_id)
);
create index membros_usuario on public.membros (usuario_id);

create table public.registros (
  familia_id uuid not null references public.familias (id) on delete cascade,
  tipo text not null check (length(tipo) between 1 and 40),
  id text not null check (length(id) between 1 and 80),
  -- Cabe uma foto reduzida; barra quem tentar encher o banco
  dados jsonb not null check (octet_length(dados::text) < 1500000),
  excluido boolean not null default false,
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid default auth.uid(),
  primary key (familia_id, tipo, id)
);
create index registros_atualizado on public.registros (familia_id, atualizado_em);

-- A hora e o autor vêm do servidor, para o relógio de um celular não atrapalhar o outro
create function public.marcar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  new.atualizado_por := auth.uid();
  return new;
end $$;
create trigger registros_atualizacao before insert or update on public.registros
  for each row execute function public.marcar_atualizacao();

create function public.sou_da_familia(alvo uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.membros where familia_id = alvo and usuario_id = (select auth.uid())
  );
$$;

create function public.criar_familia(nome_familia text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare nova uuid;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta primeiro'; end if;
  insert into public.familias (nome) values (trim(nome_familia)) returning id into nova;
  insert into public.membros (familia_id, usuario_id) values (nova, auth.uid());
  return nova;
end $$;

create function public.entrar_na_familia(codigo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare alvo uuid;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta primeiro'; end if;
  select id into alvo from public.familias where codigo_convite = upper(trim(codigo));
  if alvo is null then raise exception 'Código de convite inválido'; end if;
  insert into public.membros (familia_id, usuario_id) values (alvo, auth.uid()) on conflict do nothing;
  return alvo;
end $$;

-- Quem recebeu o código antigo não consegue mais entrar
create function public.trocar_convite(alvo uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare novo text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
begin
  if not public.sou_da_familia(alvo) then raise exception 'Você não faz parte desta família'; end if;
  update public.familias set codigo_convite = novo where id = alvo;
  return novo;
end $$;

-- Só quem é da família enxerga ou altera qualquer coisa
alter table public.familias enable row level security;
alter table public.membros enable row level security;
alter table public.registros enable row level security;

create policy familia_ver on public.familias for select to authenticated using (public.sou_da_familia(id));
create policy membros_ver on public.membros for select to authenticated using (public.sou_da_familia(familia_id));
create policy membros_sair on public.membros for delete to authenticated using (usuario_id = (select auth.uid()));
create policy registros_ver on public.registros for select to authenticated using (public.sou_da_familia(familia_id));
create policy registros_criar on public.registros for insert to authenticated with check (public.sou_da_familia(familia_id));
create policy registros_mudar on public.registros for update to authenticated
  using (public.sou_da_familia(familia_id)) with check (public.sou_da_familia(familia_id));

revoke all on public.familias, public.membros, public.registros from anon, authenticated;
grant select on public.familias to authenticated;
grant select, delete on public.membros to authenticated;
grant select, insert, update on public.registros to authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.sou_da_familia(uuid), public.criar_familia(text), public.entrar_na_familia(text),
  public.trocar_convite(uuid) to authenticated;

-- Avisa os outros aparelhos na hora em que algo muda
alter publication supabase_realtime add table public.registros;
