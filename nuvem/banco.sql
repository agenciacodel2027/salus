-- Painel online do site da Salus. Só a Edge Function "painel-salus", com service_role, acessa.
create table public.salus_painel (nome text primary key, valor jsonb not null, atualizado_em timestamptz not null default now());
create table public.salus_sessoes (hash text primary key, vence_em timestamptz not null);
create table public.salus_tentativas (chave text primary key, n integer not null, fim timestamptz not null);
alter table public.salus_painel enable row level security;
alter table public.salus_sessoes enable row level security;
alter table public.salus_tentativas enable row level security;
revoke all on public.salus_painel, public.salus_sessoes, public.salus_tentativas from anon, authenticated;
grant select, insert, update, delete on public.salus_painel, public.salus_sessoes, public.salus_tentativas to service_role;

-- Conta tentativas sem falha de corrida. Devolve true enquanto pode continuar.
create function public.salus_limitar(p_chave text, p_max integer, p_minutos integer) returns boolean language plpgsql set search_path = '' as $$
declare v integer;
begin
  delete from public.salus_tentativas where fim < now() - interval '1 day';
  delete from public.salus_sessoes where vence_em < now();
  insert into public.salus_tentativas as t (chave, n, fim) values (p_chave, 1, now() + make_interval(mins => p_minutos))
  on conflict (chave) do update set n = case when t.fim < now() then 1 else t.n + 1 end, fim = case when t.fim < now() then excluded.fim else t.fim end
  returning n into v;
  return v <= p_max;
end $$;
-- Troca a senha e derruba as sessões abertas de uma vez. O primeiro acesso só funciona enquanto não há senha.
create function public.salus_definir_senha(p_senha jsonb, p_primeira boolean) returns boolean language plpgsql set search_path = '' as $$
begin
  if p_primeira then
    insert into public.salus_painel (nome, valor) values ('senha', p_senha) on conflict (nome) do nothing;
    if not found then return false; end if;
    delete from public.salus_painel where nome = 'ativacao';
  else update public.salus_painel set valor = p_senha, atualizado_em = now() where nome = 'senha'; end if;
  delete from public.salus_sessoes where true;
  return true;
end $$;
create function public.salus_guardar(p_nome text, p_valor jsonb) returns boolean language sql set search_path = '' as $$
  insert into public.salus_painel (nome, valor) values (p_nome, p_valor) on conflict (nome) do update set valor = excluded.valor, atualizado_em = now() returning true $$;
create function public.salus_sair(p_hash text) returns boolean language sql set search_path = '' as $$
  with x as (delete from public.salus_sessoes where hash = p_hash) select true $$;
revoke all on function public.salus_limitar(text, integer, integer), public.salus_definir_senha(jsonb, boolean), public.salus_guardar(text, jsonb), public.salus_sair(text) from public, anon, authenticated;
grant execute on function public.salus_limitar(text, integer, integer), public.salus_definir_senha(jsonb, boolean), public.salus_guardar(text, jsonb), public.salus_sair(text) to service_role;
-- Fotos enviadas pelo painel. Gaveta fechada: quem entrega é a função.
insert into storage.buckets (id, name, public, file_size_limit) values ('salus-fotos', 'salus-fotos', false, 6291456) on conflict (id) do nothing;
