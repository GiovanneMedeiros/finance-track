-- Espelha as compras de cartão sincronizadas pela Pluggy em public.transactions,
-- para que entrem nos gastos, no Dashboard e nos relatórios.
--
-- Regras:
-- * Convenção da Pluggy para cartão: valor positivo = compra (despesa);
--   valor negativo = pagamento de fatura ou estorno, que não entra como gasto.
-- * Cada transação Pluggy gera no máximo uma transação no app
--   (open_finance_transaction_id é único). Sincronizar de novo não duplica.
-- * Atualizações do banco (ex.: PENDING -> POSTED) atualizam título, valor e
--   data. A categoria escolhida pelo usuário é preservada.
-- * Se o usuário apagar a despesa importada, ela não é recriada nas próximas
--   sincronizações da mesma transação.
-- * Desconectar o banco apaga as transações importadas em cascata.

begin;

alter table public.transactions
  add column if not exists source text not null default 'manual',
  add column if not exists open_finance_transaction_id uuid
    references public.open_finance_transactions(id) on delete cascade;

create unique index if not exists transactions_open_finance_transaction_id_key
  on public.transactions(open_finance_transaction_id);

create or replace function public.open_finance_category(p_category text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_category is null then 'Outros'
    when p_category ~* '(food|drink|grocer|restaurant|eating|supermarket|bakery|delivery)' then 'Alimentacao'
    when p_category ~* '(transport|taxi|ride|uber|gas station|fuel|parking|toll|public transport|vehicle)' then 'Transporte'
    when p_category ~* '(leisure|entertainment|digital services|streaming|gaming|gambling|travel|tickets|sport|culture)' then 'Lazer'
    when p_category ~* '(housing|rent|utilities|electricity|water|internet|telecom)' then 'Moradia'
    else 'Outros'
  end;
$$;

create or replace function public.open_finance_expense_description(p_account_id uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select concat_ws(
    ' ',
    'Cartão',
    coalesce(nullif(accounts.marketing_name, ''), accounts.name),
    case when accounts.last_four_digits is not null then '•••• ' || accounts.last_four_digits end,
    '· importado do banco'
  )
  from public.open_finance_accounts accounts
  where accounts.id = p_account_id;
$$;

create or replace function public.sync_open_finance_expense()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.deleted_at is not null or new.amount <= 0 then
    delete from public.transactions
    where open_finance_transaction_id = new.id;
    return new;
  end if;

  if tg_op = 'INSERT' then
    insert into public.transactions (
      user_id, title, description, type, category, amount, date, created_at,
      source, open_finance_transaction_id
    )
    values (
      new.user_id,
      left(new.description, 200),
      public.open_finance_expense_description(new.account_id),
      'expense',
      public.open_finance_category(new.category),
      new.amount,
      (new.transaction_date at time zone 'America/Sao_Paulo')::date,
      new.transaction_date,
      'open_finance',
      new.id
    )
    on conflict (open_finance_transaction_id) do nothing;
  else
    update public.transactions
    set title = left(new.description, 200),
        amount = new.amount,
        date = (new.transaction_date at time zone 'America/Sao_Paulo')::date
    where open_finance_transaction_id = new.id;
  end if;

  return new;
end;
$$;

revoke all on function public.sync_open_finance_expense() from public, anon, authenticated;

drop trigger if exists sync_open_finance_expense on public.open_finance_transactions;
create trigger sync_open_finance_expense
  after insert or update on public.open_finance_transactions
  for each row execute function public.sync_open_finance_expense();

-- Importa as compras que já tinham sido sincronizadas antes desta migration.
insert into public.transactions (
  user_id, title, description, type, category, amount, date, created_at,
  source, open_finance_transaction_id
)
select
  oft.user_id,
  left(oft.description, 200),
  public.open_finance_expense_description(oft.account_id),
  'expense',
  public.open_finance_category(oft.category),
  oft.amount,
  (oft.transaction_date at time zone 'America/Sao_Paulo')::date,
  oft.transaction_date,
  'open_finance',
  oft.id
from public.open_finance_transactions oft
where oft.deleted_at is null
  and oft.amount > 0
on conflict (open_finance_transaction_id) do nothing;

commit;
