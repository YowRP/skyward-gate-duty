// A single set of moving parts serves the entire international gallery.
// Position each case from the actual right hand, even while turning.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const navy = 0x192939,
  steel = 0xa7bdd1,
  ivory = 0xffedc6
function shape(parts) {
  return mergeGeometries(
    parts.map(([x, y, z, w, h, d, tone, r]) => {
      const geo = (
        r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d).toNonIndexed()
      ).translate(x, y, z)
      const color = new T.Color(tone)
      const c = new Float32Array(geo.attributes.position.count * 3)
      for (let i = 0; i < c.length; i += 3) color.toArray(c, i)
      geo.setAttribute('color', new T.BufferAttribute(c, 3))
      return geo
    }),
  )
}
const shell = shape([
  [0, 0.304, 0, 0.223, 0.47, 0.328, 0xffffff, 0.044],
  ...[-1, 1].flatMap((d) =>
    [-1, 0, 1].map((k) => [d * 0.112, 0.31, 0.076 * k, 0.012, 0.324, 0.024, 0xecf1ff]),
  ),
])
const frame = shape([
  [0, 0.301, 0, 0.227, 0.461, 0.025, navy, 0.009],
  [-0.118, 0.406, 0.074, 0.009, 0.086, 0.051, ivory],
  ...[-1, 1].flatMap((x) =>
    [-1, 1].map((z) => [x * 0.073, 0.042, z * 0.106, 0.042, 0.084, 0.075, navy, 0.02]),
  ),
])
const tubes = shape([-1, 1].map((z) => [0, 0.5, z * 0.053, 0.016, 1, 0.016, steel]))
const grip = shape([[0, 0, 0, 0.04, 0.037, 0.175, navy, 0.015]])
const pack = shape([
  [0, 0.763, -0.202, 0.314, 0.332, 0.188, 0xffffff, 0.058],
  [0, 0.704, -0.292, 0.261, 0.146, 0.068, 0xccccdb, 0.035],
])
const straps = shape([
  [-0.115, 0.893, 0.012, 0.04, 0.228, 0.343, navy, 0.02],
  [0.115, 0.893, 0.012, 0.04, 0.228, 0.343, navy, 0.02],
  [0.03, 0.73, -0.33, 0.066, 0.027, 0.008, ivory],
])
const wheels = shape([
  [-0.104, 0, 0, 0.009, 0.054, 0.009, steel],
  [0.104, 0, 0, 0.009, 0.054, 0.009, steel],
])
const parcel = shape([
  [0, -0.186, 0, 0.145, 0.218, 0.2, 0xffffff, 0.011],
  [0, -0.184, 0.102, 0.078, 0.044, 0.005, ivory],
  ...[-1, 1].map((d) => [0, -0.045, d * 0.042, 0.012, 0.095, 0.011, ivory]),
  [0, 0, 0, 0.016, 0.016, 0.098, ivory],
])
const paper = {
  altitude: new T.Color(0x0b999e),
  cacao: new T.Color(0xd73750),
  nore: new T.Color(0xbd6ca4),
}
const paint = new T.MeshLambertMaterial({ vertexColors: true })

export function roller(p, child) {
  return !child && p.id % 5 < 3 && p.carryOn !== false
}

export function crowdCarry(root) {
  const batch = []
  function layer(geo) {
    const m = new T.InstancedMesh(geo, paint, 110)
    root.add(m)
    m.frustumCulled = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    batch.push(m)
    return (matrix, color) => {
      const index = m.count++
      m.setMatrixAt(index, matrix)
      if (color) m.setColorAt(index, color)
    }
  }
  const bag = layer(parcel)
  const body = layer(shell),
    trim = layer(frame),
    handle = layer(grip),
    rails = layer(tubes)
  const backpack = layer(pack),
    band = layer(straps),
    front = layer(wheels),
    rear = layer(wheels)
  const base = new T.Matrix4(),
    m = new T.Matrix4(),
    r = new T.Matrix4(),
    local = new T.Matrix4()
  const contact = new T.Vector3()
  return {
    reset() {
      for (const m of batch) m.count = 0
    },
    add(origin, joints, hand, p, pose, tint, roll, wrist) {
      if (p.parcel && paper[p.parcel]) {
        contact.copy(wrist).applyMatrix4(joints.armL).applyMatrix4(local.copy(origin).invert())
        bag(
          local
            .copy(origin)
            .multiply(m.makeTranslation(contact.x + 0.034, contact.y + 0.087, contact.z))
            .multiply(r.makeRotationX(0.1 * Math.sin(pose.stride * 7) * pose.pace)),
          paper[p.parcel],
        )
      }
      if (p.carryOn === false) return
      if (!roll) {
        backpack(joints.chest, tint.trim)
        band(joints.chest)
        return
      }
      contact.copy(hand).applyMatrix4(joints.armR).applyMatrix4(local.copy(origin).invert())
      const pull = pose.pace * (1 - (pose.sit || 0))
      const angle = 0.222 * pull + pose.pitch
      const k = 0.76
      const d = 0.106 * k
      const h =
        (contact.y - d * Math.sin(angle) - Math.tan(pose.pitch) * (contact.z - 0.17 * pull)) /
        Math.cos(angle)
      base
        .copy(origin)
        .multiply(m.makeTranslation(contact.x, contact.y, contact.z))
        .multiply(r.makeRotationX(angle))
      handle(local.copy(base).multiply(m.makeScale(k, k, k)))
      base.multiply(m.makeTranslation(0, -h, 0))
      rails(
        local
          .copy(base)
          .multiply(m.makeTranslation(0, 0.515 * k, 0))
          .multiply(r.makeScale(k, Math.max(0.012, h - 0.515 * k), k)),
      )
      base.multiply(m.makeScale(k, k, k))
      body(base, tint.trim)
      trim(base)
      for (const sign of [-1, 1]) {
        local
          .copy(base)
          .multiply(m.makeTranslation(0, 0.042, sign * 0.106))
          .multiply(r.makeRotationX(pose.stride / (0.042 * k)))
        ;(sign === 1 ? front : rear)(local)
      }
    },
    commit() {
      for (const m of batch) {
        m.visible = m.count > 0
        if (m.visible) {
          m.instanceMatrix.needsUpdate = true
          if (m.instanceColor) m.instanceColor.needsUpdate = true
        }
      }
    },
  }
}
