import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newShift, career, settle, tick, gates } from '../src/state.js'
import { ensureRoster } from '../src/coordination.js'
import {
  advanceNetwork,
  networkBoard,
  selectedStand,
  networkCameraUI,
  networkReport,
  settleNetwork,
} from '../src/network.js'
import { rosterUI } from '../src/rosterUI.js'
const full = () => newShift({ ...career(), day: 17, gates: 10, level: 20 }, 'pacifica')
const en = (a, b) => a
const zh = (a, b) => b

test('Every further open gate rotates once alongside the full neighbor. New A1 and A2 stay quiet.', () => {
  for (const n of [1, 2, 3, 5, 10]) {
    const s = newShift({ ...career(), day: 17, level: 20, gates: n }, false, gates[n - 1])
    if (n < 3) {
      assert.equal(s.network, undefined)
      continue
    }
    assert.deepEqual(
      s.network.stands.filter((r) => gates.includes(r.gate)).map((r) => r.gate),
      gates.slice(0, n).filter((g) => g !== s.f.gate && g !== s.neighbor.f.gate),
    )
    assert.ok(s.network.stands.some((r) => r.kind === 'cargo'))
    assert.equal(
      s.network.stands.some((r) => r.kind === 'executive'),
      n >= 5,
    )
    assert.ok(new Set(s.network.stands.map((r) => r.stage)).size > 1)
    const original = s.network
    ensureRoster(s)
    assert.equal(s.network, original)
  }
})

test('Crew progress, unique loads and actual movements survive a save and fast forwarding. No offscreen stand takes player or neighbor credit.', () => {
  const s = full(),
    exact = full()
  const before = structuredClone([s.ps, s.neighbor, s.c])
  advanceNetwork(s, 387)
  advanceNetwork(exact, 81.25)
  const loaded = JSON.parse(JSON.stringify(exact))
  ensureRoster(loaded)
  for (let t = 81.25; t < 387; t += 0.25) advanceNetwork(loaded, 0.25)
  assert.deepEqual(loaded.network, s.network)
  assert.deepEqual([s.ps, s.neighbor, s.c], before)
  const net = s.network
  const ids = net.stands.flatMap((r) => [...r.manifest, ...r.incoming].map((p) => p.ref))
  assert.equal(new Set(ids).size, ids.length)
  for (const r of net.stands) {
    assert.ok(r.departures >= 1 && r.landings >= 1)
    assert.equal(r.crew.scanned, r.manifest.filter((p) => p.state !== 'waiting').length)
    assert.equal(r.aboard, r.manifest.filter((p) => p.state === 'aboard').length)
    assert.ok(r.manifest.length <= r.capacity)
    assert.equal(r.crew.unloaded, r.incoming.filter((p) => p.through).length)
    assert.equal(
      net.receipts.filter((t) => t.gate === r.gate).reduce((n, t) => n + t.amount, 0),
      r.income,
    )
  }
  assert.equal(new Set(net.receipts.map((t) => t.flight)).size, net.receipts.length)
  assert.ok(net.receipts.every((t, i) => !i || t.at >= net.receipts[i - 1].at))
})

test('A cargo pallet clears the belt before being counted. Service credits wait for a completed movement and settle once.', () => {
  const s = full(),
    r = s.network.stands.find((r) => r.kind === 'cargo')
  const item = r.manifest.find((p) => p.start > r.age)
  const n = r.manifest.indexOf(item)
  advanceNetwork(s, item.start - r.age + 3.99)
  assert.equal(r.aboard, n)
  assert.equal(item.state, 'passing')
  advanceNetwork(s, 0.01)
  assert.equal(r.aboard, n + 1)
  assert.equal(item.state, 'aboard')
  advanceNetwork(s, 173.99 - r.age)
  assert.equal(r.income, 0)
  assert.equal(r.crew.loaded, r.loads)
  assert.equal(r.crew.unloaded, r.incoming.length)
  advanceNetwork(s, 0.01)
  assert.equal(r.departures, 1)
  assert.equal(s.network.receipts.at(-1).count, r.loads)
  assert.ok(r.income > 0)
  assert.equal(s.c.credits, 0)
  const ledger = {}
  settleNetwork(s, ledger)
  settleNetwork(s, ledger)
  assert.equal(ledger.cargo, r.income)
  assert.equal(s.c.credits, 0)
})
test('All other cameras expose bilingual live counts with no simulation side effects. The debrief pays stand and neighbor earnings separately.', () => {
  const s = full()
  assert.match(networkBoard(s, en), /Other stands/)
  assert.match(rosterUI(s, true, 'page'), /其他机位/)
  assert.equal(networkReport(s, en), '')
  const before = structuredClone(s.network)
  for (const r of s.network.stands) {
    s.watchNeighbor = 'network-' + r.gate
    assert.equal(selectedStand(s), r)
    assert.ok(networkCameraUI(s, en, '2:30').includes(r.gate))
    assert.match(networkCameraUI(s, zh, '2:30'), /服务费/)
  }
  s.watchNeighbor = 'gate'
  assert.equal(selectedStand(s), undefined)
  assert.deepEqual(s.network, before)
  tick(s, 215)
  assert.equal(s.network.clock, 215)
  settle(s)
  const { ledger } = s.result
  assert.equal(
    ledger.network + ledger.cargo + ledger.executive,
    s.network.stands.reduce((n, r) => n + r.income, 0),
  )
  assert.equal(ledger.adjacent, s.neighbor.income)
  assert.equal(
    Object.values(ledger).reduce((a, b) => a + b, 0),
    s.c.credits,
  )
  assert.match(networkReport(s, en), /Charter/)
  assert.match(networkReport(s, zh), /货运/)
  const balance = s.c.credits
  advanceNetwork(s, 200)
  settle(s)
  assert.equal(s.network.clock, 215)
  assert.equal(s.c.credits, balance)
})

import { PerspectiveCamera } from 'three'
import { standCamera } from '../src/networkView.js'

test('Camera follow and parking transitions remain finite across all extra stands, including charter and cargo.', () => {
  const s = full()
  const camera = new PerspectiveCamera()
  assert.equal(standCamera(s, camera, false), false)
  for (let time = 0; time <= 275; time += 5) {
    for (const r of s.network.stands) {
      s.watchNeighbor = 'network-' + r.gate
      for (const narrow of [true, false]) {
        assert.ok(standCamera(s, camera, narrow))
        assert.ok(camera.position.toArray().every(Number.isFinite))
        assert.ok(camera.quaternion.toArray().every(Number.isFinite))
        if (r.kind === 'cargo' || r.kind === 'executive') assert.ok(camera.position.z < -35)
        else assert.ok(camera.position.z < -7)
      }
    }
    advanceNetwork(s, 5)
  }
})
