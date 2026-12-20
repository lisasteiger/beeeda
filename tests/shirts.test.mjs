import test from 'node:test'
import assert from 'node:assert/strict'
import { shirtProducts, shirtMotifs, shirtGroups, shirtVariantId, shirtOrdersEnabled } from '../shared/shirts.ts'
import { validateCart, cartUnitPrice, isProductId, productSuggestions, shippingCents } from '../shared/shop.ts'

const products = shirtProducts()
test('shirt variants have unique valid IDs and only configured audience, colour and size combinations', () => {
  assert.equal(new Set(products.map(p => p.productId)).size, products.length)
  for (const product of products) {
    assert.ok(isProductId(product.productId))
    assert.equal(product.status, shirtOrdersEnabled ? 'active' : 'draft')
    assert.deepEqual(validateCart([{ productId: product.productId, quantity: 1 }]), [{ productId: product.productId, quantity: 1 }])
    assert.throws(() => cartUnitPrice(product, { amountCents: 1 }))
  }
  assert.ok(!products.some(p => p.productId === shirtVariantId('fliege', 'kids', 'red', 0, 'after')))
  assert.ok(!products.some(p => p.productId === shirtVariantId('pilz', 'adult', 'natural', 0, 'before')))
  assert.ok(!products.some(p => p.productId === shirtVariantId('pilz', 'baby', 'silver', 0, 'after')))
})
test('each shirt selection retains its options, delivery and server-controlled price', () => {
  const adult = products.find(p => p.productId === shirtVariantId('fliege', 'adult', 'natural', 1, 'before'))
  const kid = products.find(p => p.productId === shirtVariantId('pilz', 'kids', 'red', 2, 'before'))
  assert.match(adult.name, /Fliege · Erwachsene · Natural · S · Vor Weihnachten/)
  assert.match(kid.name, /Pilz · Kids · Red · M · 122–128 cm · Vor Weihnachten/)
  assert.equal(cartUnitPrice(adult, {}) + cartUnitPrice(kid, {}), 7500)
  assert.equal(shippingCents([{ ...adult, quantity: 1 }, { ...kid, quantity: 1 }]), 750)
  assert.equal(productSuggestions(products, 'anything').length, 0)
  assert.equal(shirtMotifs.filter(m => m.priceCents === 3000).length, 2)
  assert.equal(shirtGroups.find(g => g.id === 'adult').sizes.length, 6)
})
test('pullovers retain their own sizes, colours and price in sets and checkout', () => {
  const pullovers = products.filter(p => p.productId.includes('-pullover-'))
  assert.equal(pullovers.length, 2 * 3 * 7 * 2)
  assert.ok(pullovers.every(p => p.priceCents === 4000 && p.name.startsWith('Hoodie ')))
  assert.ok(!pullovers.some(p => /fliege|apfel/.test(p.productId)))
  const pulli = products.find(p => p.productId === shirtVariantId('pilz', 'pullover', 'soft-olive', 2, 'before'))
  assert.match(pulli.name, /Soft Olive · 18–24 Monate/)
  const adult = products.find(p => p.productId === shirtVariantId('fliege', 'adult', 'natural', 1, 'before'))
  assert.equal(cartUnitPrice(adult, {}) + cartUnitPrice(pulli, {}), 8500)
  assert.ok(!products.some(p => p.productId === shirtVariantId('raupe', 'pullover', 'red', 0, 'after')))
  assert.ok(!products.some(p => p.productId === shirtVariantId('pilz', 'pullover', 'black', 3, 'after')))
})
