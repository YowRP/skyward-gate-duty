import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  openFlight,
  tick,
  assist,
  page,
  closeGate,
  nextDuty,
  purchase,
  fundTraining,
  notice,
  trust,
} from '../src/state.js'
import { offers, sign, termLength, claim, readyGifts } from '../src/career.js'
import { challenge, serve } from '../src/service.js'
import { loadCount } from '../src/handling.js'

function finish(s) {
  assist(s, '5B')
  const absent = s.ps.find((p) => p.issue === 'missing')
  if (absent) page(s, absent.id)
  tick(s, 22)
  if (absent?.issue) page(s, absent.id)
  tick(s, 72)
  assert.equal(closeGate(s), true)
  tick(s, 500)
}
test('boarding, optional partner duties and return to the regular roster', () => {
  const first = newShift()
  assert.deepEqual(offers(first.c), [])
  openFlight(first)
  tick(first, 14)
  const job = first.jobs[0]
  const choices = challenge(first, job).cards
  assert.equal(choices.filter((card) => card.ok).length, 1)
  assert.equal(serve(first, job.id, String(choices.find((card) => card.ok).key), trust, notice), true)
  assert.equal(loadCount(first), 2)
  assert.equal(loadCount(JSON.parse(JSON.stringify(first))), 2)
  finish(first)
  assert.equal(first.result.previous, 1)
  assert.equal(first.c.level, 2)
  assert.equal(nextDuty(first, 'pine'), null)
  assert.equal(sign(first, 'aurora'), false)
  assert.equal(sign(first, 'pine'), true)
  assert.equal(sign(first, 'pine'), false)
  const guest = nextDuty(JSON.parse(JSON.stringify(first)), 'pine')
  assert.equal(guest.f.port, 5)
  openFlight(guest)
  finish(guest)
  assert.equal(guest.c.signed.pine.flights, 1)
  const local = nextDuty(guest, 'quiet')
  assert.equal(local.f.gate, 'A1')
  openFlight(local)
  assert.equal(local.jobs.length, 1)
  finish(local)
  assert.equal(local.c.signed.pine.flights, 1)
  assert.equal(nextDuty(local).f.kind, 'assist')
  assert.equal(nextDuty(local, 'pine').f.airline, 'pine')
  assert.equal(guest.c.service.helped, 20)
  assert.equal(guest.result.unlocked, 'A2')
  assert.equal(nextDuty(guest).f.kind, 'assist')
  assert.equal(nextDuty(guest).f.port, 1)
  assert.equal(sign(guest, 'aurora'), true)
  const rush = nextDuty(guest, 'aurora')
  openFlight(rush)
  tick(rush, 14)
  const baggage = rush.jobs[0]
  assert.equal(baggage.puzzle, 'express')
  const targets = challenge(rush, baggage).cards.filter((x) => x.ok)
  assert.equal(targets.length, 1)
  assert.equal(serve(rush, baggage.id, String(targets[0].key), trust, notice), true)
  assert.equal(rush.express, targets[0].i)
})

test('the first guided report funds A1 once, with a free contract and no forced spending', () => {
  const shift = newShift()
  openFlight(shift)
  finish(shift)
  const total = shift.c.credits
  assert.equal(shift.result.starter, 100)
  const reload = structuredClone(shift)
  fundTraining(reload)
  assert.equal(reload.c.credits, total)
  const legacy = structuredClone(shift)
  legacy.c.credits -= 100
  legacy.result.gain -= 100
  delete legacy.result.starter
  delete legacy.c.trainingPaid
  fundTraining(legacy)
  fundTraining(legacy)
  assert.equal(legacy.c.credits, total)
  assert.equal(purchase(shift, 'gate'), true)
  assert.equal(sign(shift, 'pine'), true)
  assert.equal(shift.c.credits, total - 100)
  assert.equal(nextDuty(shift, 'pine').c.credits, total - 100)
  assert.equal(nextDuty(reload).c.credits, total)
  const skipped = newShift()
  skipped.skippedTraining = true
  openFlight(skipped)
  finish(skipped)
  assert.equal(skipped.result.starter, 0)
  assert.equal(skipped.c.credits, total - 100)
  skipped.c.credits = 0
  assert.equal(purchase(skipped, 'gate'), false)
  assert.equal(sign(skipped, 'pine'), true)
})

test('earned gifts survive reload but can only be redeemed once', () => {
  const flight = newShift()
  assert.equal(claim(flight, 'full'), 0)
  openFlight(flight)
  finish(flight)
  const credits = flight.c.credits
  assert.ok(readyGifts(flight.c).some((g) => g.id === 'full'))
  assert.equal(claim(flight, 'full'), 30)
  const copy = JSON.parse(JSON.stringify(flight))
  assert.equal(claim(copy, 'full'), 0)
  assert.equal(copy.c.credits, credits + 30)
  assert.equal(claim(copy, 'snow'), 0)
})
test('a new gate leads to a real assignment and expiry preserves lifetime partner flights', () => {
  let s = newShift()
  openFlight(s)
  finish(s)
  sign(s, 'pine')
  for (let i = 0; i < termLength; i++) {
    s = nextDuty(s, 'pine')
    openFlight(s)
    finish(s)
    if (i === 0) {
      assert.equal(s.result.unlocked, 'A2')
      assert.equal(nextDuty(s).f.gate, 'A2')
      assert.equal(nextDuty(s, 'quiet').f.gate, 'A1')
    }
  }
  assert.equal(nextDuty(s, 'pine'), null)
  assert.ok(offers(s.c).some((a) => a.id === 'pine'))
  const local = nextDuty(s, 'quiet')
  assert.equal(local.c.signed.pine.flights, termLength)
  assert.equal(sign(s, 'pine'), true)
  assert.equal(nextDuty(s, 'pine').c.signed.pine.flights, termLength)
  assert.ok(s.c.honours.pine)
  assert.equal(s.c.signed.pine.preferred, true)
  const renewed = nextDuty(s, 'pine')
  assert.equal(renewed.f.port, 7)
  assert.equal(renewed.f.kind, 'medical')
  assert.equal(renewed.f.inaugural, false)
})

test('airport income follows the flight and the upgraded cafe', () => {
  const first = newShift()
  openFlight(first)
  finish(first)
  assert.equal(first.result.ledger.departure, 10)
  assert.equal(first.result.ledger.cafe, 0)
  assert.equal(purchase(first, 'cafe'), true)
  sign(first, 'pine')
  const next = nextDuty(first, 'pine')
  openFlight(next)
  finish(next)
  assert.equal(next.result.ledger.cafe, 14)
  assert.equal(
    next.result.gain,
    Object.values(next.result.ledger).reduce((a, b) => a + b, 0),
  )
})
