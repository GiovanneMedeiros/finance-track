import { useCallback, useEffect, useState } from 'react'

import { supabase } from '@/services/supabaseClient'
import { adjustmentFor, displayedBalance } from '@/utils/balance'

async function getUserId() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data?.session?.user?.id ?? null
}

// Saldo manual = saldo calculado (receitas - despesas) + ajuste.
// Guardar só o ajuste faz o saldo acompanhar cada nova transação.
export function useBalanceAdjustmentStore(calculatedBalance) {
  const [adjustment, setAdjustment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAdjustment = useCallback(async () => {
    const userId = await getUserId()
    if (!userId) return null
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('balance_adjustment')
      .eq('id', userId)
      .maybeSingle()
    if (fetchError) throw fetchError
    const value = data?.balance_adjustment
    return value == null ? null : Number(value)
  }, [])

  useEffect(() => {
    let active = true
    fetchAdjustment().then(
      (value) => {
        if (active) {
          setAdjustment(value)
          setError(null)
        }
      },
      (fetchError) => {
        if (active) setError(fetchError.message)
      },
    ).finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [fetchAdjustment])

  const customBalance = displayedBalance(calculatedBalance, adjustment)

  // Define o saldo que a pessoa vê agora; daqui em diante ele segue as transações.
  const updateCustomBalance = useCallback(async (newBalance) => {
    setError(null)
    const desired = Number(newBalance)
    if (!Number.isFinite(desired)) throw new Error('Informe um saldo válido.')
    const nextAdjustment = adjustmentFor(desired, calculatedBalance)

    const userId = await getUserId()
    if (!userId) throw new Error('Usuário não autenticado')

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ balance_adjustment: nextAdjustment, custom_balance: desired })
      .eq('id', userId)
    if (updateError) {
      setError(updateError.message || 'Não foi possível atualizar o saldo.')
      throw updateError
    }
    setAdjustment(nextAdjustment)
  }, [calculatedBalance])

  return { customBalance, adjustment, loading, error, updateCustomBalance }
}
