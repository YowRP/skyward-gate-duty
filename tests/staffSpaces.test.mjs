import test from 'node:test'
import assert from 'node:assert/strict'
import { newShift, nextDuty, boarded, total } from '../src/state.js'
import { internationalPractice } from './flightFixture.mjs'
import { briefingRows } from '../src/roomFittings.js'
import {
  staffOptions,
  improveStaff,
  roomProjects,
  deckAction,
  deckPose,
  deckSeats,
} from '../src/staffSpaces.js'
import { deliveryFrame, impact, unveiling } from '../src/buildTime.js'

test('Staff fittings only charge once after a completed duty and survive an old career save', () => {
  const s = newShift()
  assert.equal(s.c.staffRoom, undefined)
  s.c.credits = 400
  assert.equal(improveStaff(s, 'lockers'), false)
  assert.equal(s.c.credits, 400)
  s.result = {}
  s.c.credits = 0
  assert.equal(improveStaff(s, 'briefing'), false)
  s.c.credits = roomProjects.reduce((n, p) => n + p.cost, 0)
  assert.equal(improveStaff(s, 'missing'), false)
  assert.equal(improveStaff(s, 'briefing'), true)
  assert.equal(improveStaff(s, 'briefing'), false)
  assert.equal(improveStaff(s, 'lockers'), true)
  assert.equal(s.c.credits, 0)
  const resumed = nextDuty(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(resumed.c.staffRoom, { last: 'lockers', lockers: true, briefing: true })
  assert.match(
    staffOptions(
      resumed,
      (en, zh) => zh,
      (_, label) => label,
    ),
    /已安装/,
  )
})

test('The physical staff monitor shows delegated travelers and the live neighboring flight', () => {
  const s = internationalPractice()
  s.groups.people[0].state = 'aboard'
  s.neighbor.ps[0].state = 'aboard'
  s.neighbor.stage = 'boarding'
  const [current, neighbor] = briefingRows(s, true)
  assert.equal(current.booked, 120)
  assert.equal(current.count, 1)
  assert.equal(neighbor.booked, total(s.neighbor))
  assert.equal(neighbor.count, 1)
  assert.equal(neighbor.state, '登机中')
  s.neighbor.stage = 'unloading'
  s.groups.people[1].state = 'aboard'
  const rows = briefingRows(s, false)
  assert.equal(rows[0].count, boarded(s))
  assert.equal(rows[1].state, 'Disembarking')
})

test('Deck motion returns through the aisle before changing seats, leaving gate pose untouched', () => {
  const game = { lookout: 'deck', bay: 5, s: newShift() }
  assert.equal(deckAction(game, 'sit'), false)
  game.s = internationalPractice()
  const saved = structuredClone(game.s.pose)
  let t = 0
  const at = () => deckPose(game, (t += 0.1))
  const walk = () => {
    for (let i = 0; i < 35; ++i) at()
    return at()
  }
  const start = at()
  assert.ok(deckAction(game, 'sit'))
  const seated = walk()
  assert.ok(seated.y < start.y && seated.z < start.z)
  assert.equal(seated.x, deckSeats[1])
  assert.ok(deckAction(game, 'next'))
  assert.ok(at().y > seated.y)
  const standing = walk()
  assert.equal(standing.x, deckSeats[2])
  assert.equal(standing.z, start.z)
  assert.ok(deckAction(game, 'prev'))
  assert.ok(deckAction(game, 'prev'))
  assert.equal(deckAction(game, 'prev'), false)
  assert.ok(deckAction(game, 'sit'))
  assert.equal(deckPose(game, t, true).x, deckSeats[0])
  assert.deepEqual(game.s.pose, saved)
})

test('Construction delivers each sign, locks for the crew, leaves the sign and backs out', () => {
  for (const project of ['wing', 'cafe', 'gate', 'hall']) {
    const entering = deliveryFrame(0.54, project)
    assert.equal(entering.x, entering.loadX)
    assert.ok(entering.wheel > 0)
    for (const t of [impact(0, 0), impact(1, 4)]) {
      const working = deliveryFrame(t, project)
      assert.equal(working.brake, true)
      assert.ok(working.x === 0 && working.loadX === 0)
    }
    const leaving = deliveryFrame(7.85, project)
    assert.ok(leaving.visible && leaving.reverse && leaving.x < 0 && leaving.loadX === 0)
    assert.equal(deliveryFrame(unveiling, project).visible, false)
  }
})
