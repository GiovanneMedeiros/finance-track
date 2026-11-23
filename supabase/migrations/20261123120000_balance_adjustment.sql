-- Saldo manual que acompanha as transações.
-- Antes, custom_balance era um valor fixo: depois de definido, novas despesas e
-- receitas não mudavam o saldo exibido. Agora guardamos só o ajuste em relação
-- ao saldo calculado (receitas - despesas). Saldo exibido = calculado + ajuste.
alter table public.profiles
  add column if not exists balance_adjustment numeric;

-- Converte quem já tinha saldo manual, mantendo o mesmo número na tela hoje.
update public.profiles p
set balance_adjustment = p.custom_balance - coalesce((
  select sum(
    case
      when t.type = 'income' then t.amount
      when t.type = 'expense' then -t.amount
      else 0
    end
  )
  from public.transactions t
  where t.user_id = p.id
), 0)
where p.custom_balance is not null
  and p.balance_adjustment is null;

grant update (balance_adjustment) on public.profiles to authenticated;
