// Route a floor tap around static furniture on a 35 cm grid. Check the
// continuous path again when removing redundant waypoints, including the
// segment from the player's real position and the last step to the desk.
function visible(a, b, clear) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08))
  let lastX = a.x,
    lastZ = a.z
  for (let i = 1; i <= steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps,
      z = a.z + ((b.z - a.z) * i) / steps
    if (!clear(x, z)) return false
    // Even a very short diagonal can clip the corner of a counter. Check
    // the opposite corners of the same rectangle against the floor plan.
    if (a.x !== b.x && a.z !== b.z && (!clear(x, lastZ) || !clear(lastX, z))) return false
    lastX = x
    lastZ = z
  }
  return true
}

// A short priority queue keeps taps from the back of Summit Hall responsive
// without searching the entire 240 m concourse on the far side of the wall.
function enqueue(q, n) {
  let i = q.length
  while (i > 0) {
    const p = (i - 1) >> 1
    if (q[p].rank <= n.rank) break
    q[i] = q[p]
    i = p
  }
  q[i] = n
}
function take(q) {
  const first = q[0],
    last = q.pop()
  if (q.length) {
    let i = 0
    while (2 * i + 1 < q.length) {
      let k = i * 2 + 1
      if (k + 1 < q.length && q[k + 1].rank < q[k].rank) k++
      if (q[k].rank >= last.rank) break
      q[i] = q[k]
      i = k
    }
    q[i] = last
  }
  return first
}

export function path(start, x, z, clear) {
  const target = { x, z }
  if (visible(start, target, clear)) return [target]
  const k = 0.35,
    q = [{ x: start.x, z: start.z, u: 0, v: 0, cost: 0, rank: 0 }]
  const costs = new Map([[0, 0]])
  let best = q[0],
    dist = Infinity
  for (let steps = 0; q.length && steps < 40000;) {
    const n = take(q)
    if (costs.get(n.u * 4096 + n.v) < n.cost) continue
    costs.set(n.u * 4096 + n.v, -1)
    steps++
    const d = Math.hypot(n.x - x, n.z - z)
    if (d < dist) {
      dist = d
      best = n
    }
    if (d < 0.4 && visible(n, target, clear)) {
      best = { ...target, parent: n }
      break
    }
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue
        const u = n.u + dx,
          v = n.v + dz
        const key = u * 4096 + v
        const cost = n.cost + (dx && dz ? Math.SQRT2 : 1)
        if (costs.has(key) && costs.get(key) <= cost + 1e-6) continue
        const a = start.x + u * k,
          b = start.z + v * k
        if (!clear(a, b) || !clear((n.x + a) / 2, (n.z + b) / 2)) continue
        if (dx && dz && (!clear(a, n.z) || !clear(n.x, b))) continue
        const ax = Math.abs(a - x),
          az = Math.abs(b - z)
        const h = (Math.max(ax, az) + (Math.SQRT2 - 1) * Math.min(ax, az)) / k
        costs.set(key, cost)
        enqueue(q, { u, v, x: a, z: b, parent: n, cost, rank: cost + 1.07 * h })
      }
  }
  // Prefer the furthest waypoint in direct line of sight. A blocked target
  // such as a passenger standing beside an armrest ends at the closest point.
  const nodes = []
  for (let p = best; p; p = p.parent) nodes.push({ x: p.x, z: p.z })
  const result = []
  for (let i = nodes.length - 1; i > 0;) {
    // Exponential strides avoid repeatedly ray-testing the full distance
    // to the opposite end of a long concourse when close to a corner.
    let j = i - 1
    let stride = 2
    while (j > 0 && visible(nodes[i], nodes[Math.max(0, i - stride)], clear)) {
      j = Math.max(0, i - stride)
      stride *= 2
    }
    let blocked = Math.max(0, i - stride)
    while (j - blocked > 1) {
      const mid = (j + blocked) >> 1
      if (visible(nodes[i], nodes[mid], clear)) j = mid
      else blocked = mid
    }
    result.push(nodes[j])
    i = j
  }
  return result
}
