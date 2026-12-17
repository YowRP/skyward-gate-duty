import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  career,
  openFlight,
  tick,
  manifest,
  trust,
  closeGate,
  total,
} from '../src/state.js'
import { orderOffload, extraDuty } from '../src/duty.js'
import {
  capacity,
  initBags,
  pieces,
  loadCount,
  returnedCount,
  bagSummary,
  gateCheck,
  returnPeriod,
} from '../src/bags.js'
import { taxiTime } from '../src/apron.js'
import { handle, prepare, startDuty } from '../src/dispatch.js'
import { internationalPractice } from './flightFixture.mjs'
import { groupAction } from '../src/groups.js'

const restore = (s) => JSON.parse(JSON.stringify(s))
function active() {
  const s = newShift()
  assert.ok(openFlight(s))
  return s
}

test('A1 counts checked pieces separately from travelers and freezes tags through return, reload, and debrief', () => {
  const s = active()
  const before = pieces(s).map((b) => b.tag)
  assert.deepEqual(
    s.ps.map((p) => p.checked.length),
    [2, 1, 0, 1, 3, 1, 1, 1, 0, 1],
  )
  assert.equal(new Set(before).size, 11)
  assert.ok(s.ps.every((p) => p.carryOn))
  tick(s, s.deadline)
  assert.equal(loadCount(s), 11)
  assert.deepEqual(s.noShows, [0, 8, 9])
  assert.deepEqual(s.offload.ids, [0, 9])
  assert.deepEqual(s.offload.indices, [0, 1, 10])
  assert.ok(orderOffload(s))
  assert.equal(orderOffload(s), false)
  assert.equal(s.departureView, 'film')
  let r = s
  for (const [n, k] of s.offload.indices.entries()) {
    tick(r, 4.6)
    assert.equal(returnedCount(r), n)
    assert.equal(pieces(r)[k].status, 'retrieving')
    assert.equal(loadCount(r), 10 - n)
    assert.ok(!r.bagClearance && !r.result)
    assert.equal(taxiTime(r), 0)
    r = restore(r)
    initBags(r, true)
    assert.deepEqual(
      pieces(r).map((b) => b.tag),
      before,
    )
    assert.equal(pieces(r)[k].status, 'retrieving')
    tick(r, returnPeriod - 4.6)
    assert.equal(pieces(r)[k].status, 'cart')
    assert.equal(returnedCount(r), n + 1)
  }
  assert.equal(r.bagClearance.loaded, 8)
  assert.equal(r.bagClearance.returned, 3)
  assert.ok(r.bagClearance.at <= r.departure - 16)
  tick(r, 400)
  assert.equal(r.result.totalAboard, 7)
  const archived = r.c.album.at(-1).people
  assert.deepEqual(
    archived.flatMap((p) => p.checked),
    pieces(r),
  )
  for (const p of archived)
    for (const b of p.checked) {
      assert.equal(b.owner, p.id)
      assert.equal(b.status, p.state === 'aboard' ? 'hold' : 'cart')
    }
})

test('A missing traveler with only a carry-on requires no unloading or ramp intervention', () => {
  const s = active()
  // Isolate the zero-checked case at the boarding cut-off.
  tick(s, 220)
  for (const p of s.ps) if (p.id !== 8) p.state = 'aboard'
  tick(s, 20)
  assert.deepEqual(s.noShows, [8])
  assert.equal(s.offload, undefined)
  assert.ok(!orderOffload(s))
  assert.equal(loadCount(s), capacity(s))
  assert.ok(s.bagClearance.ok)
  tick(s, 60)
  assert.equal(s.result.baggage.returned, 0)
  assert.equal(s.result.totalAboard, 9)
  assert.ok(!s.notice.some((n) => ['offload', 'autoOffload'].includes(n.key)))
})

test('An early cut-off separates two bags of the same traveler between hold and belt, and catches later bags before loading', () => {
  const s = active()
  s.deadline = 8
  tick(s, 7.99)
  assert.deepEqual(
    s.ps[0].checked.map((b) => b.status),
    ['hold', 'belt'],
  )
  tick(s, 0.01)
  assert.deepEqual(
    s.ps[0].checked.map((b) => b.status),
    ['hold', 'intercepted'],
  )
  assert.deepEqual(s.offload.indices, [0])
  const intercepted = pieces(s)
    .filter((b) => b.status === 'intercepted')
    .map((b) => b.tag)
  assert.ok(intercepted.length > 1)
  assert.ok(s.ps.some((p) => p.scannedAt != null && p.state === 'passing'))
  assert.ok(orderOffload(s))
  assert.ok(s.offload.started >= s.loadingEnd)
  tick(s, 500)
  assert.deepEqual(
    pieces(s)
      .filter((b) => b.status === 'intercepted')
      .map((b) => b.tag),
    intercepted,
  )
  assert.equal(s.result.baggage.returned, 1)
  assert.equal(s.result.baggage.intercepted, intercepted.length)
  assert.equal(s.result.baggage.loaded + s.result.baggage.returned + intercepted.length, 11)
  for (const p of s.ps)
    if (p.scannedAt != null) assert.ok(p.checked.every((b) => b.status === 'hold'))
})

test('A gate-checked carry-on joins the same tag register only on a real scan', () => {
  const s = internationalPractice()
  for (const [i, m] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
    assert.ok(groupAction(s, 'assign-' + i + '-' + m))
  assert.ok(groupAction(s, 'approve-escort'))
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  const start = capacity(s)
  tick(s, 32)
  const p = s.ps[s.dispatch.traveler]
  const count = p.checked.length
  assert.ok(handle(s, 'tag', trust))
  assert.equal(capacity(s), start)
  assert.ok(p.carryOn)
  tick(s, 8)
  assert.ok(p.scannedAt != null && !p.carryOn)
  assert.equal(p.checked.length, count + 1)
  assert.equal(p.checked.at(-1).owner, p.id)
  assert.equal(p.checked.at(-1).index, start)
  gateCheck(s, p, s.elapsed)
  const r = restore(s)
  initBags(r, true)
  assert.equal(capacity(r), start + 1)
  assert.equal(new Set(pieces(r).map((b) => b.tag)).size, start + 1)
  tick(r, 90)
  assert.equal(pieces(r).at(-1).status, 'hold')
})

test('Legacy saves retain their booked passengers, prior one-bag records and in-progress automatic removals', () => {
  const s = active()
  tick(s, 240)
  for (const p of s.ps) {
    delete p.checked
    delete p.carryOn
    p.bag = 1
  }
  delete s.f.bookings
  delete s.noShows
  s.elapsed = 256
  s.offload = { ids: [0, 8, 9], started: 249, by: 249, cleared: false, automatic: true }
  const r = restore(s)
  initBags(r, true)
  assert.equal(capacity(r), 10)
  assert.equal(r.f.bookings, 10)
  assert.deepEqual(r.offload.indices, [0, 8, 9])
  assert.equal(pieces(r)[0].status, 'cart')
  assert.equal(pieces(r)[8].status, 'retrieving')
  tick(r, 80)
  assert.ok(r.result.baggage.ok)
  assert.equal(r.result.baggage.returned, 3)
  assert.equal(r.result.baggage.loaded, 7)
})

test('A zero-bag flight can clear, and overtime uses the correct new flight number on each tag', () => {
  const s = newShift({ ...career(), day: 5, level: 2 })
  for (const p of s.ps) p.checked = []
  initBags(s)
  openFlight(s)
  tick(s, 110)
  assert.ok(closeGate(s))
  assert.equal(capacity(s), 0)
  assert.equal(bagSummary(s).ok, true)
  tick(s, 300)
  const q = extraDuty(s)
  assert.ok(pieces(q).length)
  assert.ok(pieces(q).every((b) => b.tag.startsWith(q.f.number.replace(' ', '') + '-')))
  assert.equal(total(q), manifest(q).length)
  assert.ok(total(q) <= q.f.capacity)
})

test('B1 last transfer cart follows the actual scan, including when the owner has other bags already aboard', () => {
  const c = internationalPractice().c
  c.signed.pacifica.flights = 3
  const s = newShift(c, 'pacifica')
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  for (const [i, m] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
    assert.ok(groupAction(s, 'assign-' + i + '-' + m))
  assert.ok(groupAction(s, 'approve-escort'))
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  tick(s, 32)
  assert.ok(handle(s, 'wait', trust))
  assert.ok(groupAction(s, 'seat-aisle'))
  tick(s, 10)
  const late = pieces(s)[s.transferTag]
  const owner = manifest(s).find((p) => p.id === late.owner)
  assert.ok(owner.inbound && owner.checked.length > 1)
  const rescued = restore(s)
  assert.ok(groupAction(rescued, 'transfer-cards'))
  tick(rescued, rescued.deadline - rescued.elapsed)
  assert.equal(pieces(rescued)[s.transferTag].status, 'ground')
  assert.ok(!rescued.offload && !rescued.bagClearance)
  tick(rescued, 4)
  assert.equal(pieces(rescued)[s.transferTag].status, 'belt')
  tick(rescued, 200)
  assert.equal(pieces(rescued)[s.transferTag].status, 'hold')
  assert.ok(rescued.result.baggage.ok)
  assert.equal(rescued.result.totalAboard, 96)

  tick(s, s.deadline - s.elapsed)
  assert.equal(late.status, 'intercepted')
  assert.equal(owner.checked[0].status, 'hold')
  assert.ok(!s.offload.indices.includes(late.index))
  assert.ok(orderOffload(s))
  tick(s, 500)
  assert.equal(s.result.totalAboard, 88)
  assert.equal(s.result.baggage.intercepted, 1)
  assert.equal(owner.checked[0].status, 'cart')
  assert.equal(late.status, 'intercepted')
  assert.ok(s.result.baggage.ok)
  assert.ok(pieces(s).every((b) => s.noShows.includes(b.owner) || b.status === 'hold'))
})
