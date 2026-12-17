// All dimensions below use the stand coordinate system. The bridge and its
// walkable surface both end at the forward left door, independent of the camera.
export const bridge = { x: 2.28, start: -7.1, landing: -20.8, end: -22.23, y: 3.46 }
export const jetDoor = -11.8
export const jetNoseGear = -11.85
export const jetAngle = 0.39
export const jetStand = {
  x: bridge.x - jetDoor * Math.cos(jetAngle) - 1.9 * Math.sin(jetAngle),
  z: bridge.end + jetDoor * Math.sin(jetAngle) - 1.9 * Math.cos(jetAngle),
  yaw: jetAngle,
}
export function jetPoint(at, x, z) {
  return [
    at.x + x * Math.cos(at.yaw) + z * Math.sin(at.yaw),
    at.z - x * Math.sin(at.yaw) + z * Math.cos(at.yaw),
  ]
}
export function bridgePath(p) {
  const b = bridge
  const x = b.x + (p.bridgeOffset ?? (p.id < 10 ? -0.37 : 0.37))
  return [
    [x, -6.23, 0, 'exit', 1.36],
    [x, b.start, 0, 'exit', 1.36],
    [x, b.landing, b.y, 'bridge', 1.47],
    [x, -21.95, b.y, 'platform', 1.2],
    [b.x, b.end, b.y, 'cabin', 1.06],
    [b.x - 0.38, b.end - 0.97, b.y, 'cabin', 1.12],
  ]
}
const smooth = (v) => ((v = Math.min(1, Math.max(0, v))), v * v * (3 - 2 * v))
// Pull the tug straight back, wrap a turn around the mains and stop for
// disconnect. Leave under own power, routing behind the active regional bay.
export function jetPath(seconds) {
  const reverse = 17 * smooth((seconds - 3.7) / 5.5)
  const forward = 0.97 * Math.max(0, seconds - 10.06) ** 2
  const r = 16,
    turnLength = 12,
    arc = Math.min(14, forward)
  const a = jetAngle,
    b = a - Math.max(0, reverse - 5) / r,
    c = b - arc / r
  const center = jetPoint(jetStand, Math.min(5, reverse), 0)
  const x =
    center[0] +
    r * (Math.sin(a) - Math.sin(b) + Math.sin(c) - Math.sin(b)) -
    (forward - arc) * Math.cos(c)
  const z =
    center[1] +
    r * (Math.cos(a) - Math.cos(b) + Math.cos(c) - Math.cos(b)) +
    (forward - arc) * Math.sin(c)
  return {
    x,
    z,
    yaw: c,
    steering:
      reverse > 5 && reverse < 5 + turnLength ? -0.45 : forward > 0 && forward < 14 ? 0.45 : 0,
    distance: forward - reverse,
  }
}
// One mobile belt on the service (starboard) side. Its trolley, worker and
// camera all use the same origin. Local belt coordinates are shared with A1.
const [serviceX, serviceZ] = jetPoint(jetStand, -7.65 + 3.79, -0.95)
export const jetService = { x: serviceX, z: serviceZ, yaw: jetAngle + Math.PI, scale: 1 }
