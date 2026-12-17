import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Each object is one instanced layer for the entire hall. Local origin is
// the reader's left thumb; the book opens towards the centre of the body.
function mesh(parts) {
  return mergeGeometries(
    parts.map(([x, y, z, w, h, d, color, tilt = 0]) => {
      const b = new T.BoxGeometry(w, h, d).rotateY(tilt).translate(x, y, z)
      const rgb = new T.Color(color)
      const data = new Float32Array(b.attributes.position.count * 3)
      for (let i = 0; i < data.length; i += 3) rgb.toArray(data, i)
      b.setAttribute('color', new T.BufferAttribute(data, 3))
      return b
    }),
  )
}
function screen(w, h) {
  const x = 0.019 - w / 2,
    y = h * 0.3
  return mesh([
    [x, y, 0, w, h, 0.016, 0x13273a],
    [x, y, -0.009, w - 0.016, h - 0.028, 0.004, 0xcfefff],
    [x, y + 0.203 * h, -0.012, w - 0.022, h * 0.263, 0.004, 0x268eb0],
    [x, y + 0.013, -0.012, w - 0.023, h * 0.047, 0.004, 0xf4b64c],
    [x, y - 0.145 * h, -0.012, w * 0.49, 0.008, 0.004, 0x2a608a],
    [x + 0.21 * w, y + 0.38 * h, 0.01, 0.017, 0.017, 0.006, 0x62778a],
    [x, y, 0.01, w * 0.27, w * 0.23, 0.004, 0xffbd50],
  ])
}
const shapes = {
  phone: screen(0.093, 0.167),
  tablet: screen(0.182, 0.23),
  book: mesh([
    [-0.104, 0.02, 0.024, 0.031, 0.208, 0.041, 0x9c3730],
    ...[-1, 1].flatMap((k) => [
      [-0.104 + 0.066 * k, 0.02, 0.011, 0.135, 0.21, 0.01, 0xb33125, 0.29 * k],
      [-0.104 + 0.066 * k, 0.02, -0.004, 0.124, 0.197, 0.022, 0xffefc2, 0.29 * k],
      [-0.104 + 0.066 * k, 0.066, 0.021, 0.076, 0.046, 0.013, 0xffcc52, 0.29 * k],
      ...[0, 1, 2].map((n) => [
        -0.104 + 0.066 * k,
        0.063 - n * 0.019,
        -0.017,
        0.093,
        0.005,
        0.004,
        0x745345,
        0.29 * k,
      ]),
    ]),
  ]),
  card: mesh([
    [0, 0, 0, 0.108, 0.071, 0.009, 0x096f7a],
    [0, 0.014, 0.006, 0.106, 0.014, 0.004, 0xf3bd4b],
  ]),
}
export function loungeProps(root) {
  const paint = new T.MeshLambertMaterial({ vertexColors: true })
  const sets = {}
  for (const [name, geo] of Object.entries(shapes)) {
    const part = new T.InstancedMesh(geo, paint, 28)
    part.frustumCulled = false
    part.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(part)
    sets[name] = part
  }
  const visuals = Object.values(sets)
  const loc = new T.Matrix4(),
    shift = new T.Matrix4()
  return {
    reset() {
      for (const part of visuals) part.count = 0
    },
    hold(pose, hand, wrist, beat) {
      const key = pose.reading || (pose.payment > 0.02 && 'card')
      if (!key) return false
      const piece = sets[key]
      loc
        .copy(hand)
        .multiply(shift.makeTranslation(wrist.x, wrist.y - 0.057, wrist.z + 0.012))
        .multiply(shift.makeRotationX(key === 'card' ? 0.48 : 1.88 + 0.034 * Math.sin(beat)))
        .multiply(shift.makeRotationY(key === 'card' ? 0 : 0.24))
      if (pose.reading)
        loc.multiply(shift.makeScale(pose.attention, pose.attention, pose.attention))
      piece.setMatrixAt(piece.count++, loc)
      return true
    },
    commit() {
      for (const part of visuals) {
        part.visible = part.count > 0
        if (part.visible) part.instanceMatrix.needsUpdate = true
      }
    },
  }
}
