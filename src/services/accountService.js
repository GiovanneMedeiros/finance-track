import { supabase } from '@/services/supabaseClient'

// Exclui a conta logada e todos os dados dela (direito de exclusão da LGPD).
export async function deleteAccount() {
  const { data, error } = await supabase.functions.invoke('delete-account', {
    body: { confirmation: 'EXCLUIR' },
  })

  if (error) {
    let message = 'Não foi possível excluir a conta agora.'
    try {
      const body = await error.context?.json?.()
      if (body?.error) message = body.error
    } catch {
      // resposta sem corpo JSON: mantém a mensagem padrão
    }
    throw new Error(message)
  }
  if (!data?.deleted) throw new Error('Não foi possível excluir a conta agora.')

  // A sessão deixou de existir no servidor; limpa a cópia local.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
}
