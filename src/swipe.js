import * as T from 'three'
import { glassTap, groupGlass } from './scanMotion.js'

// The group lane keeps one piece of arm geometry for the coat and hand.
// Steer that instance about the real shoulder and shorten only along the
// sleeve as each traveler swipes the vertical scanner on the move.
const shoulder = new T.Vector3(),
  grip = new T.Vector3(),
  target = new T.Vector3(),
  axis = new T.Vector3(),
  dir = new T.Vector3()
const identity = new T.Quaternion(),
  rotation = new T.Quaternion(),
  result = new T.Quaternion(),
  m = new T.Matrix4(),
  scale = new T.Matrix4(),
  card = new T.Matrix4()
const front = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI)
export function swipeCard(arm, set, pose, size) {
  const weight = glassTap(pose, size)
  if (!weight) return arm
  shoulder.set(0.21, 0.97, 0).applyMatrix4(arm)
  grip.copy(set.tip).applyMatrix4(arm)
  target.set(groupGlass.x + 0.073, Math.max(0.819, shoulder.y), groupGlass.z + 0.027)
  axis.copy(grip).sub(shoulder)
  dir.copy(target).sub(shoulder)
  const leaving = dir.length() < axis.length()
  const ratio = 1 + weight * (dir.length() / axis.length() - 1)
  axis.normalize()
  dir.normalize()
  rotation.setFromUnitVectors(axis, dir)
  result.copy(identity).slerp(rotation, weight)
  scale.identity()
  const u = axis.toArray()
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 3; k++) scale.elements[j * 4 + k] += (ratio - 1) * u[j] * u[k]
  arm
    .premultiply(m.makeTranslation(-shoulder.x, -shoulder.y, -shoulder.z))
    .premultiply(scale)
    .premultiply(m.makeRotationFromQuaternion(result))
    .premultiply(m.makeTranslation(shoulder.x, shoulder.y, shoulder.z))
  grip.copy(set.tip).applyMatrix4(arm)
  // Interpolate in the hand frame. Keep the badge's edge in the grip as
  // it rotates flat against the reader. The glass is the physical stop.
  rotation.setFromRotationMatrix(m.extractRotation(arm)).slerp(front, weight)
  const width = size + (1.34 - size) * weight
  const height = size + (0.81 - size) * weight
  card
    .makeTranslation(grip.x, grip.y, grip.z)
    .multiply(m.makeRotationFromQuaternion(rotation))
    .multiply(m.makeScale(width, height, size + (1 - size) * weight))
    .multiply(
      m.makeTranslation(
        -set.tip.x + (0.073 * weight) / width,
        -set.tip.y + 0.058 * weight,
        -set.tip.z - 0.001 * weight,
      ),
    )
  // Draw the hand in across the body before passing the scanner.
  // Keep the leading corners on the visible side of the glass, including
  // when a small hand changes pitch. Keep the shoulder socket fixed.
  const e = card.elements
  const edge = (i) =>
    0.0645 * Math.abs(e[i]) + 0.0755 * Math.abs(e[i + 4]) + 0.0065 * Math.abs(e[i + 8])
  target.set(set.tip.x, set.tip.y - 0.058, set.tip.z + 0.021).applyMatrix4(card)
  const dx = leaving
    ? Math.max(0, groupGlass.x + 0.154 - target.x + edge(0)) *
      T.MathUtils.smoothstep(1 - weight, 0, 0.464) *
      T.MathUtils.smoothstep(weight, 0, 0.04)
    : 0
  const touch =
    1 - T.MathUtils.smoothstep(target.x + dx - edge(0), groupGlass.x + 0.131, groupGlass.x + 0.16)
  const dz =
    Math.min(0.126, Math.max(0, groupGlass.z + 0.0005 - target.z + edge(2))) *
    touch *
    T.MathUtils.smoothstep(weight, 0, 0.06)
  if (dx || dz) {
    e[12] += dx
    e[14] += dz
    dir.copy(grip).sub(shoulder)
    dir.divideScalar(dir.lengthSq())
    m.set(
      1 + dx * dir.x,
      dx * dir.y,
      dx * dir.z,
      -dx * dir.dot(shoulder),
      0,
      1,
      0,
      0,
      dz * dir.x,
      dz * dir.y,
      1 + dz * dir.z,
      -dz * dir.dot(shoulder),
      0,
      0,
      0,
      1,
    )
    arm.premultiply(m)
  }
  return card
}
