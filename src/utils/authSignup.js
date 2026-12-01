// Com confirmação por e-mail ligada, o Supabase não devolve erro quando o e-mail já
// tem conta: devolve um usuário sem identidades e não envia e-mail nenhum.
// Esse é o sinal de "e-mail repetido".
export function isExistingAccountResponse(data) {
  const identities = data?.user?.identities
  return Array.isArray(identities) && identities.length === 0
}

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : email
}
