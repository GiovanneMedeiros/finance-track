-- Registro de erros do navegador (tela branca, falha ao carregar etc.), para sabermos do problema
-- antes de alguém reclamar. O app só consegue INSERIR; ninguém lê pela API: a consulta é feita
-- pelo painel do Supabase ou pela CLI. Registros com mais de 30 dias são apagados sozinhos.

create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) between 1 and 500),
  stack text check (stack is null or char_length(stack) <= 4000),
  url text check (url is null or char_length(url) <= 300),
  user_agent text check (user_agent is null or char_length(user_agent) <= 300),
  user_id uuid
);

create index if not exists client_errors_created_at_idx on public.client_errors (created_at desc);

alter table public.client_errors enable row level security;

drop policy if exists "Anyone can report client errors" on public.client_errors;
create policy "Anyone can report client errors"
  on public.client_errors for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

revoke all on public.client_errors from anon, authenticated;
grant insert on public.client_errors to anon, authenticated;

create or replace function public.purge_old_client_errors()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.client_errors where created_at < now() - interval '30 days';
  return null;
end;
$$;

revoke all on function public.purge_old_client_errors() from public;

drop trigger if exists purge_old_client_errors on public.client_errors;
create trigger purge_old_client_errors
  after insert on public.client_errors
  for each statement execute function public.purge_old_client_errors();
