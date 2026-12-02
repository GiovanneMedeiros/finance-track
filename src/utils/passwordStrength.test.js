import assert from 'node:assert/strict'
import test from 'node:test'

import { getPasswordStrength } from './passwordStrength.js'

test('senha vazia não tem nível', () => {
  assert.equal(getPasswordStrength('').empty, true)
})

test('senhas comuns e só numéricas são muito fracas ou fracas', () => {
  assert.equal(getPasswordStrength('123456').score, 0)
  assert.equal(getPasswordStrength('senha123').score, 0)
  assert.ok(getPasswordStrength('84736251').score <= 1)
})

test('senha curta só com letras é fraca', () => {
  assert.ok(getPasswordStrength('abcdef').score <= 1)
  assert.ok(getPasswordStrength('gatinho').score <= 1)
})

test('misturar tipos e aumentar o tamanho sobe o nível', () => {
  const media = getPasswordStrength('Gatinho8').score
  const forte = getPasswordStrength('Gatinho!Pula8x').score
  const muitoForte = getPasswordStrength('c0ração-Verde#Mar92').score
  assert.ok(media >= 2)
  assert.ok(forte >= 3)
  assert.equal(muitoForte, 4)
  assert.ok(muitoForte >= forte && forte >= media)
})

test('repetições e sequências derrubam a pontuação', () => {
  assert.ok(getPasswordStrength('Aaaaaaaa1!').score < getPasswordStrength('Axbycz9!Qk').score)
  assert.ok(getPasswordStrength('Abcd1234!x').score < getPasswordStrength('Mzqp7361!x').score)
})

test('dá uma dica enquanto não está muito forte', () => {
  assert.match(getPasswordStrength('abc').hint, /8 ou mais/)
  assert.ok(getPasswordStrength('senha123').hint.length > 0)
})
