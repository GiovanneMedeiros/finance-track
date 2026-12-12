import assert from 'node:assert/strict'
import test from 'node:test'

import { parseAuthLink } from './recoveryLink.js'

test('link de redefinição válido', () => {
  const link = parseAuthLink('#access_token=abc&refresh_token=def&expires_in=3600&token_type=bearer&type=recovery')
  assert.deepEqual(link, { recovery: true, error: null, social: false })
})

test('link expirado mostra mensagem clara e não abre a tela de nova senha', () => {
  const link = parseAuthLink('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired')
  assert.equal(link.recovery, false)
  assert.match(link.error, /expirou/)
})

test('outros erros e endereços comuns', () => {
  assert.match(parseAuthLink('#error=server_error&error_code=unexpected_failure').error, /Não foi possível/)
  assert.deepEqual(parseAuthLink('', ''), { recovery: false, error: null, social: false })
  assert.deepEqual(parseAuthLink('#type=signup&access_token=x'), { recovery: false, error: null, social: false })
})

test('falha no login com o Google não é tratada como link de e-mail', () => {
  const link = parseAuthLink('#error=server_error&error_code=unexpected_failure&error_description=Unable+to+exchange+external+code%3A+4%2F0A')
  assert.equal(link.social, true)
  assert.match(link.error, /entrar com o Google/)
  assert.equal(link.recovery, false)
})
