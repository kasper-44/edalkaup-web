import test from 'node:test'
import assert from 'node:assert/strict'
import { readLiveInventory } from './readLiveInventory'

function stub(data: unknown, error: unknown = null) {
  const orders: string[] = []
  const query = {
    from(table: string) { assert.equal(table, 'cars'); return query },
    select(value: string) {
      assert.ok(value.includes('price_isk'))
      assert.doesNotMatch(value, /\*|source|original_price|price_original|price_currency|supplier|internal|verified/i)
      return query
    },
    eq(field: string, value: string) {
      assert.deepEqual([field, value], ['status', 'live'])
      return query
    },
    order(column: string) {
      orders.push(column)
      return orders.length === 3 ? { data, error } : query
    },
  }
  return { client: query as unknown as Parameters<typeof readLiveInventory>[0], orders }
}

test('a privileged read returns only approved, live inventory with images', async () => {
  const row = {
    title: 'Kia EV9', price_isk: 9490000, images: ['https://shop.invalid/photo.webp'],
    vin: '1FAFP404X1F192837', private_extra: 'hidden', price_original: 87654,
  }
  const { client, orders } = stub([
    { ...row, id: 'one', status: 'live' }, { ...row, id: 'two', status: 'sold' },
    { ...row, id: 'three', status: 'draft' }, { ...row, id: 'four', status: 'live', images: [] },
    { ...row, id: 'five' }, null,
  ])
  const rows = await readLiveInventory(client)
  assert.deepEqual(orders, ['created_at', 'last_seen_at', 'id'])
  assert.deepEqual(rows.map(r => r.id), ['one'])
  assert.doesNotMatch(JSON.stringify(rows), /hidden|87654|1FAFP404X1F192837|private_extra|vin/)
})

test('invalid responses fail closed without disclosing provider details', async () => {
  for (const { client } of [stub(null), stub({}), stub([], { message: 'private reason' })]) {
    await assert.rejects(readLiveInventory(client), { message: 'Ekki tókst að sækja bíla til sölu.' })
  }
})
