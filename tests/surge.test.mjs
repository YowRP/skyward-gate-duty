import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  career,
  manifest,
  boarded,
  total,
  tick,
  openFlight,
  trust,
  closeGate,
  assist,
  found,
  missing,
  updateDelay,
} from '../src/state.js'
import { prepare, startDuty, handle, review } from '../src/dispatch.js'
import { groupAction } from '../src/groups.js'
import { internationalPractice } from './flightFixture.mjs'
import { advanceBoarding } from '../src/international.js'
import {
  surgeAction,
  surgeHeld,
  surgeReport,
  surgePanel,
  surgeNext,
  surgeLink,
} from '../src/surge.js'
import { markLesson } from '../src/lessons.js'

const en = (a) => a
const zh = (_, b) => b
function start(level = 19, airline = false, day = 5) {
  const c =
    airline === 'pacifica'
      ? internationalPractice().c
      : { ...career(), day, gates: 2, signed: { pine: { flights: 0 }, aurora: { flights: 0 } } }
  const s = newShift({ ...c, level }, airline)
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  return s
}
function begin(...args) {
  const s = start(...args)
  const act = (arg) => assert.ok(groupAction(s, arg), arg)
  if (s.f.international) {
    for (const [i, m] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
      act('assign-' + i + '-' + m)
    act('approve-escort')
  } else if (s.groups) {
    for (const arg of [
      'assign-0-luz',
      'priority-0-care',
      'assign-1-kai',
      'priority-1-flow',
      'approve-escort',
    ])
      act(arg)
  }
  if (s.dispatch?.fault) {
    prepare(s, 'tech')
    tick(s, 5)
  }
  if (!s.dispatch.ramp) assert.ok(prepare(s, 'ramp'))
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  assist(s, s.f.kind === 'seats' ? '5B' : s.f.kind)
  s.cover = true
  for (const p of missing(s)) found(s, p.id)
  s.cover = false
  if (s.f.international) {
    tick(s, 30)
    assert.ok(handle(s, 'tag', trust))
    act('seat-aisle')
    tick(s, 12)
    act('repair-mina')
    tick(s, 10)
    act('catch-express')
  }
  return s
}
function seek(s, cond) {
  while (s.stage === 'boarding' && !cond()) {
    if (s.delay && !s.updated) updateDelay(s)
    if (s.dispatch?.blocked && !s.dispatch.waitUntil)
      assert.ok(
        handle(
          s,
          { seat: 'record', group: 'wait', bags: 'stow', aisle: 'notify' }[s.dispatch.kind],
          trust,
        ),
      )
    tick(s, 0.25)
  }
  assert.ok(cond())
}
function waitCall(s) {
  seek(s, () => surgeHeld(s) && !s.surge.current.choice)
  return s.surge.current
}
const reload = (s) => JSON.parse(JSON.stringify(s))

test('Training, a chosen quiet A1 duty, cancellation and legacy shifts keep their original flow', () => {
  for (const s of [
    start(1, false, 1),
    start(20, 'quiet'),
    start(20, false, 3),
    newShift({ ...career(), day: 5, level: 20 }),
  ]) {
    assert.equal(s.surge, undefined)
    assert.equal(surgeNext(s, en), null)
    assert.equal(surgeAction(s, 'care'), false)
    assert.equal(surgeReport(s, en), '')
  }
})

test('An ordinary early flight gets one real hold. Waiting for crew backup costs passenger and team trust', () => {
  const s = begin(5)
  const j = waitCall(s)
  const p = s.ps[j.id]
  assert.equal(p.state, 'scan')
  const trust = [...s.c.trust]
  tick(s, 23)
  assert.ok(p.scannedAt == null)
  assert.equal(s.c.trust[0], trust[0] - 2)
  tick(s, 3)
  assert.ok(surgeHeld(s))
  assert.equal(s.c.trust[1], trust[1] - 2)
  assert.equal(surgeAction(s, 'rapid'), false)
  seek(s, () => boarded(s) === total(s))
  assert.equal(s.surge.history.length, 1)
  assert.equal(j.choice, 'crew')
  assert.ok(p.scannedAt >= j.until - 1e-6)
  assert.match(surgeReport(s, en), /Crew took over/)
})

test('The senior regional shift has two named bottlenecks. One response per call, supported through save and replay', () => {
  let s = begin(19)
  const first = waitCall(s)
  const p = s.ps[first.id]
  assert.equal(s.queue[0], first.id)
  assert.equal(p.state, 'scan')
  assert.equal(surgeNext(s, en)[0], 'surge')
  assert.match(surgeLink(s, zh), /data-go="surge"/)
  assert.ok(surgePanel(s, zh).includes(first.name[1]))
  assert.match(surgePanel(s, en), /Gate closes/)
  assert.doesNotMatch(surgePanel(s, en), /surge:relief/)
  markLesson({ s }, 'surge')
  assert.ok(!s.c.learned?.surge)
  tick(s, 18)
  assert.deepEqual(first.change, [-2, 0])
  assert.ok(p.scannedAt == null)
  assert.equal(surgeAction(s, 'nonsense'), false)
  assert.equal(surgeAction(s, 'relief'), false)
  markLesson({ s }, 'surge', 'care')
  assert.ok(s.c.learned.surge)
  assert.ok(surgeAction(s, 'care'))
  assert.equal(surgeNext(s, en), null)
  assert.equal(surgeAction(s, 'rapid'), false)
  tick(s, 3)
  s = reload(s)
  assert.ok(surgeHeld(s))
  assert.equal(s.surge.current.id, first.id)
  assert.ok(s.ps[first.id].scannedAt == null)
  const second = waitCall(s)
  assert.notEqual(first.id, second.id)
  assert.notEqual(first.kind, second.kind)
  assert.equal(s.ps.filter((p) => p.scannedAt == null).length, 1)
  assert.equal(review(s), false)
  assert.equal(closeGate(s), false)
  assert.ok(surgeAction(s, 'rapid'))
  assert.equal(second.change[0] + second.change[1], -1)
  seek(s, () => boarded(s) === total(s))
  assert.ok(review(s))
  assert.ok(closeGate(s))
  tick(s, 500)
  assert.deepEqual(s.surge.history[0].change, [1, 0])
  assert.equal(s.result.totalAboard, total(s))
  assert.equal(surgeReport(s.c.album.at(-1), zh), surgeReport(s, zh))
  assert.match(surgeReport(s, en), /Passenger trust \+1/)
})

test('Pine and Aurora have two real holds. Level 20 can use relief on one of them, with trust earned at the cabin', () => {
  for (const airline of ['pine', 'aurora']) {
    const s = begin(20, airline)
    const j = waitCall(s)
    assert.equal(j.id >= s.ps.length, airline === 'aurora')
    assert.match(surgePanel(s, zh), /机动支援组/)
    assert.ok(surgeAction(s, 'relief'))
    assert.equal(j.until, s.elapsed + 2)
    assert.deepEqual(j.change, [0, 0])
    const second = waitCall(s)
    assert.notEqual(second.id, j.id)
    assert.equal(surgeAction(s, 'relief'), false)
    assert.ok(surgeAction(s, 'care'))
    seek(s, () => boarded(s) === total(s))
    assert.equal(s.surge.history.length, 2)
    assert.deepEqual(j.change, [1, 0])
    assert.ok(s.elapsed < s.deadline)
    assert.ok(review(s))
  }
})

test('120-traveler duty stalls one active queue, then the cabin. Unanswered second call has missed-flight consequences', () => {
  const s = begin(20, 'pacifica')
  const j = waitCall(s)
  assert.equal(total(s), 120)
  assert.ok(surgeHeld(s, j.lane))
  assert.equal(surgeHeld(s, -1), false)
  assert.equal(advanceBoarding(s), false)
  const starts = s.groups.teams.map((t) => t.released)
  tick(s, 10)
  assert.equal(s.groups.teams[j.lane].released, starts[j.lane])
  assert.ok(s.groups.teams.some((t) => t.released > starts[t.id]))
  assert.equal(manifest(s)[j.id].startedAt, null)
  assert.ok(surgeAction(s, 'rapid'))
  const last = waitCall(s)
  assert.ok(s.groups.teams.every((t) => surgeHeld(s, t.id)))
  assert.equal(last.lane, null)
  const abandoned = reload(s)
  tick(abandoned, 600)
  assert.ok(manifest(abandoned)[last.id].scannedAt == null)
  assert.ok(abandoned.result.totalAboard < 120)
  assert.equal(surgeAction(abandoned, 'care'), false)
  assert.match(surgeReport(abandoned, en), /No response · Still held at cutoff · Missed/)
  assert.ok(surgeAction(s, 'relief'))
  seek(s, () => boarded(s) === 120)
  assert.ok(review(s))
  assert.ok(closeGate(s))
  tick(s, 600)
  assert.equal(s.result.totalAboard, 120)
  assert.equal(s.c.album.at(-1).surge.history.length, 2)
})
