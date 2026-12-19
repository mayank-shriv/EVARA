import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { products, searchProducts, moods, productById } from '../src/catalog.js'

test('search matches by name, family and notes, ignoring case and extra spaces', () => {
  assert.deepEqual(searchProducts('   NOor   '), [productById.noor])
  assert.deepEqual(searchProducts('fresh  green tea'), [productById.vana])
  assert.deepEqual(searchProducts('Amber'), [productById.noor, productById.shaam])
  assert.deepEqual(searchProducts(''), products)
  assert.deepEqual(searchProducts('missing scent'), [])
})

test('all scent finder choices lead to products and every scent has an image', () => {
  const choices = moods.flatMap(item => item.choices)
  assert.deepEqual(new Set(choices), new Set(Object.keys(productById)))
  for (const { id } of products) {
    assert.ok(existsSync(new URL(`../public/images/${id}.webp`, import.meta.url)), id)
  }
})
