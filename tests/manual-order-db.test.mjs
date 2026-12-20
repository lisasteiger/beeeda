import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
test('database accepts free shipping for manual orders and rejects it for ordinary products', async () => {
  const db = new PGlite()
  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
    for (const file of ['202610070001_shop.sql', '202611060001_flat_shipping.sql', '202612050001_manual_order_free_shipping.sql', '202612070001_bstll_no_shipping.sql', '202612070002_bstll_multiple_items.sql']) {
      await db.exec(await readFile(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8'))
    }
    await db.exec("insert into inventory(product_id,on_hand) values ('bstll',99),('ordinary',1)")
    const reserve = productId => db.query('select * from shop_reserve($1,$2,$3,$4::jsonb,0,$5::jsonb)', [randomUUID(), randomUUID(), randomUUID(), JSON.stringify([{ productId, quantity: 1, priceCents: 95600, name: 'Bestellung' }]), '{}'])
    const result = await reserve('bstll')
    assert.equal(result.rows[0].total_cents, 95600)
    assert.equal(result.rows[0].shipping_cents, 0)
    await assert.rejects(reserve('ordinary'), /invalid_cart/)
    const ids = ['bstll-' + randomUUID(), 'bstll-' + randomUUID()]
    for (const id of ids) await db.query('insert into inventory(product_id,on_hand) values ($1,99)', [id])
    const items = ids.map((productId, i) => ({ productId, quantity: 1, priceCents: i ? 3000 : 4500, name: i ? 'Shirt' : 'Mütze', note: i ? 'Rot' : 'Blau' }))
    const combined = await db.query('select * from shop_reserve($1,$2,$3,$4::jsonb,0,$5::jsonb)', [randomUUID(), randomUUID(), randomUUID(), JSON.stringify(items), '{}'])
    assert.equal(combined.rows[0].total_cents, 7500)
    assert.deepEqual(combined.rows[0].items, items)
  } finally { await db.close() }
})
