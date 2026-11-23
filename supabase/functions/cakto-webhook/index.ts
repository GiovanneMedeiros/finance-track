import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ACTIVATION_EVENTS = new Set([
  'purchase_approved',
  'subscription_created',
  'subscription_renewed',
  'subscription_late_recovered',
])
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TIMESTAMP_TOLERANCE_SECONDS = 5 * 60
// Folga após o vencimento: a renovação pode ser cobrada horas ou dias depois
// (Pix pago no dia seguinte, nova tentativa no cartão) sem tirar o Premium antes.
const RENEWAL_GRACE_DAYS = 3

type JsonObject = Record<string, unknown>

function jsonResponse(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function concatenateBytes(first: Uint8Array, second: Uint8Array) {
  const result = new Uint8Array(first.length + second.length)
  result.set(first)
  result.set(second, first.length)
  return result
}

function decodeHex(value: string) {
  if (!/^[0-9a-f]{64}$/i.test(value)) return null
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16))
}

async function verifySignature(
  body: Uint8Array,
  timestamp: string,
  signatureHeader: string,
  secret: string,
) {
  const timestampSeconds = Number(timestamp)
  if (
    !/^\d+$/.test(timestamp)
    || !Number.isFinite(timestampSeconds)
    || Math.abs(Date.now() / 1000 - timestampSeconds) > TIMESTAMP_TOLERANCE_SECONDS
  ) {
    return false
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  )
  const signedPayload = concatenateBytes(
    new TextEncoder().encode(`${timestamp}.`),
    body,
  )

  for (const signature of signatureHeader.split(',')) {
    const match = signature.trim().match(/^v1=([0-9a-f]{64})$/i)
    const digest = match ? decodeHex(match[1]) : null
    if (digest && await crypto.subtle.verify('HMAC', key, digest, signedPayload)) {
      return true
    }
  }

  return false
}

function addOneMonth(value: string | null | undefined) {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid payment date in Cakto webhook.')
  }

  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + 1)
  const lastDayOfMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(day, lastDayOfMonth))
  return date.toISOString()
}

async function findCheckoutSession(admin: ReturnType<typeof createClient>, data: JsonObject) {
  const callback = typeof data.callback === 'string' ? data.callback : ''
  if (UUID_PATTERN.test(callback)) {
    const { data: session, error } = await admin
      .from('cakto_checkout_sessions')
      .select('id, user_id, cakto_subscription_id, last_paid_order_id')
      .eq('id', callback)
      .maybeSingle()

    if (error) throw new Error(`Failed to find checkout session: ${error.message}`)
    if (session) return session
  }

  const subscription = isObject(data.subscription) ? data.subscription : null
  const subscriptionId = typeof subscription?.id === 'string' ? subscription.id : ''
  if (subscriptionId) {
    const { data: session, error } = await admin
      .from('cakto_checkout_sessions')
      .select('id, user_id, cakto_subscription_id, last_paid_order_id')
      .eq('cakto_subscription_id', subscriptionId)
      .maybeSingle()

    if (error) throw new Error(`Failed to find Cakto subscription: ${error.message}`)
    if (session) return session
  }

  return null
}

async function processOrder(
  admin: ReturnType<typeof createClient>,
  event: string,
  data: JsonObject,
  caktoProductId: string,
) {
  const product = isObject(data.product) ? data.product : null
  const subscription = isObject(data.subscription) ? data.subscription : null
  const subscriptionId = typeof subscription?.id === 'string' ? subscription.id : null

  if (ACTIVATION_EVENTS.has(event)) {
    if (
      data.status !== 'paid'
      || product?.type !== 'subscription'
      || product.id !== caktoProductId
    ) {
      return { processed: false }
    }

    const orderId = typeof data.id === 'string' ? data.id : ''
    if (!orderId) throw new Error('Approved Cakto order has no id.')

    const session = await findCheckoutSession(admin, data)
    if (!session) {
      throw new Error(`No checkout session found for approved order ${orderId}.`)
    }

    if (subscriptionId) {
      const { error: sessionError } = await admin
        .from('cakto_checkout_sessions')
        .update({
          cakto_subscription_id: subscriptionId,
          last_paid_order_id: orderId,
        })
        .eq('id', session.id)

      if (sessionError) throw new Error(`Failed to link Cakto subscription: ${sessionError.message}`)
    } else {
      const { error: sessionError } = await admin
        .from('cakto_checkout_sessions')
        .update({ last_paid_order_id: orderId })
        .eq('id', session.id)

      if (sessionError) throw new Error(`Failed to update checkout session: ${sessionError.message}`)
    }

    const paidPeriodEnd = new Date(addOneMonth(typeof data.paidAt === 'string' ? data.paidAt : null))
    paidPeriodEnd.setUTCDate(paidPeriodEnd.getUTCDate() + RENEWAL_GRACE_DAYS)
    const expiresAt = paidPeriodEnd.toISOString()
    const { error: grantError } = await admin.rpc('grant_premium_access', {
      p_user_id: session.user_id,
      p_expires_at: expiresAt,
    })

    if (grantError) throw new Error(`Failed to activate Premium: ${grantError.message}`)
    return { processed: true }
  }

  if (event === 'refund' || event === 'chargeback') {
    if (product?.id !== caktoProductId) {
      return { processed: false }
    }

    const orderId = typeof data.id === 'string' ? data.id : ''
    const session = await findCheckoutSession(admin, data)
    if (!session || !orderId || session.last_paid_order_id !== orderId) {
      return { processed: false }
    }

    const { error: revokeError } = await admin.rpc('revoke_premium_access', {
      p_user_id: session.user_id,
    })
    if (revokeError) throw new Error(`Failed to revoke Premium: ${revokeError.message}`)
    return { processed: true }
  }

  return { processed: false }
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  const secret = Deno.env.get('CAKTO_WEBHOOK_SECRET')
  const caktoProductId = Deno.env.get('CAKTO_PRODUCT_ID')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const timestamp = request.headers.get('X-Cakto-Timestamp') ?? ''
  const signature = request.headers.get('X-Cakto-Signature') ?? ''

  if (!secret || !caktoProductId || !supabaseUrl || !serviceRoleKey) {
    console.error('Cakto webhook server configuration is incomplete.')
    return jsonResponse({ error: 'Webhook não configurado no servidor.' }, 500)
  }

  const body = new Uint8Array(await request.arrayBuffer())
  if (!signature || !await verifySignature(body, timestamp, signature, secret)) {
    return jsonResponse({ error: 'Assinatura do webhook inválida.' }, 401)
  }

  let payload: unknown
  try {
    payload = JSON.parse(new TextDecoder().decode(body))
  } catch {
    return jsonResponse({ error: 'JSON inválido.' }, 400)
  }

  if (!isObject(payload) || typeof payload.event !== 'string') {
    return jsonResponse({ error: 'Evento Cakto inválido.' }, 400)
  }

  const orderData = Array.isArray(payload.data) ? payload.data : [payload.data]
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  try {
    const results = []
    for (const item of orderData) {
      if (!isObject(item)) {
        results.push({ processed: false })
        continue
      }

      results.push(await processOrder(admin, payload.event, item, caktoProductId))
    }

    return jsonResponse({ received: true, results }, 200)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected Cakto webhook processing error.'
    console.error(message)
    return jsonResponse({ error: 'Não foi possível processar o evento de pagamento.' }, 500)
  }
})
