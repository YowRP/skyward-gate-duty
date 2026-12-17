import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  assist,
  boarded,
  career,
  closeGate,
  found,
  missing,
  newShift,
  openFlight,
  tick,
  total,
  trust,
} from '../src/state.js'
import { prepare, startDuty, handle, review } from '../src/dispatch.js'
import { incidentAction, incidentPanel, reportDue, incidentReport } from '../src/incident.js'
import { turnDuty, extraDuty, workdayUI } from '../src/duty.js'
import { internationalPractice } from './flightFixture.mjs'
import { groupAction } from '../src/groups.js'
import { pieces } from '../src/bags.js'
import { shiftNumber } from '../src/career.js'
import { surgeAction } from '../src/surge.js'

const en = (a) => a,
  zh = (_, b) => b
function medical(gates = 2, level = 5) {
  const s = newShift({ ...career(), day: 9, level, gates })
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  if (!s.dispatch.ramp) prepare(s, 'ramp')
  prepare(s, 'cabin')
  assert.ok(openFlight(s))
  assist(s, 'medical')
  return s
}
test('Medical help is immediate. The choice changes real admissions on both flights and future arrival times', () => {
  const here = medical(),
    there = medical(),
    slow = medical()
  assert.equal(medical(1).incident, undefined)
  assert.equal(medical(2, 3).incident, undefined)
  assert.ok(incidentAction(here, 'own'))
  assert.ok(incidentAction(there, 'other'))
  assert.equal(incidentAction(there, 'own'), false)
  for (const s of [here, there, slow]) {
    tick(s, 7.1)
    assert.equal(s.ps[7].issue, null)
    tick(s, 40)
  }
  const first = (flight) => Math.min(...flight.ps.map((p) => p.scannedAt ?? Infinity))
  assert.ok(first(here) < first(there))
  assert.ok(first(here.neighbor) > first(there.neighbor))
  assert.equal(slow.incident.choice, 'automatic')
  assert.ok(first(slow) > first(there))
  assert.equal(slow.neighbor.departure, 134)
  tick(slow, 92)
  assert.equal(slow.neighbor.turnedAt, 138)
  assert.equal(slow.arrivalCall.at, 138)
})
test('A serious event requires an incident log before further assignments. One signed precaution persists to the next event', () => {
  const s = medical()
  tick(s, 12)
  assert.ok(incidentAction(s, 'own'))
  tick(s, 500)
  const saved = JSON.parse(JSON.stringify(s))
  assert.ok(reportDue(saved))
  assert.equal(extraDuty(saved), null)
  assert.match(incidentPanel(saved, zh), /需提交报告/)
  assert.ok(incidentAction(saved, 'here'))
  assert.equal(incidentAction(saved, 'there'), false)
  assert.equal(reportDue(saved), false)
  assert.equal(incidentReport(saved, en), incidentReport(saved.c.album.at(-1), en))
  assert.ok(extraDuty(saved))
  const repeat = newShift({ ...saved.c, day: 14 })
  repeat.checkIn = 'waiting'
  assert.ok(startDuty(repeat))
  assert.ok(prepare(repeat, 'cabin'))
  assert.ok(openFlight(repeat))
  assist(repeat, 'medical')
  assert.ok(incidentAction(repeat, 'own'))
  assert.equal(repeat.incident.until, 4)
})

function work(s) {
  while (s.stage === 'boarding' && boarded(s) < total(s)) {
    if (s.surge.current && !s.surge.current.choice) assert.ok(surgeAction(s, 'rapid'))
    if (s.dispatch.blocked && !s.dispatch.waitUntil)
      assert.ok(handle(s, s.dispatch.kind === 'bags' ? 'tag' : 'notify', trust))
    tick(s, 0.5)
  }
  assert.equal(boarded(s), total(s))
  assert.ok(review(s))
  assert.ok(closeGate(s))
  tick(s, 500)
}
test('A parked regional flight can be worked next with the same gate, identities, seats and checked tags. Only that term advances', () => {
  const s = internationalPractice()
  s.c.signed.aurora = { flights: 0, trust: 75, start: 0 }
  for (const [i, m] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
    assert.ok(groupAction(s, 'assign-' + i + '-' + m))
  assert.ok(groupAction(s, 'approve-escort'))
  prepare(s, 'cabin')
  assert.ok(openFlight(s))
  tick(s, 32)
  handle(s, 'tag', trust)
  groupAction(s, 'seat-aisle')
  tick(s, 10)
  groupAction(s, 'repair-mina')
  tick(s, 10)
  groupAction(s, 'catch-express')
  work(s)
  const n = s.neighbor
  assert.ok(['unloading', 'service'].includes(n.stage))
  assert.match(workdayUI(s, { l: en, line: (id) => id, small: (v) => v }), /turnDuty/)
  assert.equal(turnDuty({ ...s, neighbor: { ...n, stage: 'boarding' } }), null)
  assert.equal(turnDuty({ ...s, c: { ...s.c, signed: {} } }), null)
  const q = turnDuty(s)
  assert.equal(q.turn.from, n.from.number)
  for (const k of ['number', 'gate', 'port', 'airline', 'bookings']) assert.equal(q.f[k], n.f[k])
  assert.equal(shiftNumber(q.c), shiftNumber(s.c))
  const labels = (p) => [p.name, p.zh, p.seat]
  assert.deepEqual(q.ps.map(labels), n.ps.map(labels))
  assert.deepEqual(pieces(q), pieces(n))
  assert.notEqual(pieces(q)[0], pieces(n)[0])
  q.checkIn = 'waiting'
  assert.ok(startDuty(q))
  prepare(q, 'tech')
  tick(q, 5)
  prepare(q, 'cabin')
  assert.ok(openFlight(q))
  assist(q, 'medical')
  assert.ok(incidentAction(q, 'own'))
  q.cover = true
  for (const p of missing(q)) found(q, p.id)
  q.cover = false
  work(q)
  assert.equal(q.c.signed.aurora.flights, 1)
  assert.equal(q.c.signed.pacifica.flights, 1)
  assert.equal(q.result.ledger.overtime, 25)
  assert.equal(s.c.signed.aurora.flights, 0)
  assert.equal(turnDuty(q), null)
})
