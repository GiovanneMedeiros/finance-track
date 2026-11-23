import { useMemo } from 'react'

import { FinanceDataContext } from '@/context/financeDataContext'
import { useBalanceAdjustmentStore } from '@/hooks/useBalanceAdjustmentStore'
import { useTransactionsStore } from '@/hooks/useTransactionsStore'

// Uma única fonte de transações e saldo para o app inteiro: o que é registrado
// numa página aparece em todas, e o saldo da barra lateral é sempre o mesmo.
export function FinanceDataProvider({ children }) {
  const transactions = useTransactionsStore()
  const balance = useBalanceAdjustmentStore(transactions.summary.balance)
  const value = useMemo(() => ({ transactions, balance }), [transactions, balance])
  return <FinanceDataContext.Provider value={value}>{children}</FinanceDataContext.Provider>
}
