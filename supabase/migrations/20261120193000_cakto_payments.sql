create table if not exists public.cakto_checkout_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  cakto_subscription_id text unique,
  last_paid_order_id text,
  created_at timestamptz not null default now()
);

alter table public.cakto_checkout_sessions enable row level security;
revoke all on public.cakto_checkout_sessions from anon, authenticated;
grant select, insert, update on public.cakto_checkout_sessions to service_role;

create or replace function public.grant_premium_access(
  p_user_id uuid,
  p_expires_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set plan = 'premium',
      subscription_status = 'active',
      subscription_expires_at = greatest(
        coalesce(subscription_expires_at, '-infinity'::timestamptz),
        p_expires_at
      ),
      updated_at = now()
  where id = p_user_id;

  if not found then
    raise exception 'Profile not found for payment user';
  end if;
end;
$$;

create or replace function public.revoke_premium_access(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set plan = 'free',
      subscription_status = 'inactive',
      subscription_expires_at = null,
      updated_at = now()
  where id = p_user_id;

  if not found then
    raise exception 'Profile not found for payment user';
  end if;
end;
$$;

revoke all on function public.grant_premium_access(uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.revoke_premium_access(uuid) from public, anon, authenticated;
grant execute on function public.grant_premium_access(uuid, timestamptz) to service_role;
grant execute on function public.revoke_premium_access(uuid) to service_role;
