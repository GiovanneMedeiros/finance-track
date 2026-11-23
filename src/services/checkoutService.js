import { trackCheckoutStarted } from '@/services/analytics'
import { supabase } from '@/services/supabaseClient'

// Pede ao servidor um link de checkout da Cakto vinculado ao usuário logado
// e redireciona o navegador. O plano só muda quando o webhook confirmar o pagamento.
export async function startPremiumCheckout() {
  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData?.session?.user) {
    throw new Error('Entre na sua conta para assinar o Premium.')
  }

  const { data, error } = await supabase.functions.invoke('cakto-checkout')

  if (error) {
    let message = error.message
    try {
      const body = await error.context?.json?.()
      if (body?.error) message = body.error
    } catch {
      // mantém a mensagem original
    }
    throw new Error(message || 'Não foi possível iniciar o checkout da Cakto.')
  }

  if (!data?.checkoutUrl) {
    throw new Error('A Cakto não retornou um link de checkout válido.')
  }

  await trackCheckoutStarted()
  window.location.assign(data.checkoutUrl)
}
