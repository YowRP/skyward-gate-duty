import test from 'node:test'
import assert from 'node:assert/strict'
import { createNeighbor, advanceNeighbor } from '../src/neighbor.js'
import { taxiTime, deck, stand, yaw } from '../src/apron.js'
import { neighborTaxi } from '../src/neighborStand.js'
import { servicePose } from '../src/rampService.js'
import { gates } from '../src/layout.js'

function setup(gate = 'A1', upgraded = false) {
  const c = {
    gates: Math.max(2, gates.indexOf(gate) + 1),
    bought: upgraded ? ['gate'] : [],
    day: 8,
  }
  const f = { gate, airline: 'pine', port: 6 }
  return { c, f }
}

test('A1 starts alone, then one independent service runs next door', () => {
  const s = setup()
  s.c.gates = 1
  assert.equal(createNeighbor(s), null)
  advanceNeighbor(null, s.c, 14)
  for (const [i, gate] of gates.entries()) {
    const player = setup(gate)
    if (i % 2) player.f = { gate, airline: 'aurora', port: 5 }
    const n = createNeighbor(player)
    assert.equal(n.f.gate, gates[i === 0 ? 1 : i - 1])
    assert.notEqual(n.f.port, player.f.port)
    assert.notEqual(n.f.airline, player.f.airline)
    assert.equal(n.ps.length, 10)
    assert.equal(new Set(n.ps.map((p) => p.name)).size, 10)
    assert.equal(new Set(n.ps.map((p) => p.zh)).size, 10)
    assert.equal(new Set(n.ps.map((p) => p.seat)).size, 10)
    assert.equal(n.stage, 'arrival')
  }
})

test('The queue stays spaced through the scanner, gate door, stairs or lift and cabin', () => {
  for (const [gate, upgraded] of [
    ['A1', false],
    ['A2', false],
    ['A2', true],
  ]) {
    const s = setup(gate, upgraded),
      n = createNeighbor(s)
    const paths = n.ps.map(() => new Set())
    let peak = 0
    advanceNeighbor(n, s.c, 10)
    assert.equal(n.stage, 'boarding')
    for (let i = 0; i < 75 * 30; i++) {
      advanceNeighbor(n, s.c, 1 / 30)
      assert.ok(n.ps.filter((p) => p.state === 'scan').length <= 1)
      peak = Math.max(peak, n.queue.length)
      for (const p of n.ps) {
        paths[p.id].add(p.phase)
        if (p.state === 'aboard') continue
        for (const q of n.ps) {
          if (q.id >= p.id || q.state === 'aboard') continue
          assert.ok(Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > 1)
        }
      }
    }
    assert.ok(peak >= 2)
    assert.equal(n.queue.length, 0)
    for (const p of n.ps) {
      assert.equal(p.state, 'aboard')
      assert.ok(p.boardedAt > p.scannedAt + 9)
      assert.equal(p.y, deck * n.scale)
      const expected = p.id === 7 ? ['liftIn', 'lift', 'liftOut'] : ['stairs', 'platform']
      assert.deepEqual([...paths[p.id]], ['terminal', 'exit', 'apron', ...expected, 'cabin', 'inside'])
    }
  }
})

test('Extra staff speed subsequent checks without changing passenger identity or taxi timing', () => {
  const s = setup(),
    solo = createNeighbor(s)
  advanceNeighbor(solo, s.c, 23)
  const helped = structuredClone(solo)
  helped.expedite = true
  for (const n of [solo, helped]) {
    advanceNeighbor(n, s.c, 63)
    assert.equal(n.stage, 'closed')
    assert.equal(taxiTime(n), 0)
    assert.ok(n.ps.every((p) => p.state === 'aboard'))
    advanceNeighbor(n, s.c, 8)
    assert.equal(taxiTime(n), 8)
  }
  assert.equal(helped.ps[7].scannedAt, solo.ps[7].scannedAt)
  assert.ok(helped.ps[9].scannedAt < solo.ps[9].scannedAt)
  assert.deepEqual(
    helped.ps.map((p) => p.name),
    solo.ps.map((p) => p.name),
  )
})

test('Fast-forward, tiny steps and a save during the lift agree without changing player data', () => {
  const s = setup(),
    original = structuredClone(s),
    direct = createNeighbor(s)
  let resumed = createNeighbor(s)
  for (let i = 0; i < 1200 && resumed.ps[7].phase !== 'lift'; i++) advanceNeighbor(resumed, s.c, 1 / 30)
  assert.equal(resumed.ps[7].phase, 'lift')
  resumed = JSON.parse(JSON.stringify(resumed))
  advanceNeighbor(resumed, s.c, 102 - resumed.elapsed)
  advanceNeighbor(direct, s.c, 102)
  assert.equal(direct.stage, 'departed')
  assert.deepEqual(resumed, direct)
  advanceNeighbor(resumed, s.c, 0)
  assert.deepEqual(resumed, direct)
  assert.deepEqual(s, original)
})

test('Arrivals roll to either stand, step down the stairs, bypass the scanner and leave before taxi', () => {
  for (const gate of ['A1', 'A2', 'A3']) {
    const s = setup(gate)
    const n = createNeighbor(s),
      dx = gate === 'A1' ? 24 : -24
    const first = n.f.number
    advanceNeighbor(n, s.c, 102)
    const rate = gate === 'A2' ? 10 : 18
    assert.equal(n.departures, 1)
    assert.equal(n.income, rate)
    assert.equal(n.lastDeparture.number, first)
    advanceNeighbor(n, s.c, 4)
    assert.equal(n.stage, 'inbound')
    assert.notEqual(n.f.number, first)
    assert.equal(n.from.port, n.lastDeparture.port)
    const st = stand({ f: n.f, c: s.c })
    const traces = n.arrivals.map(() => new Set())
    const services = new Set()
    for (let i = 0; i < 136 * 30; i++) {
      const at = neighborTaxi(n, s.c, dx)
      if (n.stage === 'inbound') {
        assert.ok(Math.abs(at.x - 4) > 19)
        const previous = at
        const copy = { ...n, elapsed: n.elapsed + 1 / 30 }
        const next = neighborTaxi(copy, s.c, dx)
        const forward =
          -(next.x - previous.x) * Math.cos(at.yaw) + (next.z - previous.z) * Math.sin(at.yaw)
        assert.ok(forward >= -1e-8)
      }
      if (n.elapsed === n.parkedAt) {
        assert.deepEqual(at, { x: st.x + dx, z: st.z, yaw })
      }
      const service = servicePose(n)
      if (service.connected === 1) services.add(service.fueling ? 'fuel' : 'food')
      if (n.stage === 'boarding') assert.equal(service.visible, false)
      for (const p of n.arrivals) {
        traces[p.id].add(p.phase)
        if (p.z > -3.95 && p.z < -3) assert.ok(p.x > 3.45)
      }
      if (n.elapsed < n.openAt)
        assert.equal(
          n.ps.some((p) => p.scannedAt != null),
          false,
        )
      assert.equal(n.income, rate)
      advanceNeighbor(n, s.c, 1 / 30)
    }
    assert.deepEqual([...services], ['food', 'fuel'])
    for (const phases of traces)
      assert.deepEqual(
        [...phases],
        ['inside', 'cabin', 'platform', 'stairs', 'apron', 'exit', 'terminal', 'vestibule', 'arrived'],
      )
    assert.equal(n.arrived, n.arrivals.length)
    assert.equal(n.departures, 2)
    assert.equal(n.income, 2 * rate)
    assert.equal(n.lastDeparture.number, n.f.number)
    assert.ok(n.ps.every((p) => p.state === 'aboard' && p.boardedAt > p.scannedAt))
  }
})

test('Save during taxi, deplaning, service and onward boarding preserves timing and movement fees', () => {
  const s = setup('A1')
  const direct = createNeighbor(s)
  let n = createNeighbor(s)
  for (const time of [102, 104, 115, 127, 133, 146, 169, 227, 242, 382, 399]) {
    advanceNeighbor(n, s.c, time - n.elapsed)
    n = JSON.parse(JSON.stringify(n))
    advanceNeighbor(direct, s.c, time - direct.elapsed)
    assert.deepEqual(n, direct)
  }
  const skipped = createNeighbor(s)
  advanceNeighbor(skipped, s.c, 399)
  assert.deepEqual(n, skipped)
  assert.equal(n.departures, 3)
  assert.equal(n.income, 54)
})

test('A legacy paid departure rolls into the next arrival without double payment', () => {
  const s = setup()
  const n = createNeighbor(s)
  advanceNeighbor(n, s.c, 102)
  delete n.departures
  delete n.lastDeparture
  advanceNeighbor(n, s.c, 5)
  assert.equal(n.income, 18)
  assert.equal(n.departures, 1)
  assert.equal(n.stage, 'inbound')
})
