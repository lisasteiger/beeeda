import test from 'node:test'
import assert from 'node:assert/strict'
import { manualOrderProduct } from '../shared/manual-order.ts'
import { cartUnitPrice, validateCart, shippingCents } from '../shared/shop.ts'
test('manual orders retain amount and note and only their own shipping is free', () => {
  const [line] = validateCart([{ productId: 'bstll', quantity: 1, amountCents: 4500, note: ' Mütze ' }])
  assert.equal(line.note, 'Mütze')
  assert.equal(cartUnitPrice(manualOrderProduct, line), 4500)
  assert.equal(shippingCents([{ ...manualOrderProduct, quantity: 1 }]), 0)
  assert.equal(shippingCents([{ ...manualOrderProduct, quantity: 1 }, { quantity: 1 }]), 750)
  assert.equal(shippingCents([{ ...manualOrderProduct, quantity: 1 }, { quantity: 1, customAmount: true }]), 200)
  for (const amountCents of [0, -1, 100001, 123.4]) assert.throws(() => cartUnitPrice(manualOrderProduct, { amountCents }))
  assert.throws(() => validateCart([{ ...line, note: 'x'.repeat(501) }]))
  assert.throws(() => validateCart([{ ...line, productId: 'other' }]))
})

test('individual manual items keep distinct amounts and notes', () => {
  const ids = ['bstll-12345678-1234-4234-8234-123456789012', 'bstll-12345678-1234-4234-8234-123456789013']
  const lines = validateCart(ids.map((productId, i) => ({ productId, quantity: 1, amountCents: i ? 3000 : 4500, note: i ? 'Shirt' : 'Mütze' })))
  assert.equal(lines.length, 2)
  assert.equal(lines[0].note, 'Mütze')
  assert.equal(lines[1].amountCents, 3000)
})
