// Falha ao baixar um pedaço do app (ex.: o site foi atualizado enquanto a aba estava
// aberta e o arquivo antigo não existe mais). Recarregar a página resolve.
const CHUNK_ERROR_PATTERN =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading chunk [\w-]+ failed/i

const RELOAD_KEY = 'finance-track:chunk-reload-at'
const RELOAD_COOLDOWN_MS = 15_000

export function isChunkLoadError(error) {
  const message = typeof error === 'string' ? error : error?.message
  return typeof message === 'string' && CHUNK_ERROR_PATTERN.test(message)
}

// Recarrega no máximo uma vez a cada 15 s, para nunca entrar em loop.
export function reloadOnce(storage = globalThis.sessionStorage, now = Date.now(), reload = () => globalThis.location.reload()) {
  try {
    const last = Number(storage?.getItem(RELOAD_KEY) ?? 0)
    if (now - last < RELOAD_COOLDOWN_MS) return false
    storage?.setItem(RELOAD_KEY, String(now))
  } catch {
    // sessionStorage bloqueado: recarrega mesmo assim (uma vez por erro)
  }
  reload()
  return true
}
