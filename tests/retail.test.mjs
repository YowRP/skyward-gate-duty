import test from 'node:test'
import assert from 'node:assert/strict'
import { buyTenant, shopRent, retailUI, insideRetail, retail } from '../src/retail.js'
import { path } from '../src/path.js'
import { gateX, gates } from '../src/layout.js'
import { career, newShift, openFlight, tick } from '../src/state.js'

const example = () => ({
  c: { ...career(), level: 2, credits: 200 },
  f: { gate: 'A1' },
  result: {},
  event: 0,
})

test('The single A1 lease can be changed after a shift, once per purchase, with full cost and language switching', () => {
  const s = example()
  s.c.level = 1
  assert.equal(buyTenant(s, 'books'), false)
  assert.equal(shopRent(s, 10, 5), 0)
  assert.equal(retail(null, s, false).hit, null)
  s.c.level = 2
  assert.equal(buyTenant(s, 'unknown'), false)
  assert.ok(buyTenant(s, 'books'))
  assert.equal(s.c.credits, 115)
  assert.equal(buyTenant(s, 'books'), false)
  assert.match(retailUI(s, false), /Page & Peak/)
  assert.match(retailUI(s, true), /峰页书屋/)
  assert.ok(buyTenant(s, 'gifts'))
  assert.equal(s.c.credits, 0)
  assert.equal(buyTenant(s, 'books'), false)
  const restored = JSON.parse(JSON.stringify(s))
  restored.c.credits = 900
  restored.result = null
  assert.equal(buyTenant(restored, 'books'), false)
  assert.match(retailUI(restored, true), /初雪水晶球/)
  assert.match(retailUI(restored, false), /Summit bell/)
  assert.ok(!retailUI(restored, true).includes('data-go="tenant:'))
})

test('Rent favors books on quiet shifts and gifts on busy ones, without crediting a balance directly', () => {
  const s = example()
  assert.ok(buyTenant(s, 'books'))
  const floor = shopRent(s, 0, 1),
    busy = shopRent(s, 10, () => 5)
  assert.ok(floor < busy)
  assert.ok(buyTenant(s, 'gifts'))
  assert.ok(shopRent(s, 0, 1) < floor)
  assert.ok(shopRent(s, 10, 5) > busy)
  assert.ok(shopRent(s, 10, 5) > shopRent(s, 10, 2))
  assert.equal(s.c.credits, 0)
})

test('The active shop earns once on the next completed duty and the lease survives a save', () => {
  const s = example()
  assert.ok(buyTenant(s, 'books'))
  const flight = newShift(JSON.parse(JSON.stringify(s.c)))
  assert.ok(openFlight(flight))
  tick(flight, 600)
  const record = flight.c.accounts.at(-1)
  assert.equal(record.ledger.tenant, shopRent(flight, flight.result.count, record.stars))
  const balance = flight.c.credits
  tick(flight, 600)
  assert.equal(flight.c.credits, balance)
  assert.equal(flight.c.accounts.length, 1)
})

test('The side entrance stays reachable beside the expanded lounge for every assigned gate, with a clear exit', () => {
  const s = example()
  assert.equal(insideRetail(s, -11.04, 10.15), false)
  buyTenant(s, 'gifts')
  s.c.bought = ['gate', 'hall', 'cafe']
  for (const gate of gates) {
    s.f.gate = gate
    const ox = gateX(s)
    const clear = (x, z) =>
      z > 9.02
        ? insideRetail(s, x, z)
        : x >= ox - 12 &&
          x < ox + 12 &&
          z >= -6.21 &&
          !(Math.abs(x - ox + 6.8) < 3 + 0.25 && Math.abs(z - 8.39) < 2.279 / 2 + 0.25)
    const aisle = { x: ox - 6.97, z: 5.93 },
      till = { x: ox - 8.1, z: 11.41 }
    for (const [a, b] of [
      [aisle, till],
      [till, aisle],
    ]) {
      const route = path(a, b.x, b.z, clear)
      assert.deepEqual(route.at(-1), b)
      let at = a
      for (const next of route) {
        for (let i = 1; i <= 60; i++) {
          assert.ok(clear(at.x + ((next.x - at.x) * i) / 60, at.z + ((next.z - at.z) * i) / 60))
        }
        at = next
      }
    }
    assert.ok(clear(ox - 11.06, 10.64))
    assert.equal(clear(ox - 7.65, 12.98), false)
    assert.equal(clear(ox - 7.65, 10.01), false)
  }
})
