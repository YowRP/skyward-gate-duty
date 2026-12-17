import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  openFlight,
  tick,
  page,
  assist,
  updateDelay,
  settle,
  nextDuty,
  trust,
  boarded,
} from '../src/state.js'
import { startDuty, prepare, held, handle, holdReason, dispatchUI } from '../src/dispatch.js'
import { minaTask, canSendMina, busyMessage } from '../src/readerPause.js'
import { tipForProgress } from '../src/firstDay.js'
const en = (a) => a,
  zh = (_, b) => b
function open(i) {
  const first = newShift()
  first.c.rosterSeed = (Math.imul(0x9e3779b9, i) + 74391) >>> 0
  if (i) {
    for (const p of first.ps) p.state = 'aboard'
    settle(first)
    first.c.works = 'gate'
  }
  const s = i ? nextDuty(first) : first
  s.checkIn = 'waiting'
  startDuty(s)
  for (const key of ['ramp', 'cabin']) {
    prepare(s, key)
    tick(s, 1.5)
  }
  assert.ok(openFlight(s))
  return s
}
test('Opening and 64 seeded regular rushes keep room at the aisle, lift and aircraft steps', () => {
  for (let i = 0; i <= 64; i++) {
    const s = open(i)
    const target = s.ps.find((p) => p.issue === 'missing').id
    for (let t = 0; t < 1360 && boarded(s) < s.ps.length; t++) {
      tick(s, 0.1)
      if (t === 80) {
        assist(s, i ? 'assist' : '5B')
        updateDelay(s)
        page(s, target)
      }
      if (t === 302 && i) page(s, target)
      if (t > 315 && held(s) && !s.dispatch.waitUntil && !s.dispatch.jam) {
        const answer = {
          group: 'wait',
          seat: 'record',
          bags: 'stow',
          aisle: 'notify',
          link: 'change',
          pickup: s.f.plan?.tight ? 'south' : 'north',
        }[s.dispatch.kind]
        handle(s, answer, trust)
      }
      for (const p of s.ps) {
        if (p.state === 'aboard') continue
        for (const q of s.ps) {
          if (q.id <= p.id || q.state === 'aboard') continue
          const gap = Math.hypot(q.x - p.x, q.z - p.z, (q.y || 0) - (p.y || 0))
          const stairs = p.phase === 'stairs' && q.phase === 'stairs'
          assert.ok(
            gap >= (stairs ? 0.94 : 0.4),
            'mix ' + i + ' at ' + t / 10 + 's, ' + p.id + '/' + q.id + ' gap ' + gap,
          )
        }
      }
    }
    assert.equal(boarded(s), s.ps.length)
  }
})
test('A missed scanner decision yields to bag reconciliation at cutoff, including on resume', () => {
  const s = open(2)
  tick(s, 50)
  assert.ok(held(s))
  tick(s, s.deadline - s.elapsed)
  const resumed = JSON.parse(JSON.stringify(s))
  assert.equal(resumed.stage, 'closed')
  assert.equal(resumed.dispatch.blocked, true)
  assert.ok(resumed.offload?.indices.length)
  assert.equal(held(resumed), false)
  assert.equal(dispatchUI(resumed, { l: en }), '')
  assert.equal(handle(resumed, 'notify', trust), false)
})
test('Coverage checks report the actual job and recover when Mina returns', () => {
  const s = open(1)
  assert.ok(canSendMina(s))
  s.cases.dispatch = { id: 1, back: 20 }
  assert.equal(minaTask(s), 'search')
  assert.equal(canSendMina(s), false)
  assert.match(busyMessage(minaTask(s), zh), /找人/)
  s.cases.dispatch = null
  s.connectionJob.until = s.elapsed + 1
  assert.equal(minaTask(s), 'radio')
  assert.match(busyMessage(minaTask(s), en), /Transfers/)
  tick(s, 2)
  assert.ok(canSendMina(s))
  s.cover = true
  assert.equal(canSendMina(s), false)
})
test('The staff device moves past a funded gate, and scanner alerts identify the reason in either language', () => {
  const s = newShift()
  s.result = {}
  assert.equal(tipForProgress(s), 'expand')
  s.c.works = 'gate'
  assert.equal(tipForProgress(s), 'contract')
  for (const l of [en, zh])
    assert.equal(
      new Set(['group', 'seat', 'bags', 'aisle', 'pickup', 'link'].map((key) => holdReason(key, l)))
        .size,
      6,
    )
})
