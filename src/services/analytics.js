// Medição de anúncios (Meta Pixel). Só liga quando VITE_META_PIXEL_ID existe E a
// pessoa aceitou a medição (LGPD). Sem isso, nada é carregado nem enviado.
import { mergeFirstTouch, parseAttribution } from '@/services/attribution'

const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID
const CONSENT_KEY = 'finance-track:analytics-consent'
const ATTRIBUTION_KEY = 'finance-track:attribution'
const ACTIVATED_KEY = 'finance-track:activated'
const CHECKOUT_KEY = 'finance-track:checkout-started'
const PURCHASED_KEY = 'finance-track:purchased'
const CHECKOUT_TTL_MS = 7 * 24 * 60 * 60 * 1000
const PREMIUM_PRICE = 29.9

export const analyticsEnabled = Boolean(PIXEL_ID)

function readStorage(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // armazenamento bloqueado: a medição simplesmente não persiste
  }
}

export function getConsent() {
  const value = readStorage(CONSENT_KEY)
  return value === 'granted' || value === 'denied' ? value : null
}

function loadPixel() {
  if (!PIXEL_ID || typeof window === 'undefined' || window.fbq) return

  const fbq = function fbq(...args) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  }
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  fbq('init', PIXEL_ID)
  fbq('track', 'PageView')
}

export function setConsent(granted) {
  writeStorage(CONSENT_KEY, granted ? 'granted' : 'denied')
  if (granted) loadPixel()
}

// Apaga a escolha para o aviso de cookies aparecer de novo (revogar consentimento).
export function resetConsent() {
  try {
    window.localStorage.removeItem(CONSENT_KEY)
  } catch {
    // armazenamento bloqueado: nada a apagar
  }
}

export function getAttribution() {
  try {
    return JSON.parse(readStorage(ATTRIBUTION_KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

// Chamar uma vez ao abrir o app. A origem é guardada mesmo sem consentimento do
// pixel: fica só neste navegador e depois vai para o cadastro (dado nosso, não do Meta).
export function initAnalytics() {
  if (typeof window === 'undefined') return

  const merged = mergeFirstTouch(getAttribution(), parseAttribution(window.location.search))
  if (Object.keys(merged).length > 0) writeStorage(ATTRIBUTION_KEY, JSON.stringify(merged))

  if (getConsent() === 'granted') loadPixel()
}

function track(event, params) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  window.fbq('track', event, params)
}

function trackCustom(event, params) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  window.fbq('trackCustom', event, params)
}

export function trackSignUp() {
  track('CompleteRegistration', { content_name: 'free_signup', status: true })
}

// Primeira transação ou importação: sinal de que a pessoa realmente usou o app.
// Dispara uma vez por usuário neste navegador.
export function trackActivation(userId) {
  if (!userId) return
  const key = `${ACTIVATED_KEY}:${userId}`
  if (readStorage(key)) return
  writeStorage(key, '1')
  trackCustom('Activation')
}

// Marca que a pessoa foi para o checkout e dá um instante para o envio sair
// antes do navegador trocar de página.
export async function trackCheckoutStarted() {
  writeStorage(CHECKOUT_KEY, String(Date.now()))
  track('InitiateCheckout', { value: PREMIUM_PRICE, currency: 'BRL' })
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
}

// Compra só conta se a pessoa saiu daqui para o checkout (até 7 dias antes) e o
// webhook da Cakto já a tornou Premium. Quem já era Premium não dispara de novo.
export function trackPurchaseIfCheckedOut(userId) {
  if (!userId) return
  const started = Number(readStorage(CHECKOUT_KEY))
  if (!started || Date.now() - started > CHECKOUT_TTL_MS) return

  const key = `${PURCHASED_KEY}:${userId}`
  if (readStorage(key)) return
  writeStorage(key, '1')
  track('Purchase', { value: PREMIUM_PRICE, currency: 'BRL', content_name: 'premium_monthly' })
}
