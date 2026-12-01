import assert from 'node:assert/strict'
import test from 'node:test'

import { isChunkLoadError, reloadOnce } from './chunkErrors.js'

test('reconhece erros de carregamento de pedaço do app', () => {
  assert.equal(isChunkLoadError(new Error('Failed to fetch dynamically imported module: https://x/assets/Dashboard-abc.js')), true)
  assert.equal(isChunkLoadError(new Error('error loading dynamically imported module')), true)
  assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true)
  assert.equal(isChunkLoadError('Loading chunk 12 failed'), true)
})

test('não confunde outros erros com falha de carregamento', () => {
  assert.equal(isChunkLoadError(new Error("Cannot read properties of undefined (reading 'map')")), false)
  assert.equal(isChunkLoadError(null), false)
  assert.equal(isChunkLoadError(undefined), false)
})

function fakeStorage() {
  const data = new Map()
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
}

test('recarrega uma vez e respeita o intervalo para não entrar em loop', () => {
  const storage = fakeStorage()
  let reloads = 0
  const reload = () => { reloads += 1 }
  assert.equal(reloadOnce(storage, 1_000_000, reload), true)
  assert.equal(reloadOnce(storage, 1_005_000, reload), false)
  assert.equal(reloads, 1)
  assert.equal(reloadOnce(storage, 1_020_000, reload), true)
  assert.equal(reloads, 2)
})
