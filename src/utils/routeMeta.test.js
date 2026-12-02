import assert from 'node:assert/strict'
import test from 'node:test'

import { DEFAULT_META, getRouteMeta, isKnownPath } from './routeMeta.js'

test('home pública usa o título padrão e pode ser indexada', () => {
  const meta = getRouteMeta('/', { loggedIn: false })
  assert.equal(meta.title, DEFAULT_META.title)
  assert.equal(meta.robots, 'index,follow')
  assert.equal(meta.canonical, 'https://www.financetrackbr.com.br/')
})

test('páginas legais têm título próprio e canonical', () => {
  for (const path of ['/privacidade', '/termos', '/cancelamento']) {
    const meta = getRouteMeta(path)
    assert.match(meta.title, /\| FinanceTrack$/)
    assert.notEqual(meta.title, DEFAULT_META.title)
    assert.equal(meta.canonical, `https://www.financetrackbr.com.br${path}`)
  }
  assert.equal(getRouteMeta('/termos/').canonical, 'https://www.financetrackbr.com.br/termos')
})

test('telas do app não vão para o Google', () => {
  assert.equal(getRouteMeta('/transactions', { loggedIn: true }).robots, 'noindex,nofollow')
  assert.equal(getRouteMeta('/transactions', { loggedIn: true }).title, 'Transações | FinanceTrack')
  assert.equal(getRouteMeta('/goals', { loggedIn: false }).robots, 'noindex,nofollow')
})

test('endereço inexistente vira 404 com noindex', () => {
  const meta = getRouteMeta('/qualquer-coisa')
  assert.match(meta.title, /não encontrada/)
  assert.equal(meta.robots, 'noindex,nofollow')
  assert.equal(isKnownPath('/qualquer-coisa'), false)
  assert.equal(isKnownPath('/cards'), true)
  assert.equal(isKnownPath('/termos'), true)
})
