import * as T from 'three'
import { box, group, soft, batch } from './shapes.js'
import { deviceFor, queueGesture, readerPad } from './scanMotion.js'

function device(root, phone) {
  const unit = group(root)
  unit.name = phone ? 'Mobile pass' : 'Paper pass'
  const ink = 0x133551
  const width = phone ? 0.177 : 0.196
  if (phone) {
    soft(unit, 0x112538, 0, 0, 0, width, 0.103, 0.013, 0.006)
    box(unit, 0x207fae, 0, 0, 0.007, width - 0.016, 0.088, 0.002, 'lit')
    box(unit, 0xfefff9, -0.012, 0, 0.008, 0.127, 0.069, 0.002, 'lit')
    box(unit, 0xd3eaff, 0.079, 0, 0.008, 0.004, 0.025, 0.002, 'lit')
  } else {
    box(unit, 0xfffbec, 0, 0, 0, width, 0.106, 0.003)
    box(unit, 0x0b8178, 0, 0.039, 0.002, width, 0.025, 0.002)
    box(unit, 0x133455, 0.047, 0, 0.002, 0.004, 0.061, 0.002)
  }
  const top = phone ? 0.01 : 0.004
  for (let k = 0; k < 10; k++)
    box(unit, ink, -0.061 + 0.0047 * k, -0.006, top, 0.0015 + (k % 2) * 0.0015, 0.045, 0.001)
  box(unit, ink, 0.012, 0.011, top, 0.046, 0.009, 0.001)
  box(unit, ink, 0.006, -0.01, top, 0.032, 0.006, 0.001)
  batch(unit)
  unit.visible = false
  return unit
}

// Reuse the two head shapes and low-detail index buffers. Morph weights
// belong to each mesh, so a blocked passenger cannot change another face.
const variants = new WeakMap()
function worriedFace(head) {
  const geo = head.geometry
  if (!variants.has(geo)) {
    const { position, color } = geo.attributes
    const delta = new Float32Array(position.count * 3)
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      if (z > 0.185 && Math.abs(x) < 0.061 && y < -0.053 && y > -0.125 && color.getX(i) < 0.21) {
        delta[i * 3 + 1] = 0.006 - 0.027 * (x / 0.048) ** 2
        delta[i * 3 + 2] = 0.001
      }
    }
    const morph = new T.BufferAttribute(delta, 3)
    const fork = (src) => {
      const dest = new T.BufferGeometry()
      dest.index = src.index
      dest.attributes = src.attributes
      dest.morphTargetsRelative = true
      dest.morphAttributes.position = [morph]
      return dest
    }
    const high = fork(geo)
    if (geo.userData.low) high.userData.low = fork(geo.userData.low)
    variants.set(geo, high)
  }
  head.geometry = variants.get(geo)
  head.updateMorphTargets()
}

export function prepareFace(model) {
  const face = model.getObjectByName('Head_skin')
  if (face) worriedFace(face)
  return face
}

// Aim the free hand at a real point on the reader. The suitcase stays in
// the other hand. Solve in sleeve space to respect each actor's scale,
// including the wheelchair user's lower shoulder.
export function handScanner(root, model, face, seated) {
  const bone = (k) => model.getObjectByName(k)
  const upper = bone('UpperArmL'),
    fore = bone('ElbowL'),
    wrist = bone('WristL'),
    palm = bone('PalmL'),
    head = bone('Head'),
    spine = bone('Spine')
  const fingers = ['Index', 'Middle', 'Ring', 'Little'].map((k) => [
    bone(k + 'L'),
    bone(k + 'BendL'),
  ])
  const joints = [head, spine, upper, fore, wrist, palm, ...fingers.flat()]
  const base = joints.map((j) => j.quaternion.clone())
  const target = new T.Vector3(),
    elbow = new T.Vector3(),
    offset = new T.Vector3(),
    hand = new T.Vector3()
  const pole = new T.Vector3(-0.61, -1, -0.344),
    dir = new T.Vector3(),
    down = new T.Vector3(0, -1, 0),
    direction = new T.Vector3(0.707, -0.432, 0.56).normalize()
  const q = new T.Quaternion(),
    rotation = new T.Quaternion(),
    foreQ = new T.Quaternion()
  const rest = new T.Quaternion().setFromEuler(new T.Euler(-0.29, -0.22, 0.08))
  const flat = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0))
  const prop = {}
  let posed = false
  const restore = () => {
    if (!posed) return
    for (const [i, j] of joints.entries()) j.quaternion.copy(base[i])
    if (face) face.morphTargetInfluences[0] = 0
    for (const item of Object.values(prop)) item.visible = false
    posed = false
  }
  function pose(p, s) {
    const gesture = queueGesture(s, p)
    if (!gesture) return
    posed = true
    for (const [i, j] of joints.entries()) base[i].copy(j.quaternion)
    const { reach, check, stress, pose: beat } = gesture
    const shift = stress * Math.sin(beat)
    const glance = stress * Math.max(0, Math.sin(beat * 0.69))
    if (face) face.morphTargetInfluences[0] = stress * 0.947
    head.rotation.x += check * 0.267 - reach * 0.079 + shift * 0.063
    head.rotation.y += 0.381 * check + 0.517 * glance
    head.rotation.z += 0.106 * shift
    if (!seated) {
      spine.rotation.z += shift * 0.063
      spine.rotation.x += 0.059 * stress
    }
    if (check < 0.005) return
    const id = deviceFor(s, p)
    const unit = (prop[id] ??= device(root, id === 'phone'))
    unit.visible = true
    unit.scale.setScalar(T.MathUtils.smoothstep(check, 0, 0.27))
    upper.rotation.x = T.MathUtils.lerp(upper.rotation.x, -0.59 + shift * 0.18, check)
    upper.rotation.z = T.MathUtils.lerp(upper.rotation.z, 0.236, check)
    fore.rotation.x = T.MathUtils.lerp(fore.rotation.x, -1.72 + shift * 0.12, check)
    wrist.rotation.set(0, 0, 0)
    palm.rotation.set(0, 0, 0)
    for (const [finger, tip] of fingers) {
      finger.rotation.z = -0.37
      tip.rotation.z = -0.69
    }
    unit.quaternion.copy(rest).slerp(flat, reach)
    const pad = readerPad
    const shim = id === 'phone' ? 0.007 : 0.002
    offset.set(0.078, 0, -0.018).applyQuaternion(unit.quaternion)
    if (reach > 0) {
      // Grip at the near edge, with the palm supported just above the pad.
      target
        .set(pad.x - p.x, pad.y + shim, pad.z - p.z)
        .applyAxisAngle(T.Object3D.DEFAULT_UP, -root.rotation.y)
        .sub(offset)
      upper.parent.updateWorldMatrix(true, false)
      root.localToWorld(target)
      upper.parent.worldToLocal(target)
      target.addScaledVector(direction, -0.067)
      const a = fore.position.length(),
        b = wrist.position.length(),
        d = T.MathUtils.clamp(target.length(), 0.015, a + b - 0.00001)
      const mid = (d * d + a * a - b * b) / (2 * d)
      target.setLength(d)
      elbow
        .copy(pole)
        .addScaledVector(target, -pole.dot(target) / (d * d))
        .setLength(Math.sqrt(Math.max(0, a * a - mid * mid)))
        .addScaledVector(target, mid / d)
      q.setFromUnitVectors(down, dir.copy(elbow).normalize())
      upper.quaternion.slerp(q, reach)
      foreQ.setFromUnitVectors(
        down,
        target.sub(elbow).normalize().applyQuaternion(rotation.copy(q).invert()),
      )
      fore.quaternion.slerp(foreQ, reach)
      rotation.copy(q).multiply(foreQ).invert()
      q.setFromUnitVectors(down, dir.copy(direction).applyQuaternion(rotation))
      wrist.quaternion.slerp(q, reach)
    }
    hand.set(0, -0.063, 0)
    palm.localToWorld(hand)
    root.worldToLocal(hand)
    unit.position.copy(hand).add(offset)
  }
  return { pose, restore }
}
