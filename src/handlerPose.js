// Two-link reach IK for the approved character rig. Express the load in
// the handler's own frame so both grips stay fixed through turns, changes
// of stand scale, and a reversed sequence restored partway through a lift.
const clamp = (x) => Math.max(-1, Math.min(1, x))
const mix = (a, b, t) => a + (b - a) * t
const rigs = new WeakMap()
function bind(loader) {
  const node = (name) => loader.model.getObjectByName(name)
  const arms = ['L', 'R'].map((d, i) => ({
    side: i ? -1 : 1,
    upper: node('UpperArm' + d),
    elbow: node('Elbow' + d),
    wrist: node('Wrist' + d),
    palm: node('Palm' + d),
    thigh: node('Thigh' + d),
    knee: node('Knee' + d),
    ankle: node('Ankle' + d),
    fingers: ['Index', 'Middle', 'Ring', 'Little'].map((n) => [node(n + d), node(n + 'Bend' + d)]),
  }))
  return { arms, spine: node('Spine'), hips: node('Hips'), head: node('Head') }
}

export function handlerGrip(loader, pose, look = 0) {
  if (!rigs.has(loader)) rigs.set(loader, bind(loader))
  const { arms, spine, hips, head } = rigs.get(loader)
  const scale = loader.model.scale.y
  const { reach, bend, bag } = pose
  // Only the low shelf calls for a squat. Use the two leg links to
  // lower the hips, keeping feet planted instead of stretching the arms.
  const low = bag ? Math.max(0, Math.min(1, (0.839 - bag[1]) / 0.17)) : 0
  const squat = 0.596 * low * bend
  const pitch = 0.195 * reach + 0.177 * bend
  const hipY = 0.575 - 0.476 * (1 - Math.cos(squat))
  hips.position.y = hipY
  hips.rotation.set(0, 0, 0)
  spine.rotation.set(pitch, 0, 0)
  head.rotation.set(0.088 * reach - 0.066 * bend + 0.25 * low * reach, look, 0)
  // Fingers rest near the closer edge of the two opposite side panels.
  // The support point is held even when the floor animation is walking.
  const wristY = bag ? (bag[1] - 0.039) / scale : 0.79
  const wristZ = (0.482 - 0.083 - 0.052) / scale
  const down = hipY + 0.398 * Math.cos(pitch) - wristY
  const forward = wristZ - 0.398 * Math.sin(pitch)
  const a = 0.181,
    b = 0.174
  const r = Math.max(0.01, Math.min(a + b - 0.001, Math.hypot(down, forward)))
  const upper = Math.atan2(forward, down) - Math.acos(clamp((a * a + r * r - b * b) / (2 * a * r)))
  const elbow = Math.acos(clamp((r * r - a * a - b * b) / (2 * a * b)))
  for (const arm of arms) {
    const { side } = arm
    arm.upper.rotation.set(mix(-0.092, -upper - pitch, reach), 0, side * mix(0.173, 0.047, reach))
    arm.elbow.rotation.set(mix(-0.28, -elbow, reach), 0, 0)
    arm.wrist.rotation.set((-Math.PI / 2 + upper + elbow) * reach, 0, 0)
    arm.palm.rotation.set(0, -0.04 * side, 0)
    for (const [base, end] of arm.fingers) {
      base.rotation.z = -side * (0.21 + 0.065 * reach)
      end.rotation.z = -side * (0.34 + 0.15 * reach)
    }
    if (!pose.walking) {
      arm.thigh.rotation.x = -squat
      arm.knee.rotation.x = 2 * squat
      arm.ankle.rotation.x = -squat
    }
  }
}

// The second handler steers the castered trolley from the outside rail.
// Elbows absorb the lean while the palms stay at 1.00 m. Drive the steps
// from displacement in the service bay, including side steps to clear it.
export function steerCart(worker, x, z, dx, dz, look, time) {
  handlerGrip(worker, { reach: 1, bend: 0, bag: [0, 1.04, 0] })
  const { head, arms } = rigs.get(worker)
  const speed = Math.hypot(dx, dz)
  const amount = Math.min(1, speed / 0.084)
  const turn = amount / Math.max(0.001, speed)
  const step = ((x + z) * 2 * Math.PI) / 0.86
  head.rotation.x += (1 - amount) * (0.06 + 0.029 * Math.cos(time * 1.51))
  head.rotation.y = mix(look, (dz - dx * 0.36) * turn, amount)
  for (const { side, thigh, knee, ankle } of arms) {
    const phase = side * Math.sin(step)
    const lift = Math.max(0, side * Math.cos(step)) * amount
    thigh.rotation.set(phase * dx * turn * 0.32 - 0.23 * lift, 0, phase * dz * turn * 0.23)
    knee.rotation.set(lift * 0.48, 0, 0)
    ankle.rotation.set(-thigh.rotation.x - knee.rotation.x, 0, -thigh.rotation.z)
  }
}
