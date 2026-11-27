import assert from 'node:assert/strict'
import test from 'node:test'

import {
  COLLECTION_NAME_MAX_LENGTH,
  getUnorganizedCaptionIds,
  normalizeCollectionName,
  validateCollectionName,
} from '../src/lib/caption-collections.ts'

test('finds favorites that are not in any collection', () => {
  assert.deepEqual(
    getUnorganizedCaptionIds(
      ['caption-1', 'caption-2', 'caption-3'],
      [['caption-1'], ['caption-3']]
    ),
    ['caption-2']
  )
})

test('treats every favorite as unorganized when there are no collections', () => {
  assert.deepEqual(getUnorganizedCaptionIds(['caption-1', 'caption-2'], []), [
    'caption-1',
    'caption-2',
  ])
})

test('does not duplicate captions assigned to multiple collections', () => {
  assert.deepEqual(
    getUnorganizedCaptionIds(['caption-1', 'caption-2'], [['caption-1'], ['caption-1']]),
    ['caption-2']
  )
})

test('normalizes collection names', () => {
  assert.equal(normalizeCollectionName('  School   Jokes  '), 'School Jokes')
})

test('rejects empty collection names', () => {
  assert.equal(validateCollectionName('   ').error, 'Enter a collection name.')
})

test('rejects collection names above the limit', () => {
  const result = validateCollectionName('x'.repeat(COLLECTION_NAME_MAX_LENGTH + 1))
  assert.match(result.error ?? '', /characters or fewer/)
})

test('accepts a valid collection name', () => {
  assert.deepEqual(validateCollectionName('Reaction memes'), {
    name: 'Reaction memes',
    error: null,
  })
})
