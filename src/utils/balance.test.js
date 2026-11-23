import assert from 'node:assert/strict'
import { test } from 'node:test'

import { adjustmentFor, displayedBalance } from './balance.js'

test('sem saldo manual, não há saldo exibido manual', () => {
  assert.equal(displayedBalance(500, null), null)
})

test('definir o saldo mostra exatamente o valor definido', () => {
  const calculated = 1200 - 450 // receitas - despesas
  const adjustment = adjustmentFor(3000, calculated)
  assert.equal(displayedBalance(calculated, adjustment), 3000)
})

test('nova despesa depois de definir o saldo diminui o saldo', () => {
  const adjustment = adjustmentFor(3000, 750)
  assert.equal(displayedBalance(750 - 89.9, adjustment), 2910.1)
})

test('nova receita depois de definir o saldo aumenta o saldo', () => {
  const adjustment = adjustmentFor(3000, 750)
  assert.equal(displayedBalance(750 + 250, adjustment), 3250)
})

test('centavos não acumulam erro de ponto flutuante', () => {
  const adjustment = adjustmentFor(100.3, 0.1)
  assert.equal(displayedBalance(0.1 + 0.2, adjustment), 100.5)
})
