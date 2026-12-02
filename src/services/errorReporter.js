import { isSupabaseConfigured, supabase } from '@/services/supabaseClient'
import { buildErrorPayload } from '@/utils/errorReport'

const MAX_PER_PAGE_LOAD = 5
const sent = new Set()

// Envia o erro ao Supabase (tabela client_errors). Nunca atrapalha o app: qualquer falha é ignorada.
export async function reportError(error) {
  try {
    if (import.meta.env.DEV || !isSupabaseConfigured) return
    if (sent.size >= MAX_PER_PAGE_LOAD) return

    let userId = null
    try {
      const { data } = await supabase.auth.getSession()
      userId = data?.session?.user?.id ?? null
    } catch {
      userId = null
    }

    const payload = buildErrorPayload(error, {
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId,
    })
    if (!payload || sent.has(payload.message)) return
    sent.add(payload.message)

    await supabase.from('client_errors').insert([payload])
  } catch {
    // relatório de erro não pode gerar novo erro
  }
}

export function installErrorReporting() {
  window.addEventListener('error', (event) => {
    void reportError(event.error ?? event.message)
  })
  window.addEventListener('unhandledrejection', (event) => {
    void reportError(event.reason)
  })
}
