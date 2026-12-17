// Times in seconds of visible playback. This clock is separate from the flight.
export const unveiling = 10.65
export const finished = 13.4
export const cues = [1.45, 4.76, 6.24, 8.47, unveiling]
export const hits = [1.98, 2.82, 3.66, 4.5, 5.34]
export const impact = (worker, index) => hits[index] + worker * 0.35
export const stepTime = (time, elapsed) =>
  Math.min(finished, time + Math.min(0.105, Math.max(0, elapsed)))
export function swing(t, i) {
  const d = Math.min(...hits.map((_, k) => Math.abs(t - impact(i, k))))
  return (1 - Math.cos(Math.PI * Math.min(1, d / 0.42))) / 2
}
export function stageAt(t) {
  return cues.reduce((stage, start) => stage + Number(t >= start), 0)
}
// The electric tug draws the sign cart along a clear aisle, locks its
// wheels for the installation, then backs the empty cart out.
export function deliveryFrame(t, project) {
  const ramp = (u) => (u >= 1 ? 1 : u <= 0 ? 0 : u * u * (3 - 2 * u))
  const inbound = project === 'wing' ? 6.7 : project === 'hall' ? 5.74 : 4.64
  const parked = ramp(t / 1.34),
    reverse = ramp((t - 6.92) / 1.81)
  const x = -inbound * (1 - parked) - (inbound + 1.8) * reverse
  return {
    x,
    wheel: -x / 0.187,
    loadX: -inbound * (1 - parked),
    visible: reverse < 1,
    brake: t >= 1.29 && t < 6.92,
    reverse: t >= 6.92,
  }
}
