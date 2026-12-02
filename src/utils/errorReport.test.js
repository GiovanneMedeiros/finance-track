import assert from 'node:assert/strict'
import test from 'node:test'

import { buildErrorPayload, cleanUrl, isIgnorableError } from './errorReport.js'

test('tira parâmetros e fragmento do endereço', () => {
  assert.equal(cleanUrl('https://www.financetrackbr.com.br/cards?token=abc#access_token=xyz'), 'https://www.financetrackbr.com.br/cards')
})

test('corta textos longos e guarda só o necessário', () => {
  const error = new Error('x'.repeat(900))
  const payload = buildErrorPayload(error, { url: 'https://a.com/p?q=1', userAgent: 'u'.repeat(500), userId: 'abc' })
  assert.equal(payload.message.length, 500)
  assert.ok(payload.stack.length <= 4000)
  assert.equal(payload.url, 'https://a.com/p')
  assert.equal(payload.user_agent.length, 300)
  assert.equal(payload.user_id, 'abc')
})

test('ruído conhecido não é reportado', () => {
  assert.equal(isIgnorableError('ResizeObserver loop completed with undelivered notifications.'), true)
  assert.equal(isIgnorableError('Failed to fetch dynamically imported module: https://x/assets/a.js'), true)
  assert.equal(buildErrorPayload(new Error('Script error.')), null)
  assert.equal(buildErrorPayload('Load failed'), null)
})

test('aceita string e objeto sem stack', () => {
  assert.equal(buildErrorPayload('Algo quebrou').message, 'Algo quebrou')
  assert.equal(buildErrorPayload({ message: 'Rejeição' }).stack, null)
  assert.equal(buildErrorPayload(new Error('Boom')).user_id, null)
})
