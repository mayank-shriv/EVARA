import assert from 'node:assert/strict'
import test from 'node:test'
import { bagTotal, emptyShop, readShop, saveShop, updateShop } from '../src/shop.js'

const start = { bag: [{ id: 'a', quantity: 2 }], favorites: ['b'] }

test('adding merges lines, preserves the original shop and caps quantities at ten', () => {
  const added = updateShop(start, { type: 'add', id: 'b' })
  const capped = updateShop(added, { type: 'add', id: 'a', quantity: 9 })
  assert.deepEqual(capped.bag, [{ id: 'a', quantity: 10 }, { id: 'b', quantity: 1 }])
  assert.deepEqual(start.bag, [{ id: 'a', quantity: 2 }])
  assert.equal(added.bag[0].quantity, 2)
  assert.equal(bagTotal(capped.bag, [{ id: 'a', price: 950 }, { id: 'b', price: 1200 }]), 10700)
})

test('setting quantity replaces the amount and removes a line at zero', () => {
  const set = quantity => updateShop(start, { type: 'setQuantity', id: 'a', quantity })
  assert.equal(set(4).bag[0].quantity, 4)
  assert.equal(set(12).bag[0].quantity, 10)
  assert.deepEqual(set(0), { bag: [], favorites: ['b'] })
  for (const value of [-1, 1.5, '3', NaN, undefined]) assert.equal(set(value), start)
})

test('favorites toggle independently of the shopping bag', () => {
  const added = updateShop(start, { type: 'toggleFavorite', id: 'a' })
  const removed = updateShop(added, { type: 'toggleFavorite', id: 'b' })
  assert.deepEqual(removed.favorites, ['a'])
  assert.deepEqual(removed.bag, start.bag)
  assert.deepEqual(updateShop(removed, { type: 'clearBag' }), { bag: [], favorites: ['a'] })
  assert.deepEqual(start.favorites, ['b'])
})

test('browser storage round trip keeps known products and cleans malformed records', () => {
  const items = new Map()
  const storage = { getItem: key => items.get(key), setItem: (key, value) => items.set(key, value) }
  saveShop(storage, start)
  assert.deepEqual(readShop(storage, ['a', 'b']), start)
  saveShop(storage, {
    favorites: ['b', 'b', 'discontinued', null],
    bag: [null, { id: 'a' }, { id: 'b', quantity: -1 }, { id: 'discontinued', quantity: 1 },
      { id: 'a', quantity: 4 }, { id: 'a', quantity: 8 }],
  })
  assert.deepEqual(readShop(storage, ['a', 'b']), {
    favorites: ['b'], bag: [{ id: 'a', quantity: 10 }],
  })
})

test('missing, corrupt or disabled storage leaves the shop usable', () => {
  const denied = () => { throw new Error('Storage blocked') }
  for (const storage of [undefined, { getItem: () => '{' }, { getItem: denied, setItem: denied }]) {
    assert.deepEqual(readShop(storage, ['a']), emptyShop())
    assert.doesNotThrow(() => saveShop(storage, start))
  }
})
