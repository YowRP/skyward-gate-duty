import test from 'node:test'
import assert from 'node:assert/strict'
import * as f from '../src/state.js'
import { pieces, capacity, loadCount } from '../src/bags.js'
import { rosterUI } from '../src/rosterUI.js'
import { challenge, serve } from '../src/service.js'
function start(day = 1) {
  const s = f.newShift({ ...f.career(), day })
  assert.equal(f.openFlight(s), true)
  assert.equal(f.openFlight(s), false)
  return s
}
test('Regional roster and adjacent turnarounds keep passenger and checked-piece totals separate', () => {
  const regional = [1, 2, 4].map((day) => f.newShift({ ...f.career(), day }))
  assert.deepEqual(regional.map(f.total), [10, 9, 8])
  for (const s of regional) {
    assert.equal(s.f.bookings, f.total(s))
    assert.ok(f.total(s) <= s.f.capacity)
    assert.ok(s.ps.some((p) => p.checked.length >= 2))
    assert.ok(s.ps.some((p) => p.checked.length === 0 && p.carryOn))
  }
  let s = f.newShift({ ...f.career(), day: 8, gates: 2 })
  const tags = new Set()
  for (const expected of [10, 8, 9]) {
    if (s.neighbor.stage === 'departed') f.tick(s, 4)
    const n = s.neighbor
    assert.equal(n.f.bookings, expected)
    assert.equal(n.ps.length, expected)
    assert.equal(loadCount(n), 0)
    f.tick(s, n.openAt + 24 - n.elapsed)
    const contents = pieces(n)
    assert.ok(loadCount(n) > 0 && loadCount(n) < capacity(n))
    const page = rosterUI(s, false, 'page')
    assert.ok(page.includes(loadCount(n) + '/' + contents.length + ' in hold'))
    for (const piece of contents) {
      assert.ok(!tags.has(piece.tag))
      assert.ok(page.includes(piece.tag))
      assert.ok(n.ps[piece.owner].checked.includes(piece))
      tags.add(piece.tag)
    }
    const saved = JSON.parse(JSON.stringify(s))
    assert.deepEqual(pieces(saved.neighbor), contents)
    s = saved
    f.tick(s, n.departure - n.elapsed)
    const done = s.neighbor.lastDeparture
    assert.equal(done.number, n.f.number)
    assert.equal(done.bookings, expected)
    assert.equal(done.aboard, expected)
    assert.equal(done.checked, contents.length)
    assert.equal(done.loaded, contents.length)
  }
})
test('An express request marks exactly one piece belonging to the requester', () => {
  for (const day of [5, 8, 9]) {
    const s = f.newShift({ ...f.career(), day, gates: 2 }, 'aurora')
    f.openFlight(s)
    f.tick(s, 14)
    const job = s.jobs.find((j) => j.puzzle === 'express')
    const correct = challenge(s, job).cards.find((c) => c.ok)
    assert.ok(serve(s, job.id, String(correct.key), f.trust, f.notice))
    const dedicated = pieces(s).filter((b) => b.tag === s.expressTag)
    assert.equal(dedicated.length, 1)
    assert.equal(dedicated[0].owner, job.id)
    assert.equal(s.expressTag, job.bagTag)
  }
})
test('ten unique passengers, separate unboarded duties, no false scan from a call', () => {
  const s = start()
  assert.equal(new Set(s.ps.map((p) => p.ref)).size, 10)
  assert.equal(f.closeGate(s), false)
  f.page(s, 0)
  f.tick(s, 4)
  assert.equal(s.ps[0].issue, 'missing')
  const copy = JSON.parse(JSON.stringify(s))
  f.tick(copy, 4)
  assert.equal(copy.ps[0].reason, 'call')
  assert.notEqual(copy.ps[0].state, 'aboard')
  f.tick(copy, 64)
  assert.equal(f.boarded(copy), 8)
  assert.equal(f.closeGate(copy), false)
  f.assist(copy, '5B')
  assert.equal(new Set(copy.ps.map((p) => p.seat)).size, 10)
  f.tick(copy, 34)
  assert.equal(f.boarded(copy), 10)
  assert.equal(f.closeGate(copy), true)
  f.tick(copy, 2)
  assert.equal(copy.result, null)
  f.tick(copy, 400)
  assert.equal(copy.result.count, 10)
  const credits = copy.c.credits
  f.settle(copy)
  assert.equal(copy.c.credits, credits)
})
test('a promise never assigns seats and a search needs coverage', () => {
  const s = start()
  f.assist(s, 'promise')
  assert.equal(s.ps[9].seat, '6B')
  f.assist(s, '6A')
  assert.equal(s.ps[8].seat, '6A')
  f.found(s, 0)
  assert.equal(s.ps[0].issue, 'missing')
  s.cover = true
  f.found(s, 0)
  assert.equal(s.ps[0].reason, 'found')
  f.tick(s, 60)
  assert.equal(s.jobs[0].status, 'kiosk')
  f.tick(s, 10) // The longer desk window moves the final walk into the next ten seconds.
  assert.equal(f.boarded(s), 10)
})
test('delayed news carries a recoverable consequence and repeat calls have a cooldown', () => {
  const s = start(2)
  f.page(s, 4)
  f.tick(s, 8)
  assert.equal(s.ps[4].issue, 'missing')
  f.page(s, 4)
  assert.equal(s.ps[4].called, 1)
  f.tick(s, 40)
  const lost = s.c.trust[0]
  assert.ok(lost < 68)
  f.updateDelay(s)
  assert.ok(s.c.trust[0] > lost)
  f.page(s, 4)
  f.assist(s, 'assist')
  f.tick(s, 8)
  f.tick(s, 33)
  assert.equal(s.ps[4].called, 2)
  assert.equal(f.boarded(s), s.ps.length)
})
test('cancellation protects support, capacity, and one outcome per passenger', () => {
  const s = start(3)
  assert.equal(f.report(s, 'stay'), false)
  assert.equal(f.arrange(s, 7, 'bus'), false)
  for (let i = 0; i < 4; i++) assert.equal(f.arrange(s, i, 'tonight'), true)
  assert.equal(f.arrange(s, 4, 'tonight'), false)
  f.arrange(s, 7, 'taxi')
  assert.equal(f.arrange(s, 5, 'taxi'), false)
  for (let i of [4, 5, 6, 8]) assert.ok(f.arrange(s, i, 'bus'))
  assert.equal(s.arrangements[9], 'bus')
  assert.deepEqual(f.availability(s), { tonight: 0, bus: 0, taxi: 0 })
  assert.ok(f.arrange(s, 9, 'clear'))
  assert.equal(s.arrangements[8], undefined)
  f.arrange(s, 8, 'bus')
  assert.ok(f.report(s, 'handover'))
  f.tick(s, 8)
  assert.equal(f.resolved(s), 10)
  assert.equal(f.boarded(s), 0)
  assert.equal(s.result.count, 10)
  assert.equal(s.result.ledger.departure, 0)
})
test('deadline applies once, missed people are named, upgrade persists once', () => {
  const s = start()
  f.tick(s, s.deadline)
  assert.deepEqual(s.noShows, [0, 8, 9])
  assert.deepEqual(s.offload.ids, [0, 9])
  assert.deepEqual(s.ps[8].checked, [])
  assert.equal(s.ps[0].checked.length, 2)
  assert.equal(s.ps[9].checked.length, 1)
  assert.deepEqual(s.offload.indices, [0, 1, 10])
  assert.equal(s.result, null)
  f.tick(s, s.departure - s.elapsed + 1)
  assert.ok(s.offload.cleared && s.offload.automatic)
  assert.equal(s.result.count, 7)
  assert.equal(s.ps[0].reason, 'miss')
  assert.equal(s.ps[8].reason, 'wait')
  assert.equal(s.result.starter, 0)
  assert.equal(s.c.level, 1)
  assert.equal(s.c.credits, s.result.gain)
  assert.ok(s.result.xp < 100)
  assert.equal(f.purchase(s, 'gate'), false)
  s.c.credits += 100 // Separate funds for the purchase persistence check.
  const afterGate = s.c.credits - f.costs.gate
  assert.equal(f.purchase(s, 'gate'), true)
  assert.equal(f.purchase(s, 'gate'), false)
  const next = f.newShift(s.c)
  assert.equal(next.c.credits, afterGate)
  assert.deepEqual(next.c.bought, ['gate'])
})
test('the same opening survives uneven frame times', () => {
  const result = (step) => {
    const s = start()
    f.assist(s, 'keep')
    f.page(s, 0)
    for (let i = 0; i < 60 / step; i++) f.tick(s, step)
    return [f.boarded(s), s.ps.map((p) => p.reason), Math.round(s.elapsed)]
  }
  assert.deepEqual(result(1 / 60), result(0.5))
})
test('several gates and five flight types can be completed in a single career', () => {
  let c = f.career()
  for (c.day = 1; c.day < 22; c.day++) {
    const s = f.newShift(c)
    f.openFlight(s)
    if (s.stage === 'cancel') {
      for (let n = 0; n < 9; n++) f.arrange(s, n, n < 4 ? 'tonight' : n === 7 ? 'taxi' : 'bus')
      assert.ok(f.report(s, 'stay'))
    } else {
      const issue = f.need(s)?.issue
      if (issue) f.assist(s, issue === 'seats' ? '5B' : issue)
      s.cover = true
      for (const p of f.missing(s)) f.found(s, p.id)
      f.tick(s, 12)
      f.updateDelay(s)
      for (let k = 0; k < 75 && f.boarded(s) < s.ps.length; k++) f.tick(s, 1)
      assert.equal(f.boarded(s), s.ps.length)
      assert.ok(f.closeGate(s))
    }
    f.tick(s, 430)
    assert.equal(s.result.count, s.ps.length)
  }
  assert.equal(c.gates, 2)
})
test('late calls do not retroactively move a passenger or resolve after the cutoff', () => {
  for (const remaining of [11, 4]) {
    const s = start()
    f.assist(s, '5B')
    f.tick(s, s.deadline - remaining)
    f.page(s, 0)
    f.tick(s, 100)
    assert.equal(s.result.count, 9)
    assert.equal(s.ps[0].reason, remaining === 4 ? 'miss' : 'late')
    const call = s.notice.find((n) => n.key === 'call')
    if (remaining === 4) assert.equal(call, undefined)
    else assert.equal(call.t, s.f.start + 2 * (s.deadline - remaining + 7))
  }
})
test('a long frame keeps event order and matches interrupted play', () => {
  const open = start(2)
  f.page(open, 4)
  f.assist(open, 'assist')
  f.tick(open, 2.32)
  const reload = JSON.parse(JSON.stringify(open))
  for (let i = 0; i < 90; i++) f.tick(reload, 0.5)
  f.tick(open, 45)
  assert.deepEqual(
    reload.notice.map((n) => n.key),
    open.notice.map((n) => n.key),
  )
  assert.equal(f.boarded(open), f.boarded(reload))
  assert.deepEqual(open.c.trust, reload.c.trust)
  assert.equal(open.notice.find((n) => n.key === 'complaint').t, open.f.start + 90)
})
test('the family decision and a terminal investment affect later service', () => {
  const a = start(),
    b = start()
  f.assist(a, '5B')
  f.assist(b, '6A')
  assert.equal(a.ps[9].seat, '5A')
  assert.equal(b.ps[8].seat, '6A')
  assert.ok(a.c.trust[0] > b.c.trust[0])
  const next = start(2)
  f.tick(next, 4)
  assert.equal(f.offerRest(next), false)
  next.c.bought = ['gate']
  assert.equal(f.offerRest(next), true)
  assert.equal(f.offerRest(next), false)
  assert.equal(next.updated, false)
  assert.equal(f.need(next).issue, 'assist')
})
test('a three-minute delay changes both clocks and the warning remembers who was missing', () => {
  const s = start(2)
  const scheduled = s.departure
  f.tick(s, 23)
  assert.equal(s.departure - scheduled, 90)
  assert.equal(s.clock - s.f.start, 46)
  const warning = s.notice.find((n) => n.key === 'missing')
  assert.deepEqual(warning.people, [4])
  s.cover = true
  f.found(s, 4)
  assert.equal(f.missing(s).length, 0)
  assert.deepEqual(warning.people, [4])
})
