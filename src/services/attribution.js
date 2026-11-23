// Origem do visitante (UTMs e ids de clique dos anúncios). Funções puras, sem
// acesso a window, para poderem ser testadas com `node --test`.

export const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
  'gclid',
]

const MAX_VALUE_LENGTH = 200

export function parseAttribution(search) {
  const params = new URLSearchParams(search ?? '')
  const result = {}

  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key)?.trim()
    if (value) result[key] = value.slice(0, MAX_VALUE_LENGTH)
  }

  return result
}

// Primeiro toque vence: quem chegou por um anúncio e voltou depois direto
// continua contando como vindo do anúncio.
export function mergeFirstTouch(stored, incoming) {
  if (stored && Object.keys(stored).length > 0) return stored
  return incoming ?? {}
}

// Prefixo `signup_` deixa claro nos metadados do usuário de onde veio o cadastro.
export function toSignupMetadata(attribution) {
  const metadata = {}
  for (const [key, value] of Object.entries(attribution ?? {})) {
    if (ATTRIBUTION_KEYS.includes(key) && value) metadata[`signup_${key}`] = value
  }
  return metadata
}
