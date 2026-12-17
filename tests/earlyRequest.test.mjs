import assert from 'node:assert/strict'
import test from 'node:test'
import { newShift, career, openFlight, tick, people } from '../src/state.js'
import { internationalPractice } from './flightFixture.mjs'
import { earlyAction, earlyTick, earlyLink, earlyPanel, earlyReport } from '../src/earlyRequest.js'

const flight = (day, choice = false) => newShift({ ...career(), day }, choice)
const en = (a) => a,
  zh = (_, a) => a
const controls = (l) => {
  const btn = (name, label) => name + ' ' + label
  return { l, primary: btn, line: btn, pic: () => '', hint: en, name: (id) => l(...people[id]) }
}
const begin = (s) => {
  assert.ok(earlyAction(s, 'open'))
  assert.ok(earlyAction(s, 'check'))
  return s.earlyRequest
}
const save = (s) => JSON.parse(JSON.stringify(s))
test('This service is optional, restricted to working regional desks, and never changes the waiting queue or tagged items', () => {
  for (const s of [flight(1), flight(3), flight(9, 'quiet'), internationalPractice()]) {
    const before = save(s)
    assert.equal(earlyLink(s, controls(en)), '')
    assert.equal(earlyAction(s, 'open'), false)
    earlyTick(s)
    assert.deepEqual(save(s), before)
  }
  const s = flight(2)
  const normal = flight(2)
  assert.match(earlyLink(s, controls(zh)), /可选/)
  assert.equal(earlyAction(s, 'check'), false)
  assert.ok(earlyAction(s, 'open'))
  assert.match(earlyPanel(s, controls(en)), /Jules Tan/)
  tick(s, 45)
  assert.ok(openFlight(s))
  earlyTick(s)
  tick(normal, 45)
  assert.ok(openFlight(normal))
  assert.deepEqual(s.queue, normal.queue)
  assert.deepEqual(s.ps, normal.ps)
  assert.deepEqual(s.c.trust, normal.c.trust)
  assert.equal(earlyReport(s, en), '')
})

test('Ground evidence and a separate reply protect against a false claim. Assistance and boarding work as before', () => {
  const s = flight(2)
  const before = save(s.ps)
  const trust = s.c.trust[0]
  const r = begin(s)
  assert.equal(r.kind, 'pressure')
  assert.equal(s.ps[r.id].issue, null)
  assert.ok(r.claim > r.tags.length)
  assert.ok(earlyPanel(s, controls(zh)).includes(s.ps[r.id].checked[0].tag))
  assert.equal(earlyAction(s, 'explain'), false)
  assert.ok(earlyAction(s, 'count-' + r.tags.length))
  assert.equal(r.receipt, undefined)
  assert.match(earlyPanel(s, controls(en)), /carry-on/)
  assert.ok(earlyAction(s, 'explain'))
  assert.deepEqual(
    r.receipt.tags,
    s.ps[r.id].checked.map((p) => p.tag),
  )
  assert.equal(r.receipt.ref, s.ps[r.id].ref)
  assert.equal(s.c.trust[0], trust + 2)
  assert.equal(earlyAction(s, 'explain'), false)
  assert.deepEqual(save(s.ps), before)
  assert.equal(s.ps[7].issue, 'assist')
  assert.ok(openFlight(s))
  earlyTick(s)
  assert.match(earlyReport(s, en), /declined the extra bag/)
  assert.match(earlyReport(s, zh), /婉拒/)
})

test('A blocked draft requires supervisor review. Resuming preserves the 35s promise and an apology can repair trust', () => {
  let s = flight(4)
  const before = s.c.trust[0]
  const r = begin(s)
  assert.equal(r.kind, 'accurate')
  assert.equal(earlyAction(s, 'count-4'), false)
  assert.ok(earlyAction(s, 'count-2'))
  assert.equal(earlyAction(s, 'brief'), false)
  assert.match(earlyPanel(s, controls(zh)), /主管/)
  assert.equal(s.c.trust[0], before - 1)
  tick(s, 34.9)
  assert.equal(s.earlyRequest.late, undefined)
  s = save(s)
  assert.ok(earlyAction(s, 'open'))
  assert.equal(earlyAction(s, 'check'), false)
  tick(s, 0.2)
  assert.equal(s.earlyRequest.late, true)
  assert.match(earlyLink(s, controls(en)), /Waiting/)
  assert.equal(s.c.trust[0], before - 3)
  assert.ok(earlyAction(s, 'review'))
  assert.equal(earlyAction(s, 'review'), false)
  assert.equal(earlyAction(s, 'explain'), false)
  assert.ok(earlyAction(s, 'apology'))
  tick(s, 45)
  earlyTick(s)
  assert.equal(s.c.trust[0], before - 1)
  assert.match(earlyReport(s, zh), /道歉/)
  assert.equal(s.earlyRequest.receipt.checked, 1)
})

test('Starting boarding ends an unfinished promise once. A returning traveler remembers that interaction', () => {
  const s = flight(2)
  const prior = s.c.trust[0]
  const id = begin(s).id
  assert.ok(openFlight(s))
  assert.equal(s.earlyRequest.outcome, 'missed')
  earlyTick(s)
  assert.equal(s.c.trust[0], prior - 2)
  assert.equal(earlyAction(s, 'explain'), false)
  assert.match(earlyReport(s, en), /before you replied/)
  const t = newShift({ ...s.c, day: 6 })
  assert.ok(earlyAction(t, 'open'))
  assert.equal(t.earlyRequest.id, id)
  assert.equal(t.earlyRequest.kind, 'mistake')
  assert.match(earlyPanel(t, controls(en)), /never heard back/)
  assert.ok(earlyAction(t, 'check'))
  assert.ok(earlyAction(t, 'count-' + t.earlyRequest.tags.length))
  assert.ok(earlyAction(t, 'refer'))
  assert.equal(t.earlyRequest.receipt, undefined)
  assert.match(earlyReport(t, zh), /行李服务台/)
})
