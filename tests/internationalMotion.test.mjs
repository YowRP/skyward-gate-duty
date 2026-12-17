import test from 'node:test'
import assert from 'node:assert/strict'
import { internationalPractice } from './flightFixture.mjs'
import { groupAction } from '../src/groups.js'
import { prepare, handle } from '../src/dispatch.js'
import { tick, openFlight, trust } from '../src/state.js'
import {
  groupPose,
  laneX,
  scanX,
  headlineTeam,
  laneSignal,
  needsDecision,
  queueAtReader,
} from '../src/internationalMotion.js'
import { bridge } from '../src/jetRoute.js'

function open() {
  const s = internationalPractice()
  for (const [i, name] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries()) {
    assert.ok(groupAction(s, 'assign-' + i + '-' + name))
  }
  assert.ok(groupAction(s, 'approve-escort'))
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  return s
}

test('B1 opens into a populated lounge. Bookings keep their places through an announcement and a mid-walk save', () => {
  const s = open()
  const poses = (s) => s.groups.people.map((p) => groupPose(s.groups, p, s.elapsed, null, s.ps))
  const positions = poses(s)
  assert.equal(positions.filter((p) => p.outside).length, 8)
  const present = positions.filter((p) => !p.outside)
  const lounge = present.filter((p) => p.x > 12)
  assert.equal(lounge.length, 77)
  const seated = lounge.filter((p) => p.sit === 1)
  assert.equal(seated.length, 23)
  assert.equal(new Set(seated.map((p) => [p.x, p.z].join())).size, seated.length)
  assert.ok(lounge.some((p) => p.z > 23 && p.x > 30))
  assert.equal(present.filter((p) => p.z < 3.9).length, 5)
  const cluster = new Set()
  for (const [i, p] of positions.entries()) {
    if (p.outside) continue
    for (let j = 0; j < i; j++) {
      const q = positions[j]
      if (q.outside) continue
      const d = Math.hypot(p.x - q.x, p.z - q.z)
      assert.ok(d > 0.65)
      if (d < 1.3 && p.x > 12 && s.groups.people[i].team !== s.groups.people[j].team) cluster.add(i)
    }
  }
  assert.ok(cluster.size >= 30)
  for (const t of s.groups.teams) assert.equal(queueAtReader(s.groups, t.id, 0), 1)
  tick(s, 24)
  const original = JSON.stringify(s)
  const mid = poses(s)
  assert.deepEqual(mid, poses(JSON.parse(original)))
  assert.equal(JSON.stringify(s), original)
  assert.ok(mid.some((p) => p.z < bridge.start && p.y > 0 && p.y < bridge.y))
  assert.ok(mid.some((p) => p.z < 3 && p.z > -3))
  assert.ok(mid.some((p) => p.x > 12 && p.pace > 0))
  assert.ok(mid.some((p) => p.x > 12 && p.pace === 0))
})

test('Waiting before a late boarding announcement gives nobody a head start', () => {
  const s = internationalPractice()
  const g = s.groups
  const cells = () =>
    g.people.map((p) => {
      const { x, z } = groupPose(g, p, s.elapsed)
      return [x, z]
    })
  const onArrival = cells()
  tick(s, 8)
  const before = cells()
  const shoppers = g.people.map((p) => groupPose(g, p, s.elapsed)).filter((q) => q.browse)
  for (const id of ['altitude', 'cacao', 'nore']) {
    const visitors = shoppers.filter((q) => q.browse === id)
    assert.equal(visitors.length, 3)
    assert.equal(visitors.filter((q) => q.x > 35.8).length, 2)
  }
  const entered = before.filter(([x, z], i) => x !== onArrival[i][0] || z !== onArrival[i][1])
  assert.equal(entered.length, 3)
  assert.ok(entered.every(([x]) => x > 35.8))
  tick(s, 97)
  assert.deepEqual(cells(), before)
  assert.ok(groupAction(s, 'assign-0-luz'))
  assert.ok(groupAction(s, 'approve-escort'))
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  assert.equal(g.callAt, 105)
  assert.deepEqual(cells(), before)
  tick(s, 15)
  assert.ok(g.teams[0].released > 0)
  const far = g.people.find((p) => p.team === 0 && p.teamIndex === 21)
  assert.equal(far.startedAt, null)
  assert.ok(groupPose(g, far, s.elapsed).x > 12)
})

test('B1 pressure follows actual disruptions, the D backup, and the late coach entering C', () => {
  const s = open()
  const g = s.groups
  const pose = (p) => groupPose(g, p, s.elapsed)
  const signal = (id) => laneSignal(g, id, s.elapsed)
  const line = () => queueAtReader(g, 3, s.elapsed)
  const late = g.people.filter((p) => p.team === 2 && p.teamIndex >= 14)
  tick(s, 24)
  assert.equal(signal(1), null)
  tick(s, 2.5)
  assert.equal(signal(1), 'seats')
  assert.ok(g.people.filter((p) => p.id >= 38 && p.id <= 41).every((p) => pose(p).family))
  assert.ok(groupAction(s, 'seat-aisle'))
  tick(s, 15.5)
  assert.equal(signal(1), null)
  assert.equal(signal(3), 'reader')
  const stalled = g.teams[3].released
  const initial = line()
  tick(s, 6)
  assert.ok(line() > initial && line() < 22 - stalled)
  const growing = line()
  assert.ok(g.people.some((p) => pose(p).atFront && pose(p).concern > 0.8))
  assert.ok(late.every((p) => pose(p).outside))
  tick(s, 7)
  assert.equal(g.teams[3].released, stalled)
  assert.ok(line() > growing && line() < 22 - stalled)
  const atReader = g.people.filter(
    (p) =>
      p.team === 3 &&
      p.state === 'waiting' &&
      Math.abs(pose(p).x - laneX(3)) < 0.09 &&
      !pose(p).joining,
  )
  assert.equal(line(), atReader.length)
  assert.equal(signal(2), 'arrivals')
  assert.ok(late.some((p) => pose(p).joining && pose(p).hurry === 1))
  assert.ok(late.some((p) => pose(p).outside))
  const copy = JSON.parse(JSON.stringify(g))
  assert.deepEqual(
    late.map((p) => groupPose(copy, copy.people[p.id - 10], s.elapsed)),
    late.map(pose),
  )
  const arrivals = []
  for (let k = 0; k < 120; k++) {
    tick(s, 0.1)
    const members = late.filter((p) => !pose(p).outside)
    for (const [i, p] of members.entries()) {
      const q = pose(p)
      if (q.z < 16.32 && !arrivals.includes(p.ref)) arrivals.push(p.ref)
      if (i) {
        const prev = pose(members[i - 1])
        assert.ok(Math.hypot(q.x - prev.x, q.z - prev.z) > 0.59)
      }
    }
  }
  assert.deepEqual(
    arrivals,
    late.map((p) => p.ref),
  )
  assert.equal(signal(2), 'connect')
  assert.ok(late.every((p) => !pose(p).joining && p.state === 'waiting'))
  const headline = () => headlineTeam(g, [0, 1, 2, 3, 4].map(signal))
  assert.equal(headline(), 3)
  assert.ok(groupAction(s, 'repair-borrow'))
  assert.equal(needsDecision(g, signal(3)), false)
  assert.equal(headline(), 2)
})

test('alternate transfer bulletin affects C only, never a false D scanner alarm', () => {
  const s = open()
  s.f.connection = true
  tick(s, 44)
  assert.equal(laneSignal(s.groups, 2, s.elapsed), 'maps')
  assert.equal(laneSignal(s.groups, 3, s.elapsed), null)
})

test('B1 streams join the second scanner and ascend the bridge in order, clear of the direct lane', () => {
  const s = open()
  const scanned = new Set(),
    across = new Set()
  const waiting = new Map()
  const walked = new Set()
  const rising = new Set()
  for (let k = 0; k < 900; k++) {
    tick(s, 0.25)
    if (s.dispatch.blocked && !s.dispatch.waitUntil) handle(s, 'tag', trust)
    if (s.groups.rush.seats && !s.groups.rush.seats.choice) groupAction(s, 'seat-aisle')
    if (s.groups.rush.late && !s.groups.rush.late.choice) groupAction(s, 'catch-mina')
    if (s.groups.fault && !s.groups.fault.choice) groupAction(s, 'repair-borrow')
    const positions = []
    for (const p of s.groups.people) {
      if (p.state === 'waiting') {
        const pose = groupPose(s.groups, p, s.elapsed)
        if (pose.outside) continue
        const { x, z } = pose
        if (x > 12) {
          if (x > 35.1) {
            assert.ok(x <= 38.56)
            assert.ok([12.97, 18.9, 24.83].some((cz) => Math.abs(z - cz) <= 1.64))
          } else assert.ok(z > 10.42 && z < (x >= 33 ? 25.9 : 25.12))
          if (pose.sit > 0) {
            if (pose.sit < 1) rising.add(p.id)
            assert.equal(pose.pace, 0)
            assert.ok(pose.angle === 0 || pose.angle === Math.PI)
            const offset = Math.cos(pose.angle) * (1.1 - 0.607 * pose.sit)
            assert.ok([15, 21].some((cz) => Math.abs(cz + offset - z) < 1e-6))
            assert.ok(
              [18, 24, 30].some((cx) =>
                [-1.5, -0.5, 0.5, 1.5].some((i) => Math.abs(cx + i * 0.916 - x) < 1e-6),
              ),
            )
          } else {
            for (const cx of [18, 24, 30])
              for (const cz of [15, 21])
                assert.ok(Math.abs(cx - x) > 2.23 || Math.abs(cz - z) > 1.05)
          }
        }
        const old = waiting.get(p.id)
        if (old) assert.ok(Math.hypot(old.x - x, old.z - z) < 0.63)
        waiting.set(p.id, pose)
        continue
      }
      if (!['scan', 'approach', 'passing'].includes(p.state)) continue
      const q = groupPose(s.groups, p, s.elapsed, null, s.ps)
      if (waiting.has(p.id)) {
        const old = waiting.get(p.id)
        assert.ok(Math.hypot(old.x - laneX(p.team), old.z - 3.05) < 0.41)
        assert.ok(Math.hypot(old.x - q.x, old.z - q.z) < 0.6)
        walked.add(p.id)
        waiting.delete(p.id)
      }
      if (p.state === 'scan') {
        scanned.add(p.ref)
        assert.ok(Math.abs(q.x - scanX) < 0.001 && q.read > 0.95)
      }
      if (q.z < bridge.start && q.z > bridge.landing) {
        assert.ok(q.x > bridge.x + 0.3 && q.x < bridge.x + 0.43)
        assert.ok(q.y > 0 && q.y < bridge.y)
        across.add(p.ref)
      }
      if (q.z > bridge.landing) {
        for (const other of positions) assert.ok(Math.abs(other.z - q.z) > 0.88)
        for (const a of s.ps) {
          if (a.state !== 'aboard') assert.ok(Math.hypot(a.x - q.x, a.z - q.z) > 0.65)
        }
        positions.push(q)
      }
    }
    if (s.groups.people.every((p) => p.state === 'aboard')) break
  }
  assert.equal(scanned.size, 110)
  assert.equal(rising.size, 23)
  assert.equal(walked.size, 110)
  assert.deepEqual(across, scanned)
})
