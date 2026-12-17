import test from 'node:test'
import assert from 'node:assert/strict'
import { career, newShift, openFlight, page, tick, missing, arrange, report } from '../src/state.js'
import { coordinate } from '../src/coordination.js'
import {
  initCases,
  caseAction,
  searchBusy,
  searchPose,
  noPhone,
  inventory,
  resources,
  plan,
  canPlan,
  completePlan,
  preferenceScore,
  fairness,
} from '../src/cases.js'
import { searchUI, caseSummary, cancellationUI, caseMessage } from '../src/casesUI.js'

function start(day, gates = 1) {
  const s = newShift({ ...career(), day, gates })
  initCases(s)
  openFlight(s)
  return s
}

test('Training keeps its simple PA. A later missing traveler can have no phone and miss repeat calls.', () => {
  const first = start(1)
  assert.equal(searchUI(first, 0, false), '')
  assert.equal(caseAction(first, 'phone-0'), false)
  page(first, 0)
  tick(first, 7)
  assert.equal(first.ps[0].state, 'return')
  const s = start(4)
  assert.deepEqual(
    missing(s).map((p) => p.id),
    [0, 6],
  )
  assert.equal(noPhone(s, s.ps[6]), true)
  assert.match(searchUI(s, 6, true), /未登记电话/)
  assert.match(searchUI(s, 6, false), /No phone on file/)
  assert.equal(caseAction(s, 'phone-6'), false)
  page(s, 6)
  tick(s, 18)
  page(s, 6)
  tick(s, 7)
  assert.equal(s.ps[6].issue, 'missing')
  assert.equal(s.cases.notes.at(-1).type, 'unheard')
})

test('Search reports retain their time, area and source across language changes and pending-call saves', () => {
  const s = start(4)
  assert.ok(caseAction(s, 'staff-0'))
  assert.ok(caseAction(s, 'witness-0'))
  assert.equal(caseAction(s, 'witness-0'), false)
  const report = s.cases.notes[0]
  assert.equal(report.t, s.clock)
  assert.equal(report.area, s.ps[0].area)
  assert.match(caseMessage(s, report, true), /工作人员/)
  assert.match(caseMessage(s, report, false), /Staff/)
  assert.ok(caseAction(s, 'phone-0'))
  tick(s, 2)
  const resumed = JSON.parse(JSON.stringify(s))
  initCases(resumed)
  assert.equal(resumed.ps[0].issue, 'missing')
  tick(resumed, 3)
  assert.equal(resumed.ps[0].state, 'return')
  assert.equal(resumed.ps[0].reason, 'phone')
  assert.equal(resumed.queue.filter((id) => id === 0).length, 1)
  assert.match(caseSummary(resumed, true), /已接听/)
})

test('Mina cannot cover a desk or help a second flight during a search. A wrong area yields no rescue.', () => {
  const s = start(4, 2)
  s.cover = true
  assert.equal(caseAction(s, 'send-6-0'), false)
  s.cover = false
  assert.ok(caseAction(s, 'send-6-3'))
  assert.equal(coordinate(s, 'send'), false)
  assert.equal(searchBusy(s), true)
  assert.deepEqual(searchPose(s).slice(0, 2), [-2.38, -4.46])
  tick(s, s.cases.dispatch.check)
  assert.equal(s.ps[6].issue, 'missing')
  assert.equal(s.cases.notes.at(-1).type, 'empty')
  assert.ok(searchBusy(s))
  tick(s, s.cases.dispatch.back - s.elapsed)
  assert.equal(searchBusy(s), false)
  const area = s.ps[6].area
  assert.ok(caseAction(s, 'send-6-' + area))
  const resumed = JSON.parse(JSON.stringify(s))
  tick(resumed, resumed.cases.dispatch.check - resumed.elapsed)
  assert.equal(resumed.ps[6].reason, 'guide')
  assert.equal(resumed.ps[6].state, 'return')
  assert.equal(searchBusy(resumed), true)
  assert.equal(caseAction(resumed, 'send-0-3'), false)
  tick(resumed, 100)
  assert.equal(resumed.ps[6].state, 'aboard')
  assert.equal(searchBusy(resumed), false)
})

test('Final call allows one hold request, with a real cost or refusal', () => {
  for (const day of [4, 6]) {
    const s = start(day)
    const p = missing(s)[0],
      request = 'hold-' + p.id
    assert.equal(caseAction(s, request), false)
    tick(s, s.deadline - 40)
    const { deadline, departure } = s,
      team = s.c.trust[1]
    assert.ok(caseAction(s, request))
    assert.equal(caseAction(s, request), false)
    assert.equal(s.deadline, deadline + (day === 4 ? 20 : 0))
    assert.equal(s.departure, departure + (day === 4 ? 20 : 0))
    assert.equal(s.c.trust[1], team - (day === 4 ? 2 : 0))
    assert.equal(p.issue, 'missing')
  }
})

test('Cancellation reserves transfers, beds and onward seats atomically while keeping the pair together', () => {
  const first = start(3)
  assert.deepEqual(inventory(first), { tonight: 4, bus: 5, taxi: 1 })
  const s = start(8)
  assert.equal(canPlan(s, 7, 'bus'), false)
  assert.match(cancellationUI(s, 7, true), /无障碍出租车/)
  assert.ok(plan(s, 8, 'bus'))
  assert.equal(s.arrangements[9], 'bus')
  assert.equal(resources(s).beds, 4)
  assert.ok(plan(s, 9, 'clear'))
  assert.equal(resources(s).onward, 7)
  for (const id of [0, 1, 2, 3, 4]) assert.ok(plan(s, id, 'bus'))
  assert.ok(plan(s, 7, 'taxi'))
  const before = structuredClone(s.arrangements)
  assert.equal(resources(s).taxi, 1)
  assert.equal(resources(s).beds, 0)
  assert.equal(plan(s, 5, 'taxi'), false)
  assert.deepEqual(s.arrangements, before)
  assert.equal(completePlan(s), false)
  for (const id of [5, 6, 9]) assert.ok(plan(s, id, 'tonight'))
  assert.equal(completePlan(s), true)
  assert.equal(report(s, 'stay'), true)
  assert.equal(plan(s, 8, 'clear'), false)
  assert.match(caseSummary(s, false), /6 travelers/)
})

test('Different inventory rounds remain solvable. Service feedback reflects competing requests.', () => {
  for (const day of [3, 8, 13, 18]) {
    const s = start(day)
    for (let i = 0; i < 9; i++)
      assert.ok(arrange(s, i, i < 4 ? 'tonight' : i === 7 ? 'taxi' : 'bus'))
    assert.equal(completePlan(s), true)
    const score = preferenceScore(s)
    assert.equal(score.total, day === 3 ? 1 : 10)
    assert.equal(report(s, 'handover'), true)
    assert.equal(s.changes[0], fairness(s))
    assert.equal(s.ps.filter((p) => p.state === 'resolved').length, 10)
  }
})

test('Travelers stay inside their sighting area, pause near the player and resume after a save', () => {
  const s = start(4, 4)
  const p = s.ps[6]
  const initial = [p.x, p.z]
  s.pose.x = p.x + 1
  s.pose.z = p.z
  tick(s, 4)
  assert.deepEqual([p.x, p.z], initial)
  s.pose.x = 0
  s.pose.z = 8
  tick(s, 2)
  assert.notDeepEqual([p.x, p.z], initial)
  const saved = JSON.parse(JSON.stringify(s))
  initCases(saved)
  assert.equal(saved.ps[6].area, p.area)
  assert.deepEqual([saved.ps[6].x, saved.ps[6].z], [p.x, p.z])
  assert.ok(Math.hypot(initial[0] - p.x, initial[1] - p.z) < 2.2)
})

test('A pending call that outlasts boarding never creates a false return', () => {
  const s = start(4)
  tick(s, s.deadline - 2)
  assert.ok(caseAction(s, 'phone-0'))
  tick(s, 90)
  assert.equal(s.ps[0].reason, 'miss')
  assert.equal(s.ps[0].issue, 'missing')
  assert.match(caseSummary(s, false), /Still missing at close/)
})
