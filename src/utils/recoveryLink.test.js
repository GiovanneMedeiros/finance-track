import assert from 'node:assert/strict'
import test from 'node:test'

import { parseAuthLink } from './recoveryLink.js'

test('link de redefinição válido', () => {
  const link = parseAuthLink('#access_token=abc&refresh_token=def&expires_in=3600&token_type=bearer&type=recovery')
  assert.deepEqual(link, { recovery: true, error: null })
})

test('link expirado mostra mensagem clara e não abre a tela de nova senha', () => {
  const link = parseAuthLink('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired')
  assert.equal(link.recovery, false)
  assert.match(link.error, /expirou/)
})

test('outros erros e endereços comuns', () => {
  assert.match(parseAuthLink('#error=server_error&error_code=unexpected_failure').error, /Não foi possível/)
  assert.deepEqual(parseAuthLink('', ''), { recovery: false, error: null })
  assert.deepEqual(parseAuthLink('#type=signup&access_token=x'), { recovery: false, error: null })
})
