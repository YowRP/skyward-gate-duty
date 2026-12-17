import assert from 'node:assert/strict'
import test from 'node:test'
import {
  newShift,
  nextDuty,
  tick,
  openFlight,
  assist,
  page,
  need,
  missing,
  updateDelay,
  arrange,
  report,
  manifest,
  closeGate,
  settle,
  boarded,
  trust,
} from '../src/state.js'
import { sendReserve } from '../src/reserve.js'
import { groupAction, groupSummary } from '../src/groups.js'
import { caseAction } from '../src/cases.js'
import { startDuty, prepare, review, handle } from '../src/dispatch.js'
import { sign, offers } from '../src/career.js'
import { fitOut } from '../src/profession.js'
import { protectRide } from '../src/connection.js'
import { fixReader } from '../src/readerPause.js'
import { notice } from '../src/state.js'
import { advanceBoarding } from '../src/international.js'
function radio() {
  const s = newShift()
  assert.ok(openFlight(s))
  tick(s, 4)
  const slot = s.departure
  assist(s, '5B')
  assert.equal(s.earlyNews.at, 4)
  assert.equal(s.departure - slot, 90)
  return s
}
test('A1 uses one PA. The response time, team trust and passenger trust reflect the order', () => {
  const first = radio(),
    lounge = radio()
  page(first, 0)
  updateDelay(first)
  assert.equal(first.updated, false)
  updateDelay(lounge)
  page(lounge, 0)
  assert.equal(lounge.updated, true)
  tick(first, 7)
  assert.equal(first.ps[0].reason, 'call')
  assert.notEqual(first.ps[0].state, 'aboard')
  updateDelay(first)
  tick(lounge, 7)
  assert.equal(lounge.ps[0].issue, 'missing')
  const loaded = JSON.parse(JSON.stringify(lounge))
  tick(loaded, 11)
  assert.equal(loaded.ps[0].reason, 'call')
  for (const s of [first, loaded]) {
    tick(s, 400)
    assert.equal(s.result.totalAboard, 10)
    assert.equal(s.result.grade, 'S')
    assert.equal(s.c.level, 2)
    assert.equal(s.result.starter, 100)
    assert.equal(s.c.album[0].radio.first, s === first ? 'page' : 'lounge')
  }
  assert.equal(loaded.c.trust[0] - first.c.trust[0], 2)
  assert.equal(first.c.trust[1] - loaded.c.trust[1], 2)
})
test('An early fog complaint can be repaired once. A solved missing passenger alone does not repair it', () => {
  const s = radio()
  page(s, 0)
  tick(s, 44.99)
  assert.equal(s.missed, false)
  const before = s.c.trust[0]
  tick(s, 0.05)
  assert.equal(s.missed, true)
  assert.equal(s.c.trust[0], before - 4)
  const noReply = structuredClone(s)
  updateDelay(s)
  updateDelay(s)
  assert.equal(s.c.trust[0], before - 2)
  tick(s, 400)
  tick(noReply, 400)
  assert.equal(s.result.review.id, 4)
  assert.equal(s.result.review.why, 'repair')
  assert.equal(s.result.grade, 'A')
  assert.equal(noReply.result.grade, 'B')
  assert.equal(noReply.result.review.why, 'fog')
  assert.equal(noReply.c.album[0].radio.updateAt, undefined)
})
function clockIn(s) {
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  if (s.dispatch?.fault) {
    prepare(s, 'tech')
    tick(s, 6)
  }
  if (s.dispatch) {
    prepare(s, 'ramp')
    if (s.dispatch.pending) tick(s, 1.5)
    prepare(s, 'cabin')
    if (s.dispatch.pending) tick(s, 1.5)
  }
}
function regional(s) {
  clockIn(s)
  assert.ok(openFlight(s))
  if (s.stage === 'cancel') {
    for (let id = 0; id < 9; id++)
      assert.ok(arrange(s, id, id < 4 ? 'tonight' : id === 7 ? 'taxi' : 'bus'))
    assert.ok(report(s, 'handover'))
  } else {
    const issue = need(s)?.issue
    if (issue) assist(s, issue === 'seats' ? '5B' : issue)
    for (let i = 0; i < 200 && boarded(s) < s.ps.length; i++) {
      tick(s, 1)
      if (s.delay && !s.updated) updateDelay(s)
      if (s.connectionJob?.live && !s.connectionJob.choice)
        assert.ok(protectRide(s, 'voucher', notice, trust))
      if (s.dispatch?.blocked && s.dispatch.jam && !s.dispatch.waitUntil) {
        assert.ok(fixReader(s, 'reset'))
        assert.ok(fixReader(s, 'retry'))
      } else if (s.dispatch?.blocked && !s.dispatch.waitUntil)
        assert.ok(
          handle(
            s,
            {
              group: 'wait',
              seat: 'record',
              aisle: 'notify',
              bags: 'stow',
              link: s.f.plan?.tight ? 'change' : 'direct',
              pickup: s.f.plan?.tight ? 'south' : 'north',
            }[s.dispatch.kind],
            trust,
          ),
        )
      if (missing(s).length && !s.cases.dispatch) {
        const p = missing(s)[0]
        if (s.c.day === 1) page(s, p.id)
        else caseAction(s, 'send-' + p.id + '-' + p.area)
      }
    }
    assert.equal(
      boarded(s),
      s.ps.length,
      'Day ' + s.c.day + ' missed ' + missing(s).map((p) => p.id),
    )
    if (s.dispatch) assert.ok(review(s))
    assert.ok(closeGate(s))
  }
  tick(s, 600)
  assert.equal(s.result.totalAboard, s.ps.length)
  if (!s.c.facilities?.[s.f.gate]) assert.ok(fitOut(s, s.f.gate, 'cedar'))
}
test('From a new A1 career to B1 with the same contracts, clock, dispatch and funding rules, then back to A1', () => {
  let s = newShift()
  const gates = ['A1']
  for (let i = 0; i < 35 && s.c.gates < 6; i++) {
    if (i) s = nextDuty(s)
    regional(s)
    if (s.result.unlocked) gates.push(s.result.unlocked)
    if (s.c.level < 11 || s.c.gates < 6) assert.ok(!offers(s.c).some((a) => a.id === 'pacifica'))
  }
  assert.deepEqual(gates, ['A1', 'A2', 'A3', 'A4', 'A5', 'B1'])
  assert.ok(sign(s, 'pacifica'))
  s = nextDuty(s, 'pacifica')
  clockIn(s)
  assert.equal(s.f.gate, 'B1')
  assert.equal(s.f.inaugural, true)
  assert.equal(manifest(s).length, 120)
  for (const [i, id] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
    assert.ok(groupAction(s, 'assign-' + i + '-' + id))
  assert.ok(groupAction(s, 'approve-brief'))
  assert.ok(openFlight(s))
  tick(s, 32)
  assert.ok(!advanceBoarding(s))
  assert.ok(handle(s, 'stow', trust))
  assert.ok(groupAction(s, 'seat-aisle'))
  tick(s, 10)
  assert.equal(s.groups.fault.choice, null)
  assert.ok(!advanceBoarding(s))
  s = JSON.parse(JSON.stringify(s))
  assert.ok(groupAction(s, 'repair-borrow'))
  assert.equal(review(s), false)
  assert.equal(closeGate(s), false)
  assert.ok(advanceBoarding(s))
  assert.equal(groupSummary(s).pending, 'catchup')
  assert.ok(groupAction(s, 'catch-mina'))
  while (advanceBoarding(s)) {}
  assert.ok(sendReserve(s, '4'))
  while (advanceBoarding(s)) {}
  while (boarded(s) < 120 && s.elapsed < s.deadline) tick(s, 0.5)
  assert.equal(boarded(s), 120)
  assert.equal(closeGate(s), false)
  assert.ok(review(s))
  assert.ok(closeGate(s))
  tick(s, 600)
  assert.equal(s.result.totalAboard, 120)
  assert.equal(s.result.variety, 20)
  assert.equal(s.result.xp, 180 + s.result.variety)
  const card = s.c.album.at(-1)
  assert.equal(card.people.length, 120)
  assert.ok(card.people.every((p) => p.ref && p.boardedAt > p.scannedAt))
  assert.equal(s.c.service.international, 1)
  assert.equal(card.repair, 'borrow')
  assert.equal(card.rush.late.choice, 'mina')
  assert.equal(card.rush.seats.choice, 'aisle')
  const after = JSON.stringify(s.c)
  settle(s)
  assert.equal(JSON.stringify(s.c), after)
  const home = nextDuty(s, 'quiet')
  assert.equal(home.f.gate, 'A1')
  assert.equal(home.c.signed.pacifica.flights, 1)
  assert.equal(home.c.album.at(-1).people.length, 120)
})
