import { useFinanceData } from '@/context/financeDataContext'

// Transações compartilhadas por todas as páginas (ver FinanceDataProvider).
export function useTransactions() {
  return useFinanceData().transactions
}
