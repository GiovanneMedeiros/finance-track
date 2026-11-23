import { useFinanceData } from '@/context/financeDataContext'

// Saldo definido pela pessoa, já somado às transações feitas depois.
// customBalance é null quando ela nunca definiu um saldo manual.
export function useCustomBalance() {
  return useFinanceData().balance
}
