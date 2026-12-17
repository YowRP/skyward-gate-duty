import test from 'node:test'
import assert from 'node:assert/strict'
import { newShift, career, tick, openFlight, boarded, total, closeGate } from '../src/state.js'
import { prepare, startDuty, review } from '../src/dispatch.js'
import { coordinate, away, supportPose, homeTime, otherX } from '../src/coordination.js'
import {
  arrivalAction,
  arrivalPanel,
  arrivalPending,
  arrivalNext,
  arrivalReport,
} from '../src/arrivalCall.js'
import { surgeAction } from '../src/surge.js'

const en = (a) => a
const zh = (_, b) => b
function flight(day = 5, prep = 0, kind = false) {
  const s = newShift({ ...career(), day, gates: 2, level: 19 }, kind)
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  if (s.dispatch?.fault) prepare(s, 'tech')
  if (prep) tick(s, prep)
  if (s.dispatch?.induction) {
    assert.ok(prepare(s, 'ramp'))
    tick(s, 1.25)
  }
  if (s.dispatch) prepare(s, 'cabin')
  if (s.dispatch?.induction) tick(s, 1)
  assert.ok(openFlight(s))
  return s
}

test('Training, a quiet A1 shift and completed boarding incur no unsolicited arrivals penalty', () => {
  const complete = flight()
  while (boarded(complete) < total(complete) && complete.elapsed < 105) {
    if (complete.surge.current && !complete.surge.current.choice)
      assert.ok(surgeAction(complete, 'rapid'))
    tick(complete, 0.5)
  }
  assert.equal(boarded(complete), total(complete))
  for (const s of [flight(1), flight(5, 0, 'quiet'), complete]) {
    tick(s, 138 - s.elapsed)
    assert.ok(s.neighbor.arrivals)
    assert.equal(s.arrivalCall, undefined)
    assert.equal(arrivalPending(s), false)
    assert.equal(arrivalAction(s, 'desk'), false)
  }
  assert.ok(review(complete))
  assert.ok(closeGate(complete))
})

test('A live inbound flight supplies the named pair. Mina walks to the right gate, earns trust only on meeting them and walks back', () => {
  let s = flight()
  assert.ok(coordinate(s, 'send'))
  tick(s, 105)
  assert.equal(s.arrivalCall, undefined)
  const verified = s.neighbor.verified
  tick(s, 1)
  const j = s.arrivalCall
  assert.ok(arrivalPending(s))
  assert.equal(j.due - j.at, 30)
  assert.deepEqual(
    j.people,
    s.neighbor.arrivals.slice(-2).map(({ id, name, zh }) => ({ id, name, zh })),
  )
  assert.equal(arrivalNext(s, en)[0], 'arrivalCall')
  assert.ok(arrivalPanel(s, zh).includes(j.people[1].zh))
  assert.match(arrivalPanel(s, en), /watchNeighbor/)
  assert.ok(arrivalAction(s, 'mina'))
  assert.equal(arrivalAction(s, 'desk'), false)
  assert.ok(away(s))
  tick(s, 5)
  assert.equal(supportPose(s)[3], 'Walk')
  s = JSON.parse(JSON.stringify(s))
  tick(s, j.meetAt - s.elapsed - 0.1)
  assert.ok(Math.abs(supportPose(s)[0] - otherX(s)) < 1)
  assert.equal(supportPose(s)[3], 'Wave')
  assert.deepEqual(s.arrivalCall.change, [0, 0])
  tick(s, 0.2)
  assert.ok(s.arrivalCall.done)
  assert.deepEqual(s.arrivalCall.change, [2, 0])
  assert.ok(j.people.every((p) => s.neighbor.arrivals[p.id].throughAt))
  tick(s, homeTime(s) - s.neighbor.elapsed - 1)
  const back = supportPose(s)
  assert.equal(back[3], 'Walk')
  assert.ok(Math.hypot(back[0] + 2.38, back[1] + 4.46) < 4)
  tick(s, 2)
  assert.equal(away(s), false)
  assert.equal(s.neighbor.verified, verified)
  tick(s, 500)
  assert.equal(arrivalReport(s, en), arrivalReport(s.c.album.at(-1), en))
  assert.match(arrivalReport(s, zh), /已指引/)
})

test('Busy Mina cannot be double-booked. Different incoming flights route the real travelers to different teams', () => {
  const topics = new Set(),
    waits = new Set()
  for (const day of [5, 6, 7]) {
    const s = flight(day)
    tick(s, 106)
    const j = s.arrivalCall
    topics.add(j.topic)
    s.cover = true
    assert.equal(arrivalAction(s, 'mina'), false)
    assert.match(arrivalPanel(s, en), /Mina is busy/)
    assert.ok(arrivalAction(s, 'desk'))
    assert.deepEqual(j.change, [0, -1])
    waits.add(j.readyAt - j.handoffAt)
    tick(s, 76)
    assert.ok(j.done)
    assert.match(arrivalReport(s, en), /Team trust -1/)
  }
  assert.equal(topics.size, 3)
  assert.deepEqual(waits, new Set([6, 8, 12]))
})

test('Prep cannot burn the response window or resurrect a stale request. An ignored call stays in the debrief', () => {
  const live = flight(5, 111)
  assert.ok(arrivalPending(live))
  assert.ok(live.arrivalCall.due - live.elapsed >= 23)
  const stale = flight(5, 161)
  assert.equal(arrivalPending(stale), false)
  tick(stale, 86)
  assert.equal(stale.arrivalCall.number, stale.neighbor.from.number)
  assert.notEqual(stale.arrivalCall.number, live.arrivalCall.number)
  const s = flight()
  tick(s, 500)
  assert.deepEqual(s.arrivalCall.change, [-1, -2])
  assert.match(arrivalReport(s, en), /Unanswered/)
  assert.equal(s.notice.filter((n) => n.key === 'arrivalHandoff').length, 1)
})
