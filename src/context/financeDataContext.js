import { createContext, useContext } from 'react'

export const FinanceDataContext = createContext(null)

export function useFinanceData() {
  const value = useContext(FinanceDataContext)
  if (!value) {
    throw new Error('useFinanceData precisa estar dentro de <FinanceDataProvider>.')
  }
  return value
}
