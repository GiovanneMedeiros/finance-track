import { supabase } from '@/services/supabaseClient'

async function invokeFinanceAi(body) {
  const { data, error } = await supabase.functions.invoke('finance-ai', { body })
  if (error) {
    const responseMessage = error.context instanceof Response
      ? await error.context.clone().json().then((result) => result.error).catch(() => null)
      : null
    throw new Error(responseMessage || error.message || 'Não foi possível conectar ao Finance AI.')
  }
  if (!data || typeof data !== 'object') {
    throw new Error('O Finance AI retornou uma resposta inválida.')
  }
  if (typeof data.error === 'string') throw new Error(data.error)
  return data
}

export async function listFinanceAiConversations() {
  return invokeFinanceAi({ action: 'list' })
}

export async function loadFinanceAiConversation(conversationId) {
  return invokeFinanceAi({ action: 'load', conversationId })
}

export async function sendFinanceAiMessage({ message, conversationId }) {
  return invokeFinanceAi({ action: 'chat', message, conversationId })
}
