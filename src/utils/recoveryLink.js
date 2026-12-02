// Lê o endereço que o Supabase usa nos links de e-mail ANTES de o cliente de autenticação
// limpar o "#...". Este arquivo precisa ser importado antes de qualquer código que crie
// o cliente do Supabase (ver main.jsx).

export function parseAuthLink(hash = '', search = '') {
  const params = new URLSearchParams(`${hash.replace(/^#/, '')}&${search.replace(/^\?/, '')}`)
  const type = params.get('type')
  const errorCode = params.get('error_code') || params.get('error')
  const description = params.get('error_description')

  let error = null
  if (errorCode) {
    error =
      errorCode === 'otp_expired' || /expired|invalid/i.test(description || '')
        ? 'O link expirou ou já foi usado. Peça um novo em "Esqueci a senha".'
        : 'Não foi possível validar o link. Tente de novo ou peça um novo e-mail.'
  }

  return { recovery: type === 'recovery' && !errorCode, error }
}

export const initialAuthLink =
  typeof window === 'undefined' ? { recovery: false, error: null } : parseAuthLink(window.location.hash, window.location.search)
