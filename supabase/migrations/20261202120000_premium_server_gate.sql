-- Metas e Planejamento mensal são recursos Premium. A tela já esconde essas áreas para o plano
-- Free; aqui o banco também passa a recusar leitura e escrita de quem não tem assinatura ativa
-- (sem isso, dava para chamar a API direto e ignorar a tela).

create or replace function public.has_active_premium(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = target_user
      and plan = 'premium'
      and subscription_status = 'active'
      and subscription_expires_at is not null
      and subscription_expires_at > now()
  );
$$;

revoke all on function public.has_active_premium(uuid) from public;
grant execute on function public.has_active_premium(uuid) to authenticated;

-- Metas
drop policy if exists "Users can read their goals" on public.goals;
drop policy if exists "Users can insert their goals" on public.goals;
drop policy if exists "Users can update their goals" on public.goals;
drop policy if exists "Users can delete their goals" on public.goals;

create policy "Premium users can read their goals"
  on public.goals for select
  using (auth.uid() = user_id and public.has_active_premium(auth.uid()));
create policy "Premium users can insert their goals"
  on public.goals for insert
  with check (auth.uid() = user_id and public.has_active_premium(auth.uid()));
create policy "Premium users can update their goals"
  on public.goals for update
  using (auth.uid() = user_id and public.has_active_premium(auth.uid()))
  with check (auth.uid() = user_id and public.has_active_premium(auth.uid()));
create policy "Premium users can delete their goals"
  on public.goals for delete
  using (auth.uid() = user_id and public.has_active_premium(auth.uid()));

-- Planejamento mensal (orçamento por categoria)
drop policy if exists "Users can manage their monthly budgets" on public.monthly_budgets;

create policy "Premium users can manage their monthly budgets"
  on public.monthly_budgets for all
  using (auth.uid() = user_id and public.has_active_premium(auth.uid()))
  with check (auth.uid() = user_id and public.has_active_premium(auth.uid()));
