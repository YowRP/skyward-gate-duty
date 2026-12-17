// World coordinates are relative to the assigned gate. Permanent facilities stay at A1.
export const gates = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5']
export const bayWidth = 24
export const gateX = (s, index = 0) => (index - gates.indexOf(s.f.gate)) * bayWidth
export const nearestBay = (pose) => Math.round(pose.x / bayWidth) * bayWidth
export const nearCafe = (s) =>
  Math.abs(s.pose.x - (gateX(s) - 9.22)) < 3.59 && s.pose.z < 5.44 && s.pose.z > -0.88
export const hallZ = 1.05
export const archZ = 5.98
export const sideAisle = -5.27
