import { jetPoint, jetService, jetStand } from './jetRoute.js'
import { actor } from './actors.js'
import {
  group,
  soft,
  box,
  rod,
  shade,
  glow,
  between,
  pi,
  batch,
  label,
  words,
  mat,
} from './shapes.js'
import { stand, yaw, point, ease, taxiTime } from './apron.js'
const ink = 0x14354c,
  gold = 0xffb228,
  black = 0x202b39,
  silver = 0xb7c9cf,
  white = 0xfff7dd
import {
  beltDuration,
  drop,
  handlingTime,
  pieces,
  returnPeriod,
  batchSize,
  dueInHold,
} from './bags.js'
import { slot, loadSlot, cartShift, returnWorker, loadWorker, trolleySize } from './bagMotion.js'
import { handlerGrip, steerCart } from './handlerPose.js'
export { transferPose } from './bagMotion.js'
export { handlingTime, loadCount } from './bags.js'
const height = 0.65

const conveyorX = 3.79
const palette = [0xf4a516, 0x139990, 0xe25038, 0x6353a8, 0x2080bd]
function suitcase(root) {
  const bag = group(root)
  const shell = soft(bag, palette[0], 0, 0, 0, 0.45, 0.314, 0.41, 0.052)
  for (const d of [-1, 1]) {
    box(bag, ink, 0.112 * d, 0, 0, 0.033, 0.321, 0.417)
    box(bag, silver, 0.112 * d, 0.026, 0.213, 0.034, 0.046, 0.012)
  }
  soft(bag, ink, 0, 0.172, 0, 0.126, 0.052, 0.047, 0.017)
  const rush = box(bag, 0xfb3020, 0, 0.011, 0, 0.087, 0.336, 0.422)
  // Print the number on the case itself as well as in the live desk record.
  const tag = label(bag, 0, 0.016, 0.221, 0.24, 0.116, () => {}, 128)
  const rear = tag.clone()
  rear.position.z = -0.221
  rear.rotation.y = pi
  rear.userData.unique = false
  const end = rear.clone()
  end.rotation.y = -pi / 2
  end.position.set(-0.228, 0.008, 0)
  bag.add(rear, end)
  bag.contact = shade(bag, 0, 0, 0.64, 0.59, 0.61, -0.146)
  bag.identify = (piece, express) => {
    rush.visible = express
    if (bag.userData.tag === piece.tag) return
    bag.userData.tag = piece.tag
    bag.userData.owner = piece.owner
    bag.name = piece.tag
    shell.material = mat(palette[piece.index % palette.length])
    const texture = tag.material.map
    const canvas = texture.image
    words(
      piece.tag.slice(-3),
      0.77,
      '#0a263f',
      '#fff7db',
    )(canvas.getContext('2d'), canvas.width, canvas.height)
    texture.needsUpdate = true
  }
  return bag
}
function bogie(root, x, y, z) {
  rod(root, black, x, y, z, 0.173, 0.102).rotation.z = pi / 2
  rod(root, silver, x, y, z, 0.102, 0.11).rotation.z = pi / 2
  rod(root, ink, x, y, z, 0.056, 0.117).rotation.z = pi / 2
  rod(root, gold, x, y, z, 0.027, 0.12).rotation.z = pi / 2
}
// The handler loads from the right. The controls and the long guard stay
// on the opposite side, clear of the bag's turning arc at the foot of the belt.
function loaderDetails(belt, frame, length) {
  for (const d of [-1, 1]) {
    const edge = 0.389 * d
    const end = d < 0 ? -0.29 : -0.84
    const head = -length + 0.4
    for (const z of [head, (head + end) * 0.5, end]) {
      rod(frame, silver, edge, 0.152, z, 0.017, 0.205)
      box(frame, ink, edge, 0.062, z, 0.09, 0.067, 0.076)
    }
    between(frame, gold, [edge, 0.25, head], [edge, 0.25, end], 0.023)
    between(frame, gold, [edge, 0.25, end], [edge, 0.061, end + 0.121], 0.021)
    box(frame, ink, edge, -0.035, -length + 0.076, 0.106, 0.179, 0.197)
    for (const z of [-0.59, -1.76, -2.76]) {
      box(frame, white, 0.432 * d, -0.034, z, 0.008, 0.042, 0.235, 'lit')
    }
    box(belt, white, d * 0.337, 0.399, 2.759, 0.17, 0.099, 2.754)
    box(belt, ink, d * 0.351, 0.389, 2.78, 0.153, 0.042, 1.28)
    rod(belt, gold, 0.339 * d, 0.589, 3.12, 0.066, 0.063).rotation.z = pi / 2
  }
  // Rubber intake drum with end caps and a low striped bumper.
  rod(frame, black, 0, -0.061, 0.331, 0.064, 0.696).rotation.z = pi / 2
  rod(frame, silver, 0, -0.061, 0.331, 0.035, 0.899).rotation.z = pi / 2
  box(frame, gold, 0, -0.146, 0.321, 0.856, 0.106, 0.069)
  for (let i = -3; i <= 3; i++)
    box(frame, ink, i * 0.112, -0.146, 0.359, 0.053, 0.096, 0.009).rotation.z = -0.44
  soft(belt, white, -0.507, 0.491, 3.458, 0.304, 0.371, 0.889, 0.04)
  box(belt, ink, -0.507, 0.471, 3.899, 0.248, 0.092, 0.015)
  for (let j = 0; j < 5; j++) box(belt, ink, -0.661, 0.503, 3.27 + j * 0.077, 0.01, 0.113, 0.024)
  soft(belt, ink, -0.525, 0.722, 3.769, 0.27, 0.119, 0.237, 0.022)
  for (const d of [-1, 1]) {
    rod(belt, d === 1 ? 0x31ce95 : 0xef432b, -0.525 + d * 0.06, 0.797, 3.783, 0.035, 0.035)
  }
  rod(belt, ink, -0.534, 0.86, 3.215, 0.026, 0.378)
  rod(belt, black, -0.534, 1.051, 3.215, 0.087, 0.058)
  rod(belt, 0xffab20, -0.534, 1.146, 3.215, 0.071, 0.133, 0.062, 'lit')
}

// A side reader leaves the intake open to the handler. The same local
// cutoff works on both inclines and in either direction. It reads the
// current tag only as the physical suitcase crosses the sensor.
function beltReader(frame) {
  const station = group(frame, -0.498, 0, -1.21)
  const casing = group(station)
  soft(casing, ink, 0, 0.194, 0, 0.139, 0.484, 0.174, 0.022)
  box(casing, gold, 0, 0.207, 0, 0.146, 0.091, 0.184)
  soft(casing, ink, 0, 0.453, 0, 0.348, 0.215, 0.15, 0.028)
  box(casing, silver, 0, 0.46, 0.078, 0.309, 0.157, 0.012)
  casing.rotation.x = -frame.rotation.x
  const text = label(casing, 0, 0.46, 0.088, 0.285, 0.133, () => {}, 128)
  const indicator = box(casing, 0x56ddff, 0, 0.57, 0, 0.222, 0.033, 0.075, 'lit')
  const flash = glow(casing, 0, 0.568, 0.057, 0.41, '#51ffbd')
  const stripe = box(station, 0x7dfffa, 0.498, 0.338, 0, 0.434, 0.014, 0.024, 'lit')
  let previous
  return function read(tag, distance, reverse) {
    const confirmed = distance > 0.213 && distance < 1.17
    const scanning = Math.abs(distance) <= 0.213
    stripe.visible = scanning
    flash.visible = confirmed
    if (confirmed) flash.scale.setScalar(0.49 * (1 - ease((distance - 0.39) / 0.78)))
    indicator.material = mat(confirmed ? 0x31f393 : scanning ? 0x6bffff : 0x48718a, 'lit')
    const value = tag && (confirmed || scanning) ? tag.slice(-3) : reverse ? '↓' : '↑'
    if (value !== previous) {
      const map = text.material.map
      const c = map.image
      words(value, 0.78, '#fffce5', '#0d3149')(c.getContext('2d'), c.width, c.height)
      map.needsUpdate = true
      previous = value
    }
  }
}
export function handling(root, s, adjacent = false) {
  const jet = !!s.f.international
  const st = jet ? jetService : stand(s)
  const angle = jet ? st.yaw : yaw
  const location = jet ? (x, z) => jetPoint(st, x, z) : (x, z) => point(s, x, z)
  const grp = group(root, st.x, 0, st.z)
  grp.scale.setScalar(st.scale)
  grp.rotation.y = angle
  const belt = group(grp, conveyorX, 0, 0)
  const frame = group(belt, 0, height, 4.28)
  const rise = jet ? 1.528 : 0.995,
    run = 3.33,
    length = Math.hypot(run, rise)
  frame.rotation.x = Math.atan2(rise, run)
  box(frame, black, 0, -0.067, -length / 2 + 0.16, 0.68, 0.13, length + 0.35)
  for (const d of [-1, 1]) {
    box(frame, gold, 0.389 * d, -0.03, -length / 2 + 0.16, 0.083, 0.169, length + 0.35)
    for (const z of [1.66, 3.8]) bogie(belt, 0.347 * d, 0.178, z)
    between(belt, silver, [0.29 * d, 0.284, 3.8], [0.29 * d, 1.36, 1.49], 0.044)
    between(belt, silver, [0.29 * d, 0.284, 1.66], [0.29 * d, 0.676, 3.8], 0.044)
  }
  soft(belt, ink, 0, 0.306, 2.8, 0.61, 0.227, 2.72)
  loaderDetails(belt, frame, length)
  shade(belt, 0, 2.76, 1.71, 5, 0.6)
  batch(belt)
  const read = beltReader(frame)
  const amber = glow(belt, -0.534, 1.15, 3.26, 0.42, '#ffae32')
  const slats = group(frame)
  for (let i = -1; i < 14; i++) box(slats, 0x576d79, 0, 0.002, -0.246 * i, 0.66, 0.012, 0.037)
  batch(slats)
  const hold = group(grp, conveyorX, height + rise + 0.015, 0.956)
  hold.rotation.y = jet ? 0 : 0.14
  soft(hold, ink, 0, 0.378, 0, 1.27, 0.972, 0.154, 0.071)
  soft(hold, 0x101726, 0, 0.379, 0.073, 1.13, 0.843, 0.053, 0.026)
  box(hold, gold, 0, 0.005, 0.089, 1.15, 0.059, 0.076)
  for (const d of [-1, 1]) {
    box(hold, silver, d * 0.583, 0.41, 0.08, 0.023, 0.792, 0.038)
    box(hold, gold, d * 0.583, 0.16, 0.097, 0.054, 0.183, 0.033)
    rod(hold, ink, d * 0.393, 0.866, 0.085, 0.044, 0.24).rotation.z = pi / 2
  }
  // Recessed cargo liner, sill rollers and work lights inside the open hatch.
  for (const d of [-1, 1]) {
    box(hold, 0x2a435a, 0.482 * d, 0.405, 0.112, 0.072, 0.691, 0.014)
    box(hold, 0xffe19e, 0.462 * d, 0.68, 0.119, 0.039, 0.091, 0.023, 'lit')
    for (let n = 0; n < 4; n++)
      box(hold, 0x687e89, 0.483 * d, 0.13 + n * 0.14, 0.121, 0.043, 0.016, 0.012)
    between(hold, 0x384453, [0.425 * d, 0.76, 0.121], [0.26 * d, 0.672, 0.121], 0.018)
  }
  box(hold, 0x44515d, 0, 0.755, 0.113, 0.84, 0.072, 0.014)
  box(hold, 0xffebbb, 0, 0.743, 0.13, 0.33, 0.022, 0.019, 'lit')
  for (let n = -3; n <= 3; n++)
    rod(hold, silver, n * 0.105, 0.051, 0.133, 0.025, 0.09).rotation.z = pi / 2
  batch(hold)
  // A partner inside the hatch pushes the case out onto the belt, then
  // withdraws as the outside handler steps up to receive it.
  const arms = group(grp, conveyorX, 0, 0)
  for (const d of [-1, 1]) {
    const glove = group(arms, 0.247 * d, 0, 0)
    soft(glove, 0x164568, 0, 0.025, -0.351, 0.103, 0.108, 0.632, 0.045)
    box(glove, 0xe5ed38, 0, 0.016, -0.136, 0.103, 0.108, 0.089)
    box(glove, white, 0, 0.016, -0.116, 0.105, 0.11, 0.021)
    soft(glove, 0xf49b14, 0, 0, -0.003, 0.071, 0.106, 0.136, 0.035)
    soft(glove, 0xffb32a, -0.038 * d, 0.035, 0.015, 0.046, 0.058, 0.079, 0.022)
  }
  batch(arms)
  const cover = group(hold, 0, 0.858, 0.087)
  soft(cover, white, 0, -0.469, 0, 1.246, 0.982, 0.084, 0.041)
  box(cover, ink, 0, -0.473, -0.045, 1.15, 0.877, 0.014)
  box(cover, white, 0, -0.657, -0.061, 0.83, 0.034, 0.013, 'lit')
  for (const d of [-1, 1]) box(cover, silver, d * 0.466, -0.474, -0.059, 0.042, 0.784, 0.021)
  batch(cover)
  const cart = group(grp, 6.18, 0, 4.27)
  soft(cart, gold, 0, 0.404, 0, 0.863, 0.171, 2.49, 0.032)
  box(cart, ink, 0, 0.496, 0, 0.78, 0.029, 2.426)
  for (const d of [-1, 1]) {
    for (const a of [-1, 1]) bogie(cart, 0.365 * d, 0.176, 0.886 * a)
    soft(cart, ink, 0, 0.842, 1.218 * d, 0.865, 0.94, 0.062, 0.025)
    box(cart, gold, 0, 1.273, 1.218 * d, 0.867, 0.063, 0.065)
    rod(cart, silver, 0.376, 0.941, d * 1.16, 0.027, 1.09)
    box(cart, ink, 0.422 * d, 0.411, 0, 0.029, 0.064, 2.32)
    for (const z of [-0.866, 0, 0.866])
      box(cart, white, 0.438 * d, 0.411, z, 0.008, 0.041, 0.233, 'lit')
    for (const a of [-1, 1]) {
      box(cart, silver, a * 0.38, 0.884, d * 1.253, 0.033, 0.738, 0.02)
      box(cart, 0xff5e35, a * 0.295, 0.552, d * 1.258, 0.113, 0.064, 0.02, 'lit')
    }
  }
  label(
    cart,
    0,
    0.882,
    1.255,
    0.754,
    0.236,
    words(adjacent ? s.f.gate : s.f.number, 0.73, '#ffe29c', null),
    256,
  )
  for (const y of [0.724, 1.24]) box(cart, silver, 0.382, y, 0, 0.036, 0.049, 2.48)
  // One full handle on the non-loading side, clear of the loader's turn.
  for (const d of [-1, 1])
    between(cart, silver, [0.382, 0.724, 0.325 * d], [0.53, 0.991, 0.325 * d], 0.022)
  between(cart, ink, [0.53, 0.991, -0.347], [0.53, 0.991, 0.347], 0.029)
  shade(cart, 0, 0, 1.75, 3.84, 0.66)
  batch(cart)
  // Only the two carts next to the belt need meshes. Rotate the same pool
  // through each trolley exchange, including long returns on a full B1.
  const spare = cart.clone()
  grp.add(spare)
  const carts = [cart, spare]
  const drivers = []
  const cases = []
  let heldCart
  return function draw(place, loader, guide) {
    const sec = taxiTime(s)
    const live = s.f.kind !== 'cancel' && !s.result && ['boarding', 'closed'].includes(s.stage)
    grp.visible = live && sec < 4
    loader.root.visible = false
    if (guide) guide.root.visible = false
    if (!grp.visible) return
    const list = pieces(s)
    const o = s.offload
    const backing = o?.started != null && s.elapsed >= o.started
    const t = handlingTime(s)
    const transfer = list[s.transferTag]
    const late =
      !backing && transfer && transfer.status !== 'intercepted' && t >= transfer.transferAt - 4.5
    const elapsed = backing
      ? Math.max(0, s.elapsed - o.started)
      : late
        ? t - transfer.transferAt
        : t
    // Ordinary international loading shows one case per six-bag movement.
    // Returning always shows each tag from the frozen removal list.
    const stride = backing ? 1 : batchSize(s)
    const count = backing ? o.indices.length : late ? 1 : Math.ceil(list.length / stride)
    const item = (k) => {
      if (backing) return list[o.indices[k]]
      if (late) return transfer
      const first = k * stride
      // The last cart's tag can never represent an earlier batch.
      return list[first] === transfer ? list[first + 1] : list[first]
    }
    const at = (k) =>
      backing ? k * returnPeriod : late ? 0 : dueInHold(s, item(k)) - drop - beltDuration
    let turn = 0
    while (turn + 1 < count && elapsed >= at(turn + 1)) turn++
    const phase = count ? Math.max(0, elapsed - at(turn)) : 0
    const finish =
      !count || (backing ? o.cleared : phase >= drop + beltDuration && turn === count - 1)
    const pose = backing
      ? returnWorker(turn, phase)
      : loadWorker(turn, count, late ? elapsed : phase, true)
    const offset = ease(sec / 3.8)
    const exitX = jet ? 3.85 : adjacent ? 3.63 : 5.45
    const exitZ = jet ? 7.4 : adjacent ? 4.95 : 5.86
    const shifted = offset * exitX
    const pull = offset * exitZ
    amber.visible = !finish || sec > 0
    const lightSize = 0.23 + 0.19 * (0.5 + 0.5 * Math.cos(elapsed * 6.3))
    amber.scale.set(lightSize, lightSize, 1)
    const out = ease((sec - 1) / 2.87)
    // Back down from the sill first and follow the cart along the same
    // service pocket. The loader stays between the belt and the trolley.
    belt.position.z = 1.36 * ease(sec / 1.21) + (exitZ - 1.36) * out
    belt.position.x = conveyorX + exitX * out
    hold.visible = sec < 1.68
    cover.rotation.x = -1.85 * (backing ? 1 : ease(t / 1.3)) * (1 - ease((sec - 0.58) / 1.1))
    slats.position.z =
      (backing ? 1 : -1) * ((((finish ? 0 : elapsed) * length) / beltDuration) % 0.246)
    arms.visible = false
    for (const bag of cases) bag.visible = false
    for (const c of carts) c.visible = false
    for (const driver of drivers) if (driver) driver.root.visible = false
    const decks = Math.ceil(count / trolleySize)
    const current = Math.floor(turn / trolleySize)
    let used = 0,
      reading,
      delta = Infinity
    const position = (deck, clock) => {
      const shift = cartShift(deck, clock, backing, deck === decks - 1)
      if (late && clock < 0) {
        // Arrive at the diversion bay at cut-off. A no-show's case stays
        // there. Only a passenger cleared to fly gets the last belt run.
        shift.x += 1.38 * ease(-clock) + 6.5 * ease((-clock - 1) / 3.5)
        shift.z -= 0.79 * ease(-clock)
      }
      return shift
    }
    for (let deck = Math.max(0, current - 1); deck < Math.min(decks, current + 2); deck++) {
      const shift = position(deck, elapsed)
      if (shift.x > 6) continue
      const tray = carts[deck % 2]
      tray.visible = true
      tray.position.set(6.18 + shifted + shift.x, 0, 4.27 + pull + shift.z)
      const driver = (drivers[deck % 2] ??= actor(grp, deck % 2 ? 9 : 1, 'guide'))
      const driverX = tray.position.x + 0.966,
        driverZ = tray.position.z
      // Reuse camera culling and LOD, then use the tray's local frame so
      // the worker inherits exactly the stand's scale and bearing.
      place(driver, ...location(driverX, driverZ), angle - pi / 2, 'Idle', true, st.scale)
      if (driver.root.visible) {
        driver.root.position.set(driverX, 0, driverZ)
        driver.root.rotation.y = -pi / 2
        driver.root.scale.setScalar(1)
        const previous = position(deck, elapsed - 0.1)
        const movingOut = sec > 0 ? offset - ease((sec - 0.1) / 3.8) : 0
        const dx = shift.x - previous.x + movingOut * exitX
        const dz = shift.z - previous.z + movingOut * exitZ
        const follow = Math.atan2((pose.bag?.[2] ?? pose.z) - driverZ, driverX - pose.x)
        steerCart(driver, driverX, driverZ, dx, dz, follow, elapsed)
      }
      for (let k = deck * trolleySize; k < Math.min(count, (deck + 1) * trolleySize); k++) {
        if (backing && k > turn) break
        const piece = item(k)
        if (piece.status === 'intercepted') continue
        const u = backing
          ? k < turn || o.cleared
            ? -1
            : drop + beltDuration - phase
          : elapsed - at(k)
        if (!backing && u >= drop + beltDuration) continue
        const bag = (cases[used] ??= suitcase(grp))
        used++
        bag.visible = true
        bag.identify(piece, piece.tag === s.expressTag)
        bag.contact.visible = u < 0 || u >= drop
        bag.rotation.set(0, 0, 0)
        if (u < 0) {
          bag.rotation.y = pi
          const where = slot(backing ? 9 - (k % 10) : loadSlot(k, count))
          bag.position.set(tray.position.x - 0.16, where.y, tray.position.z - 4.27 + where.z)
        } else if (u < drop) {
          bag.position.set(...pose.bag)
          // Maintain a constant grip while the handler pivots between ends.
          bag.rotation.y = pose.facing + pi / 2
        } else {
          const travel = (u - drop) / beltDuration
          const z = 4.28 - 3.61 * travel
          const onBelt = Math.min(1, (4.28 - z) / run)
          bag.rotation.x = frame.rotation.x * ease(travel * 6)
          const y = height + 0.173 / Math.cos(bag.rotation.x) + rise * onBelt
          bag.position.set(conveyorX, y, z)
          reading = piece.tag
          delta =
            ((4.28 - z) / Math.cos(frame.rotation.x) + 0.173 * Math.tan(frame.rotation.x) - 1.21) *
            (backing ? -1 : 1)
          // Catch inbound pieces at the sill as well as sending back only
          // confirmed returns. Each glove follows the actual case incline.
          if (z < 1.83) {
            const release = ease((z - 1.395) / 0.41)
            arms.visible = true
            arms.position.set(conveyorX, y + 0.041 + 0.19 * release, z - 0.05 - 0.945 * release)
            arms.rotation.x = 0.28 - 0.12 * release
          }
        }
      }
    }
    read(reading, delta, backing)
    // Bags pulled before loading never come out of the hold. Keep them on
    // a separate cart beside the belt, isolated from actual return slots.
    if (heldCart) heldCart.visible = false
    if (s.noShows?.length) {
      let intercepted = 0
      for (const piece of list) {
        if (piece.status !== 'intercepted') continue
        if (!heldCart) {
          heldCart = cart.clone()
          grp.add(heldCart)
        }
        heldCart.visible = true
        heldCart.position.set(8.65, 0, 3.15)
        const bag = (cases[used] ??= suitcase(grp))
        used++
        bag.visible = true
        bag.identify(piece, piece.tag === s.expressTag)
        bag.contact.visible = true
        bag.rotation.set(0, pi, 0)
        const where = slot(9 - intercepted)
        bag.position.set(heldCart.position.x - 0.16, where.y, heldCart.position.z - 4.27 + where.z)
        if (++intercepted >= trolleySize) break
      }
    }
    place(
      loader,
      ...location(pose.x + shifted, pose.z + pull),
      angle + pose.facing + (pi / 2 - pose.facing) * ease(sec / 0.46),
      sec > 0 || pose.walking ? 'Walk' : 'Idle',
      true,
      st.scale,
    )
    if (loader.root.visible && sec === 0) {
      const look = pose.bag
        ? (backing ? 1 : -1) * Math.sin(pi * pose.reach) * 0.21
        : 0.12 * Math.sin(t * 1.04)
      handlerGrip(loader, pose, look)
    }
    if (!guide) return
    // Stay to the right of the passenger path, opposite the step-free lift.
    const walkIn = 1 - ease(t / 2.15),
      walkOut = ease(sec / 3.3)
    const busy = (s.groups ? [...s.ps, ...s.groups.people] : s.ps).some(
      (p) => p.state === 'passing' && p.z < -7.24,
    )
    if (sec < 3.35) {
      const wave = busy || t % 7 < 2.4
      place(
        guide,
        ...(jet
          ? jetPoint(jetStand, -14.82 - 1.4 * walkIn - 3.6 * walkOut, 4.24 + 2.73 * walkOut)
          : point(
              s,
              -2.28 + walkIn * 0.53 + walkOut * 1.27,
              4.66 + walkIn * 1.71 + walkOut * 3.28,
            )),
        (jet ? jetStand.yaw + 1.1 : yaw) +
          (walkIn > 0
            ? -2.84
            : walkOut > 0
              ? 0.38
              : busy
                ? -1.13 + 0.42 * Math.sin(t * 1.87)
                : -0.56),
        walkIn > 0 || walkOut > 0 ? 'Walk' : wave ? 'Wave' : 'Idle',
        true,
        1,
      )
    }
  }
}
