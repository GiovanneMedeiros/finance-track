import assert from 'node:assert/strict'
import test from 'node:test'

import { mergeFirstTouch, parseAttribution, toSignupMetadata } from './attribution.js'

test('parseAttribution keeps only known keys and trims values', () => {
  const result = parseAttribution('?utm_source=meta&utm_campaign= teste &foo=bar&fbclid=abc')

  assert.deepEqual(result, { utm_source: 'meta', utm_campaign: 'teste', fbclid: 'abc' })
})

test('parseAttribution handles empty input and caps long values', () => {
  assert.deepEqual(parseAttribution(''), {})
  assert.deepEqual(parseAttribution(undefined), {})
  assert.equal(parseAttribution(`?utm_term=${'a'.repeat(500)}`).utm_term.length, 200)
})

test('mergeFirstTouch never overwrites an existing attribution', () => {
  assert.deepEqual(mergeFirstTouch({ utm_source: 'meta' }, { utm_source: 'google' }), { utm_source: 'meta' })
  assert.deepEqual(mergeFirstTouch({}, { utm_source: 'google' }), { utm_source: 'google' })
  assert.deepEqual(mergeFirstTouch(null, undefined), {})
})

test('toSignupMetadata prefixes keys and drops unknown ones', () => {
  assert.deepEqual(toSignupMetadata({ utm_source: 'meta', evil: 'x' }), { signup_utm_source: 'meta' })
  assert.deepEqual(toSignupMetadata(null), {})
})
