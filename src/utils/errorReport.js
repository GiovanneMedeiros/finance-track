// Monta o registro de erro enviado ao Supabase: corta textos longos e tira dados pessoais
// do endereço (parâmetros e #). Também decide quais erros são só ruído.

const IGNORED = [
  /ResizeObserver loop/i,
  /^Script error\.?$/i,
  /Loading chunk .* failed/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /^Load failed$/i,
  /^NetworkError/i,
  /AbortError/i,
]

export function isIgnorableError(message = '') {
  return IGNORED.some((pattern) => pattern.test(message))
}

function cut(value, max) {
  if (typeof value !== 'string' || value.length === 0) return null
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

export function cleanUrl(href = '') {
  try {
    const url = new URL(href)
    return `${url.origin}${url.pathname}`
  } catch {
    return cut(href.split(/[?#]/)[0], 300)
  }
}

export function buildErrorPayload(error, { url = '', userAgent = '', userId = null } = {}) {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : String(error?.message ?? 'Erro desconhecido')
  if (!message || isIgnorableError(message)) return null
  return {
    message: cut(message, 500),
    stack: cut(error instanceof Error ? error.stack : null, 4000),
    url: cleanUrl(url),
    user_agent: cut(userAgent, 300),
    user_id: userId || null,
  }
}
