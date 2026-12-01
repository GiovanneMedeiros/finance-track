import assert from 'node:assert/strict'
import test from 'node:test'

import { isExistingAccountResponse, normalizeEmail } from './authSignup.js'

test('e-mail que já tem conta volta com identidades vazias', () => {
  assert.equal(isExistingAccountResponse({ user: { id: 'x', identities: [] }, session: null }), true)
})

test('cadastro novo (ou ainda não confirmado) tem identidades', () => {
  assert.equal(isExistingAccountResponse({ user: { id: 'x', identities: [{ provider: 'email' }] } }), false)
})

test('respostas sem identities ou sem usuário não são tratadas como repetidas', () => {
  assert.equal(isExistingAccountResponse({ user: { id: 'x' } }), false)
  assert.equal(isExistingAccountResponse({ user: null }), false)
  assert.equal(isExistingAccountResponse(null), false)
})

test('normaliza o e-mail: sem espaços e em minúsculas', () => {
  assert.equal(normalizeEmail('  Maria@Gmail.COM '), 'maria@gmail.com')
  assert.equal(normalizeEmail(undefined), undefined)
})
