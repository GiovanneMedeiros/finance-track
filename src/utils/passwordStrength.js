// Medidor de força de senha mostrado ao criar a conta. É só um guia: a regra obrigatória
// (tamanho mínimo) continua no formulário.

const COMMON_PASSWORDS = new Set([
  '123456', '1234567', '12345678', '123456789', '1234567890', '12345', '123123', '102030', '654321',
  '111111', '000000', '121212', 'senha', 'senha123', 'senha1234', 'password', 'password1', 'qwerty',
  'qwerty123', 'abc123', 'admin', 'admin123', 'iloveyou', 'brasil', 'brasil123', 'flamengo', 'corinthians',
  'mudar123', 'teste123', 'financetrack',
])

export const STRENGTH_LABELS = ['Muito fraca', 'Fraca', 'Média', 'Forte', 'Muito forte']

function hasSequence(value) {
  const text = value.toLowerCase()
  const runs = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']
  for (let i = 0; i <= text.length - 4; i += 1) {
    const chunk = text.slice(i, i + 4)
    const reversed = [...chunk].reverse().join('')
    if (runs.some((run) => run.includes(chunk) || run.includes(reversed))) return true
  }
  return false
}

export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: '', hint: '', empty: true }

  const length = password.length
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length

  let score = length >= 12 ? 3 : length >= 10 ? 2 : length >= 8 ? 1 : 0
  if (classes >= 3) score += 1
  if (classes >= 4 && length >= 10) score += 1
  if (/(.)\1{3,}/.test(password)) score -= 1
  if (hasSequence(password)) score -= 1
  if (/^\d+$/.test(password)) score = Math.min(score, 1)
  if (classes === 1 && length < 12) score = Math.min(score, 1)
  if (COMMON_PASSWORDS.has(password.toLowerCase())) score = 0

  score = Math.max(0, Math.min(4, score))

  let hint = ''
  if (COMMON_PASSWORDS.has(password.toLowerCase())) hint = 'Essa senha é muito comum. Escolha outra.'
  else if (length < 8) hint = 'Use 8 ou mais caracteres.'
  else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) hint = 'Misture letras maiúsculas e minúsculas.'
  else if (!/\d/.test(password)) hint = 'Adicione números.'
  else if (!/[^A-Za-z0-9]/.test(password)) hint = 'Adicione um símbolo, como ! ou @.'
  else if (length < 12) hint = 'Quanto mais longa, mais segura.'
  else if (/(.)\1{3,}/.test(password) || hasSequence(password)) hint = 'Evite sequências como 1234 ou aaaa.'

  return { score, label: STRENGTH_LABELS[score], hint, empty: false }
}
