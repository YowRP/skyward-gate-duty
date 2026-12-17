// Layer a short, open-handed gesture over Mina's own idle clip. Restore
// the clip before mixing the next frame, even if a player closes the desk.
export function explainConsole(mina) {
  const bones = ['Head', 'UpperArmL', 'ElbowL', 'WristL'].map((name) =>
    mina.model.getObjectByName(name),
  )
  const original = bones.map((j) => j.quaternion.clone())
  let previous,
    since = 0,
    applied = false
  return {
    reset() {
      if (!applied) return
      bones.forEach((j, i) => j.quaternion.copy(original[i]))
      applied = false
    },
    cue(s, t) {
      const d = s.dispatch
      const row = !s.c.learned?.flightList ? 0 : !d.ramp ? 1 : !d.cabin ? 2 : 3
      if (row !== previous) {
        since = t
        previous = row
      }
      const elapsed = t - since
      const weight = Math.max(0, Math.min(1, elapsed / 0.34, (2.9 - elapsed) / 0.62))
      if (!weight) return
      bones.forEach((j, i) => original[i].copy(j.quaternion))
      const [head, arm, elbow, wrist] = bones
      const nod = row === 3 || d.pending ? Math.sin(6 * elapsed) * 0.085 : 0
      head.rotation.y += weight * (0.54 - 0.26 * Math.cos(elapsed * 2.2))
      head.rotation.x += weight * (nod + 0.035 * row)
      const blend = (j, x, y, z) =>
        j.rotation.set(
          ...[x, y, z].map((v, i) => {
            const a = j.rotation[['x', 'y', 'z'][i]]
            return a + (v - a) * weight
          }),
        )
      blend(arm, -0.26, 0.18, 1.89 - row * 0.141)
      blend(elbow, -0.14, 0.08, 0.57 - row * 0.05)
      blend(wrist, 0.13, 0.3, 0.02 + 0.12 * Math.sin(4 * t))
      applied = true
    },
  }
}
