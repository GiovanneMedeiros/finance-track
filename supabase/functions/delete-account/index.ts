import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Exclui a conta do usuário logado (direito de exclusão da LGPD).
// Todas as tabelas do usuário apontam para auth.users com ON DELETE CASCADE,
// então apagar o usuário de autenticação apaga perfil, transações, cartões etc.

const LOCAL_ORIGINS = new Set([
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
])

const CONFIRMATION_WORD = 'EXCLUIR'

function getAllowedOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return null

  const configuredOrigins = (Deno.env.get('APP_URL') ?? '')
    .split(',')
    .map((value) => value.trim().replace(/\/$/, ''))
    .filter(Boolean)
  if (LOCAL_ORIGINS.has(origin) || configuredOrigins.includes(origin)) return origin
  return false
}

function corsHeaders(origin: string | null) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin' })
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Headers', 'authorization, x-client-info, apikey, content-type')
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  }
  return headers
}

function jsonResponse(body: Record<string, unknown>, status: number, origin: string | null) {
  const headers = corsHeaders(origin)
  headers.set('Content-Type', 'application/json')
  return new Response(JSON.stringify(body), { status, headers })
}

Deno.serve(async (request) => {
  const origin = getAllowedOrigin(request)
  if (origin === false) {
    return jsonResponse({ error: 'Origem não autorizada.' }, 403, null)
  }

  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders(origin) })
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Método não permitido.' }, 405, origin)
  }

  const authorization = request.headers.get('Authorization')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Exclusão de conta não configurada no servidor.' }, 500, origin)
  }
  if (!authorization) {
    return jsonResponse({ error: 'Sessão inválida. Entre novamente para continuar.' }, 401, origin)
  }

  let payload: unknown = null
  try {
    payload = await request.json()
  } catch {
    // corpo ausente ou inválido: tratado abaixo
  }
  const confirmation = typeof payload === 'object' && payload !== null
    ? (payload as Record<string, unknown>).confirmation
    : null
  if (confirmation !== CONFIRMATION_WORD) {
    return jsonResponse({ error: `Digite ${CONFIRMATION_WORD} para confirmar a exclusão.` }, 400, origin)
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const token = authorization.replace(/^Bearer\s+/i, '')
  const { data: userData, error: authError } = await admin.auth.getUser(token)

  if (authError || !userData.user) {
    return jsonResponse({ error: 'Sessão inválida. Entre novamente para continuar.' }, 401, origin)
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userData.user.id)
  if (deleteError) {
    console.error('Account deletion failed:', deleteError.message)
    return jsonResponse({ error: 'Não foi possível excluir a conta agora. Tente novamente ou fale com o suporte.' }, 500, origin)
  }

  return jsonResponse({ deleted: true }, 200, origin)
})
