create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 12000),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (conversation_id, user_id)
    references public.ai_conversations (id, user_id)
    on delete cascade
);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  model text not null,
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  request_type text not null default 'chat',
  created_at timestamptz not null default now()
);

create index if not exists ai_conversations_user_updated_idx
  on public.ai_conversations (user_id, updated_at desc);
create index if not exists ai_messages_conversation_created_idx
  on public.ai_messages (conversation_id, created_at desc);
create index if not exists ai_usage_logs_user_created_idx
  on public.ai_usage_logs (user_id, created_at desc);

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_usage_logs enable row level security;

drop policy if exists "Users can read their AI conversations" on public.ai_conversations;
create policy "Users can read their AI conversations"
  on public.ai_conversations for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their AI conversations" on public.ai_conversations;
create policy "Users can create their AI conversations"
  on public.ai_conversations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their AI conversations" on public.ai_conversations;
create policy "Users can update their AI conversations"
  on public.ai_conversations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their AI conversations" on public.ai_conversations;
create policy "Users can delete their AI conversations"
  on public.ai_conversations for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can read their AI messages" on public.ai_messages;
create policy "Users can read their AI messages"
  on public.ai_messages for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their AI messages" on public.ai_messages;
create policy "Users can create their AI messages"
  on public.ai_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.ai_conversations conversation
      where conversation.id = conversation_id
        and conversation.user_id = auth.uid()
    )
  );

drop policy if exists "Users can read their AI usage" on public.ai_usage_logs;
create policy "Users can read their AI usage"
  on public.ai_usage_logs for select
  using (auth.uid() = user_id);

drop policy if exists "Users can update their AI usage logs" on public.ai_usage_logs;
create policy "Users can update their AI usage logs"
  on public.ai_usage_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.touch_ai_conversation_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.ai_conversations
  set updated_at = now()
  where id = new.conversation_id
    and user_id = new.user_id;
  return new;
end;
$$;

drop trigger if exists touch_ai_conversation_updated_at on public.ai_messages;
create trigger touch_ai_conversation_updated_at
  after insert on public.ai_messages
  for each row execute function public.touch_ai_conversation_updated_at();

create or replace function public.reserve_ai_usage(p_model text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_user_id uuid := auth.uid();
  request_count integer;
  reservation_id uuid;
begin
  if request_user_id is null or p_model is null or char_length(p_model) > 100 then
    raise exception 'Invalid Finance AI usage reservation';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(request_user_id::text, 0));

  select count(*)::integer
    into request_count
    from public.ai_usage_logs
    where user_id = request_user_id
      and created_at >= (
        date_trunc('day', now() at time zone 'America/Sao_Paulo')
        at time zone 'America/Sao_Paulo'
      );

  if request_count >= 25 then
    return null;
  end if;

  insert into public.ai_usage_logs (user_id, model, request_type)
    values (request_user_id, p_model, 'chat')
    returning id into reservation_id;

  return reservation_id;
end;
$$;

revoke all on function public.reserve_ai_usage(text) from public;
grant execute on function public.reserve_ai_usage(text) to authenticated;

grant select, insert, update, delete on public.ai_conversations to authenticated;
grant select, insert on public.ai_messages to authenticated;
grant select, update on public.ai_usage_logs to authenticated;
