import assert from 'node:assert/strict'
import test from 'node:test'

import { buildNotifications } from './notifications.js'

const now = new Date(2026, 11, 10, 12, 0, 0) // 10/12/2026
const noAnnouncements = { announcements: [] }

test('conta nova pede o primeiro lançamento', () => {
  const items = buildNotifications({ ...noAnnouncements, now })
  assert.equal(items.length, 1)
  assert.equal(items[0].id, 'activity:first')
})

test('faturas abertas: vencida, vencendo e longe', () => {
  const items = buildNotifications({
    ...noAnnouncements,
    now,
    transactions: [{ type: 'expense', category: 'Mercado', amount: 10, date: '2026-12-09' }],
    invoices: [
      { id: 'a', status: 'open', amount: 100, due_date: '2026-12-07' },
      { id: 'b', status: 'open', amount: 200, due_date: '2026-12-11' },
      { id: 'c', status: 'open', amount: 300, due_date: '2026-12-30' },
      { id: 'd', status: 'paid', amount: 400, due_date: '2026-12-08' },
    ],
  })
  assert.deepEqual(items.map((item) => item.id), ['invoice:a:2026-12-07', 'invoice:b:2026-12-11'])
  assert.equal(items[0].tone, 'danger')
  assert.match(items[1].title, /vence amanhã/)
})

test('orçamento só avisa para Premium', () => {
  const base = {
    ...noAnnouncements,
    now,
    transactions: [
      { type: 'expense', category: 'Mercado', amount: 450, date: '2026-12-02' },
      { type: 'expense', category: 'Lazer', amount: 120, date: '2026-12-03' },
      { type: 'expense', category: 'Mercado', amount: 900, date: '2026-11-20' },
      { type: 'expense', category: 'Transporte', amount: 5, date: '2026-12-09' },
    ],
    budgets: [
      { category: 'Mercado', amount: 500 },
      { category: 'Lazer', amount: 100 },
    ],
  }
  assert.equal(buildNotifications({ ...base, isPremium: false }).length, 0)
  const premium = buildNotifications({ ...base, isPremium: true })
  assert.deepEqual(premium.map((item) => item.id), [
    'budget:Mercado:2026-12:near',
    'budget:Lazer:2026-12:over',
  ])
})

test('lembra de lançar quando passa uma semana sem movimento', () => {
  const stale = buildNotifications({
    ...noAnnouncements,
    now,
    transactions: [{ type: 'expense', category: 'Mercado', amount: 10, date: '2026-12-01' }],
  })
  assert.equal(stale.length, 1)
  assert.match(stale[0].title, /9 dias/)
  const fresh = buildNotifications({
    ...noAnnouncements,
    now,
    transactions: [{ type: 'expense', category: 'Mercado', amount: 10, date: '2026-12-06' }],
  })
  assert.equal(fresh.length, 0)
})

test('anúncios ficam por último', () => {
  const items = buildNotifications({ now, transactions: [{ type: 'expense', category: 'A', amount: 1, date: '2026-12-10' }] })
  assert.equal(items.at(-1).id, 'announce:financetrack-ia')
})
