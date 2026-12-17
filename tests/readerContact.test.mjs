import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Matrix4, Vector3 } from 'three'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { actor, loadActors } from '../src/actors.js'
import { newShift, openFlight, tick } from '../src/state.js'
import { deviceFor, queueGesture, readerFault, readerPad, groupGlass } from '../src/scanMotion.js'
import { internationalPractice } from './flightFixture.mjs'
import { groupPose } from '../src/internationalMotion.js'
import { crowdRig } from '../src/crowdRig.js'

// Parse the same GLBs as the browser build, without creating a renderer.
// Only canvas shading of the contact shadow needs a stand-in here.
const ctx = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }
globalThis.document = {
  getElementById: (key) => ({
    textContent: gzipSync(
      readFileSync(new URL('../art/Skyward-' + key + '.glb', import.meta.url)),
    ).toString('base64'),
  }),
  createElement: () => ({
    getContext() {
      return ctx
    },
  }),
}
await loadActors()

test('Every direct passenger keeps a grip while the barcode or phone touches the actual pad', () => {
  const g = new Group()
  const s = newShift()
  assert.ok(openFlight(s))
  s.elapsed = 7
  const issued = new Set()
  for (const p of s.ps) {
    const a = actor(g, p.id)
    Object.assign(p, { x: 2.28, z: -3.3, angle: Math.PI, scanUntil: 7.3, state: 'scan' })
    a.root.position.set(p.x, 0, p.z)
    a.root.rotation.y = p.angle
    const phone = deviceFor(s, p) === 'phone'
    issued.add(phone)
    const key = phone ? 'Mobile pass' : 'Paper pass'
    const copy = JSON.stringify(s)
    for (const d of [2, 6]) {
      a.update(0.032, 'Idle', d, 7)
      a.stepPose(null, p, s)
      const unit = a.root.getObjectByName(key)
      assert.ok(unit?.visible, key + ' ' + p.id)
      const center = unit.getWorldPosition(new Vector3())
      const contact = a.model.getObjectByName('PalmL').localToWorld(new Vector3(0, -0.063, 0))
      assert.ok(Math.abs(center.x - readerPad.x) < 0.001)
      assert.ok(Math.abs(center.y - readerPad.y - (phone ? 0.007 : 0.002)) < 0.001)
      assert.ok(Math.abs(center.z - readerPad.z) < 0.001)
      assert.ok(Math.abs(contact.distanceTo(center) - 0.08) < 0.002)
      assert.ok(a.bag.visible)
    }
    assert.equal(JSON.stringify(s), copy)
    p.state = 'passing'
    p.scannedAt = 5
    a.update(0.02, 'Walk', 1, 7)
    a.stepPose(null, p, s)
    assert.equal(a.root.getObjectByName(key).visible, false)
  }
  assert.equal(issued.size, 2)
})

test('Holds stop acceptance, trouble spreads down the queue and a cleared reader releases the same traveler', () => {
  const s = newShift()
  s.dispatch = { cabin: true, ramp: true, kind: 'seat' }
  assert.ok(openFlight(s))
  for (let i = 0; i < 150 && !s.dispatch.blocked; i++) tick(s, 0.25)
  assert.equal(readerFault(s), 'seat')
  const p = s.ps[s.dispatch.traveler],
    second = s.ps[s.queue[1]]
  assert.equal(deviceFor(s, p), 'paper')
  tick(s, 6)
  assert.equal(p.state, 'scan')
  assert.ok(queueGesture(s, p).stress > 0.9)
  assert.ok(queueGesture(s, second).stress > 0.8)
  assert.equal(queueGesture(s, p).reach, 0)
  const old = JSON.parse(JSON.stringify(s))
  assert.deepEqual(queueGesture(old, old.ps[p.id]), queueGesture(s, p))
  s.dispatch.waitUntil = s.elapsed + 0.07
  assert.ok(queueGesture(s, p).reach > 0.95)
  const a = actor(new Group(), p.id)
  a.update(0.04, 'Idle', 1, s.elapsed)
  a.stepPose(null, p, s)
  const face = a.model.getObjectByName('Head_skin')
  assert.ok(face.morphTargetInfluences[0] > 0.89)
  tick(s, 0.44)
  assert.equal(readerFault(s), null)
  assert.equal(p.state, 'passing')
  a.update(0.04, 'Walk', 1, s.elapsed)
  a.stepPose(null, p, s)
  assert.equal(face.morphTargetInfluences[0], 0)
})

test('All 110 group outfits, including the children, touch the B1 panel during a moving scan', () => {
  const s = internationalPractice(),
    g = new Group(),
    cast = crowdRig(g)
  const panels = g.children.filter(
    (o) => o.geometry?.parameters?.width === 0.129 && o.geometry.parameters.height === 0.151,
  )
  assert.equal(panels.length, 4)
  const recorded = new Set()
  const m = new Matrix4(),
    v = new Vector3()
  for (const panel of panels) panel.geometry.computeBoundingBox()
  for (const [i, p] of s.groups.people.entries()) {
    const traveler = { ...p, state: 'scan', startedAt: 0 }
    for (let t = 6.22; t < 6.935; t += 1 / 24) {
      cast.reset()
      cast.add(traveler, groupPose(s.groups, traveler, t), t, i % 2 ? 1 : 49)
      cast.commit()
      const panel = panels.find((o) => o.visible)
      assert.ok(panel)
      panel.getMatrixAt(0, m)
      panel.geometry.boundingBox.getCenter(v).applyMatrix4(m)
      if (
        Math.abs(v.x - groupGlass.x) < 0.001 &&
        Math.abs(v.z - groupGlass.z - 0.007) < 0.001 &&
        v.y > 0.81 &&
        v.y < 1.152
      ) {
        recorded.add(p.id)
        break
      }
    }
  }
  assert.equal(recorded.size, 110)
})

test('The rolling and raised case grips follow the palm through turns, stairs and the cabin', () => {
  const root = new Group()
  const s = newShift()
  openFlight(s)
  for (const p of s.ps) {
    if (p.id === 7) continue // Nia has a dedicated rack attached to her wheelchair.
    const a = actor(root, p.id)
    const grip = a.bag.getObjectByName('Case grip')
    const hand = a.model.getObjectByName('PalmR')
    for (const [i, phase] of ['exit', 'apron', 'stairs', 'platform', 'cabin'].entries()) {
      Object.assign(p, { state: 'passing', phase, x: 2.28 - i * 0.13, z: -4 - i, scannedAt: 0 })
      s.elapsed = 5 + i
      a.root.position.set(p.x, i * 0.21, p.z)
      a.root.rotation.y = Math.PI + i * 0.37
      a.update(0.08, 'Walk', 2, s.elapsed)
      a.stepPose(phase === 'stairs' ? 2.4 : null, p, s)
      const contact = hand.localToWorld(new Vector3(0.021, -0.069, 0))
      assert.ok(grip.getWorldPosition(new Vector3()).distanceTo(contact) < 0.001)
      if (i >= 2) {
        assert.equal(grip.position.y, 0.665)
        assert.equal(a.bag.userData.shadow.visible, false)
      }
    }
  }
})
