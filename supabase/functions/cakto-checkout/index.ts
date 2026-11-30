import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const LOCAL_ORIGINS = new Set([
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
])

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

function jsonResponse(body: Record<string, unknown>, status: number, origin: string | null) {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  })

  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Headers', 'authorization, x-client-info, apikey, content-type')
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  }

  return new Response(JSON.stringify(body), { status, headers })
}

Deno.serve(async (request) => {
  const origin = getAllowedOrigin(request)
  if (origin === false) {
    return jsonResponse({ error: 'Origem não autorizada.' }, 403, null)
  }

  if (request.method === 'OPTIONS') {
    const headers = new Headers()
    if (origin) {
      headers.set('Access-Control-Allow-Origin', origin)
      headers.set('Access-Control-Allow-Headers', 'authorization, x-client-info, apikey, content-type')
      headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
      headers.set('Vary', 'Origin')
    }
    return new Response('ok', { headers })
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Método não permitido.' }, 405, origin)
  }

  const authorization = request.headers.get('Authorization')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const checkoutUrlValue = Deno.env.get('CAKTO_CHECKOUT_URL')

  if (!authorization || !supabaseUrl || !serviceRoleKey || !checkoutUrlValue) {
    return jsonResponse({ error: 'Checkout não configurado no servidor.' }, 500, origin)
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const token = authorization.replace(/^Bearer\s+/i, '')
  const { data: userData, error: authError } = await admin.auth.getUser(token)

  if (authError || !userData.user) {
    return jsonResponse({ error: 'Sessão inválida. Entre novamente para continuar.' }, 401, origin)
  }

  let checkoutUrl: URL
  try {
    checkoutUrl = new URL(checkoutUrlValue)
  } catch {
    return jsonResponse({ error: 'O link de checkout da Cakto não é válido.' }, 500, origin)
  }

  if (checkoutUrl.protocol !== 'https:' || checkoutUrl.hostname !== 'pay.cakto.com.br') {
    return jsonResponse({ error: 'Configure um link seguro do checkout Cakto.' }, 500, origin)
  }

  const sessionId = crypto.randomUUID()
  const { error: insertError } = await admin.from('cakto_checkout_sessions').insert({
    id: sessionId,
    user_id: userData.user.id,
  })

  if (insertError) {
    console.error('Failed to create Cakto checkout session:', insertError.message)
    return jsonResponse({ error: 'Não foi possível preparar o checkout. Tente novamente.' }, 500, origin)
  }

  checkoutUrl.searchParams.set('callback', sessionId)
  return jsonResponse({ checkoutUrl: checkoutUrl.toString() }, 200, origin)
})
