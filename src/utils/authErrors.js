const messages = [
  ['invalid login credentials', 'E-mail ou senha incorretos.'],
  ['email not confirmed', 'Você ainda não confirmou seu e-mail. Abra a mensagem que enviamos (veja também o spam) ou peça um novo link abaixo.'],
  ['user already registered', 'Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.'],
  ['password should be at least', 'A senha precisa ter pelo menos 6 caracteres.'],
  ['unable to validate email address', 'Este e-mail não parece válido.'],
  ['email rate limit exceeded', 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'],
  ['for security purposes', 'Por segurança, aguarde alguns segundos antes de tentar de novo.'],
  ['failed to fetch', 'Não foi possível conectar ao servidor. Verifique sua internet.'],
  ['different from the old password', 'A nova senha precisa ser diferente da anterior.'],
  ['auth session missing', 'O link expirou. Peça uma nova redefinição em "Esqueci a senha".'],
  ['provider is not enabled', 'O acesso com Google ainda não está disponível. Use e-mail e senha.'],
  ['signups not allowed', 'Novos cadastros estão desativados no momento.'],
]

export function translateAuthError(error) {
  if (!error) return null
  const raw = typeof error === 'string' ? error : error.message || ''
  const lower = raw.toLowerCase()
  const match = messages.find(([needle]) => lower.includes(needle))
  return match ? match[1] : raw || 'Algo deu errado. Tente novamente.'
}

export function isEmailNotConfirmed(error) {
  const raw = typeof error === 'string' ? error : error?.message || ''
  return raw.toLowerCase().includes('email not confirmed')
}
