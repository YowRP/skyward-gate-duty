import { prepareFace, handScanner } from './handScan.js'
import { swing } from './buildTime.js'
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { group, soft, box, rod, ball, between, shade, batch } from './shapes.js'
import { people } from './state.js'
const templates = {}
async function load(key) {
  const data = Uint8Array.from(atob(document.getElementById(key).textContent.trim()), (c) =>
    c.charCodeAt(0),
  )
  const raw = await new Response(
    new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')),
  ).arrayBuffer()
  const file = await new GLTFLoader().parseAsync(raw, '')
  // Bin close vertices for background actors, keeping the original rig and motion.
  file.scene.traverse((o) => {
    if (!o.isMesh) return
    o.frustumCulled = false
    const src = o.geometry,
      pos = src.attributes.position
    if (pos.count < 120) return
    const resolution = /Head_skin|Eye/.test(o.name) ? 115 : 68,
      found = new Map(),
      map = []
    for (let j = 0; j < pos.count; j++) {
      const k = [pos.getX(j), pos.getY(j), pos.getZ(j)]
        .map((n) => Math.round(n * resolution))
        .join(',')
      if (!found.has(k)) found.set(k, j)
      map.push(found.get(k))
    }
    const idx = src.index?.array ?? map.map((_, i) => i),
      ids = []
    for (let i = 0; i < idx.length; i += 3) {
      const a = map[idx[i]],
        b = map[idx[i + 1]],
        c = map[idx[i + 2]]
      if (a !== b && b !== c && c !== a) ids.push(a, b, c)
    }
    if (ids.length > 18 && ids.length < idx.length * 0.88) {
      const lo = new T.BufferGeometry()
      for (const [key, att] of Object.entries(src.attributes)) lo.setAttribute(key, att)
      lo.setIndex(ids)
      src.userData.low = lo
    }
  })
  templates[key] = file
}
export async function loadActors() {
  await Promise.all(['Mina', 'Theo'].map(load))
}
function paint(o, color) {
  const geom = o.geometry,
    src = geom.attributes.color
  if (!src) return
  const attr = src.clone(),
    target = new T.Color(color),
    m = new T.Color()
  for (let i = 0; i < src.count; i++) {
    m.fromBufferAttribute(src, i)
    const v = Math.max(m.r, m.g, m.b)
    if (v > 0.65 && m.b > 0.46 && m.r > 0.52) continue
    const coeff = Math.min(1.15, Math.pow(v, 0.32) * (v < 0.4 ? 2.1 : 1))
    attr.setXYZ(i, target.r * coeff, target.g * coeff, target.b * coeff)
  }
  function replace(src) {
    const dest = new T.BufferGeometry()
    dest.index = src.index
    dest.attributes = { ...src.attributes, color: attr }
    return dest
  }
  o.geometry = replace(geom)
  if (geom.userData.low) o.geometry.userData.low = replace(geom.userData.low)
}
export function luggage(g, color) {
  const b = group(g)
  const rails = group(b, 0, 0.54, 0)
  // The local Z axle points across the passenger's path when the case is in hand.
  const radius = 0.038
  const spokes = new T.InstancedMesh(
    new T.BoxGeometry(0.036, 0.007, 0.003),
    new T.MeshLambertMaterial({ color: 0x8c9dac }),
    4,
  )
  const hubs = []
  for (const x of [-0.11, 0.11]) {
    for (const d of [-1, 1]) {
      const z = d * 0.075
      box(b, 0x27313c, x, 0.065, z, 0.047, 0.028, 0.048)
      rod(b, 0x182631, x, radius, z, radius, 0.036).rotation.x = Math.PI / 2
      rod(b, 0x455c6a, x, radius, z + 0.018 * d, 0.023, 0.005).rotation.x = Math.PI / 2
      hubs.push([x, radius, z + 0.021 * d])
    }
    rod(rails, 0x8697a1, x * 0.6, 0.5, 0, 0.009, 1)
    rod(b, 0x283239, x * 0.6, 0.565, 0, 0.014, 0.028)
  }
  // Batch within the moving group first. Otherwise batch(b) bakes both rails
  // into the shell at their original length, leaving the grip unsupported.
  batch(rails)
  const grip = soft(b, 0x242431, 0, 0.943, 0, 0.185, 0.042, 0.036, 0.015)
  grip.name = 'Case grip'
  rails.scale.y = 0.403
  b.userData.handle = (h) => {
    grip.position.y = h
    rails.scale.y = h - 0.54
  }
  soft(b, color, 0, 0.315, 0, 0.32, 0.5, 0.226, 0.042)
  for (let x = -0.09; x <= 0.1; x += 0.06)
    soft(b, color, x, 0.308, 0.113, 0.022, 0.385, 0.018, 0.009)
  box(b, 0x4c4642, 0, 0.315, 0.015, 0.323, 0.497, 0.013)
  box(b, 0xffedc2, 0.09, 0.43, 0.128, 0.069, 0.1, 0.008).rotation.z = -0.24
  // The shadow stays flat on the floor even when the case tilts back.
  b.userData.shadow = shade(g, 0, 0, 0.342, 0.491, 0.5)
  batch(b)
  b.add(spokes)
  const m = new T.Matrix4()
  let spin = 0
  b.userData.roll = (distance) => {
    spin = (spin + distance / radius) % (2 * Math.PI)
    m.makeRotationZ(spin)
    for (let i = 0; i < hubs.length; i++) spokes.setMatrixAt(i, m.setPosition(...hubs[i]))
    spokes.instanceMatrix.needsUpdate = true
  }
  b.userData.roll(0)
  return b
}
// Nia travels with her chair. The frame follows her, each axle spins locally.
function wheelchair(model) {
  const frame = group(model),
    wheels = [],
    steel = 0x718596,
    fabric = 0x243956,
    grip = 0x192430
  soft(frame, fabric, 0, 0.393, 0.024, 0.412, 0.088, 0.399, 0.03)
  soft(frame, fabric, 0, 0.614, -0.166, 0.418, 0.473, 0.07, 0.035)
  // A shallow rack and retention strap secure the case behind the backrest.
  soft(frame, steel, 0, 0.174, -0.344, 0.353, 0.042, 0.284, 0.012)
  box(frame, fabric, 0, 0.473, -0.473, 0.29, 0.046, 0.015)
  box(frame, 0xc69d63, 0, 0.473, -0.483, 0.052, 0.05, 0.013)
  for (const d of [-1, 1]) {
    const x = 0.223 * d
    between(frame, steel, [x, 0.32, -0.159], [0.146 * d, 0.172, -0.409], 0.016)
    box(frame, fabric, 0.139 * d, 0.473, -0.331, 0.014, 0.046, 0.293)
    rod(frame, steel, x, 0.632, -0.156, 0.018, 0.545)
    between(frame, grip, [x, 0.905, -0.154], [x, 0.905, -0.27], 0.021)
    rod(frame, steel, x, 0.467, 0.16, 0.012, 0.332)
    soft(frame, grip, x, 0.634, 0.017, 0.055, 0.048, 0.337, 0.019)
    between(frame, steel, [x, 0.32, -0.159], [x, 0.32, 0.19], 0.018)
    between(frame, steel, [x, 0.32, 0.19], [x, 0.107, 0.344], 0.018)
    soft(frame, grip, 0.108 * d, 0.105, 0.357, 0.196, 0.035, 0.169, 0.014)
    rod(frame, grip, x, 0.091, 0.2, 0.087, 0.039).rotation.z = Math.PI / 2
    rod(frame, steel, x, 0.19, 0.177, 0.014, 0.219)
    const wheel = group(model, 0.287 * d, 0.298, -0.074)
    wheels.push(wheel)
    for (let i = 0; i < 2; i++) {
      const tire = new T.Mesh(
        new T.TorusGeometry(i ? 0.237 : 0.274, i ? 0.009 : 0.024, 8, 42),
        new T.MeshLambertMaterial({ color: i ? steel : grip }),
      )
      tire.rotation.y = Math.PI / 2
      tire.position.x = i ? 0.034 * d : 0
      wheel.add(tire)
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      between(wheel, steel, [0, 0, 0], [0, Math.sin(a) * 0.273, Math.cos(a) * 0.273], 0.004)
    }
    rod(wheel, 0xd29949, 0, 0, 0, 0.046, 0.128).rotation.z = Math.PI / 2
    batch(wheel)
  }
  batch(frame)
  const hips = model.getObjectByName('Hips')
  const joints = ['R', 'L'].map((side) =>
    ['Thigh', 'Knee', 'Ankle', 'UpperArm', 'Elbow'].map((name) =>
      model.getObjectByName(name + side),
    ),
  )
  return (dt, moving) => {
    hips.position.y = 0.484
    for (const [thigh, knee, ankle, arm, elbow] of joints) {
      thigh.rotation.x = -1.51
      knee.rotation.x = 1.33
      ankle.rotation.x = 0.18
      arm.rotation.x = -0.03
      elbow.rotation.x = -1.43
    }
    if (moving) for (const w of wheels) w.rotation.x += dt * 3.37
  }
}
export function actor(parent, id, job = null, profile = people[id]) {
  const staff = id === -1,
    female = staff || !!profile[2]
  const template = templates[female ? 'Mina' : 'Theo'],
    root = group(parent),
    model = clone(template.scene)
  root.add(model)
  const scale = staff ? 1.055 : [1.07, 1.03, 0.97, 1.02, 1.125, 1.06, 1.055, 1.04, 0.92, 1.01][id]
  model.scale.set(scale * (id === 4 ? 1.11 : 1), scale, scale)
  const mixer = new T.AnimationMixer(model),
    clips = Object.fromEntries(template.animations.map((a) => [a.name, mixer.clipAction(a)]))
  let motion = 'Idle'
  clips.Idle.play()
  mixer.update(Math.abs(id) * 0.32)
  const parts = []
  model.traverse((o) => {
    if (!o.isMesh) return
    if (staff && profile) {
      if (/Pillbox|Fold.|Spine_silk|Head_silk/.test(o.name)) paint(o, profile[3])
      if (/Spine_cloth|UpperArm[LR]_cloth|Wrist[LR]_cloth/.test(o.name)) paint(o, profile[4])
    }
    if (!staff) {
      if (female && /Pillbox|FlightPin/.test(o.name)) o.visible = false
      if (female && /Fold.|Spine_silk|Head_silk/.test(o.name)) paint(o, profile[3])
      if (!female && id > 0 && /TravelPatch/.test(o.name)) paint(o, profile[3])
      if (id !== 0 && /Thigh[RL]_cloth|Hips_cloth/.test(o.name))
        paint(o, [0x22324b, 0x322336, 0x1d393a, 0x644433, 0x181e2b][id % 5])
      if (/Spine_cloth|UpperArm[LR]_cloth|Wrist[LR]_cloth/.test(o.name)) paint(o, profile[4])
      if (/Beanie_cloth/.test(o.name)) paint(o, profile[3])
      if (/Scarf_cloth/.test(o.name) && id > 0)
        paint(o, ['#224e68', '#dd5c47', '#f3b33f', '#744b34'][id % 4])
      if (/Head_hair/.test(o.name) && [2, 3, 6, 7, 9].includes(id)) {
        o.material = o.material.clone()
        o.material.color.setRGB(id === 9 ? 5 : 2.2, id === 9 ? 6 : 1.5, 1.05)
      }
      if (/skin/.test(o.name) && id > 0) {
        o.material = o.material.clone()
        const tint = [1, 0.93, 0.63, 1.48, 0.68, 0.96, 1.24, 0.38, 1.46, 0.87][id]
        o.material.color.setRGB(tint, tint * (id === 7 ? 0.77 : 1), tint * 0.95)
      }
    }
  })
  const head = model.getObjectByName('Head')
  if (female && !staff) {
    model.getObjectByName('Pillbox').visible = false
    model.getObjectByName('Nameplate').visible = false
    if ([2, 7, 9].includes(id)) {
      const col = id === 9 ? 0x716058 : 0x452929
      ball(head, col, 0, 0.174, -0.12, 0.235, 0.117, 0.13)
    }
  }
  if ([1, 4, 9].includes(id)) {
    for (const d of [-1, 1]) {
      const rim = new T.Mesh(
        new T.TorusGeometry(0.059, 0.006, 6, 24),
        new T.MeshLambertMaterial({ color: 0x502623 }),
      )
      rim.position.set(d * 0.086, 0, 0.204)
      head.add(rim)
    }
    between(head, 0x502623, [-0.033, 0.008, 0.21], [0.033, 0.008, 0.21], 0.005)
  }
  if (!job && (id === 5 || id === 6)) {
    // Over-ear headphones, readable even at the far side of the lounge.
    for (const d of [-1, 1]) {
      ball(head, 0x283346, 0.273 * d, -0.022, 0, 0.071, 0.113, 0.093)
      ball(head, id === 5 ? 0xe0b77b : 0x8ac9c3, 0.305 * d, -0.021, 0, 0.052, 0.079, 0.071)
    }
    const hoop = new T.Mesh(
      new T.TorusGeometry(0.281, 0.022, 8, 30, Math.PI),
      new T.MeshLambertMaterial({ color: 0x253146 }),
    )
    hoop.position.set(0, -0.007, 0)
    head.add(hoop)
  }
  if (id === 2) {
    for (const d of [-1, 1])
      ball(head, 0xf4c648, -0.186 + 0.043 * d, 0.17, 0.166, 0.057, 0.038, 0.029)
    ball(head, 0x995a28, -0.186, 0.17, 0.18, 0.022)
  }
  let arm = null,
    forearm = null,
    tool = null
  const ground = job === 'loader' || job === 'guide'
  if (job) {
    const crew = job === 'crew',
      coat = ground ? (job === 'guide' ? 0xff7014 : 0xd6eb32) : crew ? 0xf08e22 : 0x176251
    model.traverse((o) => {
      if (!o.isMesh) return
      if (/Beanie|FlightPin|Patch|Nameplate|Pillbox/.test(o.name)) o.visible = false
      if (/Spine_cloth|UpperArm[LR]_cloth|Wrist[LR]_cloth/.test(o.name))
        paint(o, ground ? (/Spine/.test(o.name) ? coat : 0x154260) : crew ? 0xee8d25 : 0xf8dfad)
    })
    const trunk = model.getObjectByName('Spine')
    if (!ground) {
      soft(trunk, coat, 0, 0.19, 0.142, 0.334, 0.382, 0.073, 0.04)
      for (const d of [-1, 1])
        box(trunk, crew ? 0xffefae : 0x146d61, d * 0.098, 0.401, 0.111, 0.036, 0.19, 0.044)
      soft(trunk, 0xfbecce, 0.055, 0.282, 0.187, 0.126, 0.057, 0.014, 0.004)
    }
    if (ground) {
      for (const d of [-1, 1]) {
        ball(head, 0x142f48, 0.278 * d, -0.012, 0, 0.064, 0.108, 0.1)
        ball(head, coat, 0.31 * d, -0.012, 0, 0.047, 0.076, 0.073)
        for (const sign of [-1, 1]) {
          if (d === 1) soft(trunk, coat, 0, 0.205, sign * 0.143, 0.374, 0.34, 0.073, 0.031)
          box(trunk, 0xf6fff3, d * 0.103, 0.251, sign * 0.181, 0.032, 0.22, 0.012)
        }
      }
      for (const sign of [-1, 1]) box(trunk, 0xfcfff1, 0, 0.145, sign * 0.177, 0.37, 0.041, 0.026)
      ball(head, 0x133854, 0, 0.19, 0, 0.309, 0.137, 0.293)
      ball(head, 0x173951, 0, 0.159, 0.2, 0.235, 0.028, 0.2)
      box(head, coat, 0, 0.222, 0.28, 0.132, 0.039, 0.016)
    } else if (crew) {
      ball(head, 0xffb627, 0, 0.189, 0, 0.328, 0.165, 0.32)
      rod(head, 0xffc136, 0, 0.145, 0.036, 0.35, 0.036)
      box(trunk, 0xfaf5c9, 0, 0.139, 0.193, 0.353, 0.068, 0.016)
      box(trunk, 0xfaf5c9, 0, 0.136, -0.154, 0.346, 0.071, 0.034)
    } else {
      ball(head, coat, 0, 0.205, -0.012, 0.295, 0.117, 0.26)
      ball(head, coat, 0, 0.17, 0.202, 0.24, 0.023, 0.18)
      ball(head, 0xffcd78, 0, 0.227, 0.247, 0.058, 0.051, 0.014)
    }
    arm = model.getObjectByName('UpperArmR')
    forearm = model.getObjectByName('ElbowR')
    tool = group(model.getObjectByName('WristR'), 0, -0.099, 0.026)
    if (ground) tool.visible = false
    else if (crew) {
      rod(tool, 0xc68147, 0, 0, -0.012, 0.026, 0.459).rotation.x = Math.PI / 2
      rod(tool, 0x203140, 0, 0, -0.115, 0.031, 0.24).rotation.x = Math.PI / 2
      soft(tool, 0x344761, 0, 0, 0.196, 0.095, 0.204, 0.111, 0.014)
      for (const d of [-1, 1]) rod(tool, 0xadbfc7, 0, 0.107 * d, 0.196, 0.056, 0.043)
    } else {
      rod(tool, 0xffefc7, 0, 0, 0.06, 0.04, 0.146, 0.058).rotation.x = 1.32
      rod(tool, 0x216755, 0, 0, 0.142, 0.06, 0.023).rotation.x = 1.32
    }
  }
  const face = !staff && !job ? prepareFace(model) : null
  // Freeze the LOD pairs after each role has its own fabric colors.
  model.traverse((o) => {
    if (o.isMesh && o.geometry.userData.low) parts.push([o, o.geometry, o.geometry.userData.low])
  })
  const seated = id === 7 ? wheelchair(model) : null
  const bag = staff || job ? null : luggage(root, profile[5])
  const scanning = bag ? handScanner(root, model, face, seated) : null
  shade(root, 0, 0.015, 1.04, 0.58, 0.6)
  shade(root, -0.22, 0.05, 1.43, 0.85, 0.18)
  const carry = group(root)
  box(carry, 0xfff3d8, 0, 0, 0, 0.197, 0.135, 0.012)
  box(carry, 0x18536f, 0, 0.044, 0.008, 0.197, 0.043, 0.006)
  box(carry, 0x18536f, 0, 0.044, -0.008, 0.197, 0.043, 0.006)
  const legs = ['L', 'R'].map((side) => [
    model.getObjectByName('Thigh' + side),
    model.getObjectByName('Knee' + side),
  ])
  carry.visible = false
  const joint = (id) => model.getObjectByName(id)
  const palm = joint('PalmR'),
    upper = joint('UpperArmR'),
    lower = joint('ElbowR'),
    wrist = joint('WristR')
  const fingers = ['Index', 'Middle', 'Ring', 'Little'].map((k) => [
    joint(k + 'R'),
    joint(k + 'BendR'),
  ])
  const contact = new T.Vector3()
  const thumb = joint('ThumbR')
  let stride = 0
  let lastX, lastZ
  function holdCase(p) {
    // The same palm contact drives both the extended rolling handle and the
    // short carry grip, even when the character turns or changes step height.
    const target = p?.apron?.[0]
    // The path may advance one point before the next update to p.phase.
    // Start lifting before the first riser, then keep the case tucked in.
    const up =
      ['stairs', 'platform', 'cabin'].includes(p?.phase) || target?.[3] === 'stairs'
        ? 1
        : p?.phase === 'apron' && p.apron?.[1]?.[3] === 'stairs'
          ? 1 - T.MathUtils.smoothstep(Math.hypot(target[0] - p.x, target[1] - p.z), 0.06, 0.45)
          : 0
    const pulling = stride * (1 - up)
    upper.rotation.set(0.12 + 0.46 * pulling + 0.32 * up, 0, -0.41 + 0.16 * up)
    lower.rotation.set(-0.25 - 1.69 * up, 0, 0)
    wrist.rotation.set(0.1 - 0.4 * pulling + 1.21 * up, 0, 0.23)
    for (const [finger, tip] of fingers) {
      finger.rotation.z = 0.77
      tip.rotation.z = 1.29
    }
    thumb.rotation.y = 0.91
    contact.set(0.021, -0.069, 0)
    palm.localToWorld(contact)
    root.worldToLocal(contact)
    const size = 0.73 * scale
    const angle = 0.19 * pulling,
      ground = (0.11 * Math.sin(angle) + 0.038 * (1 - Math.cos(angle))) * size
    const height = Math.max(0.635, (contact.y - ground) / (size * Math.cos(angle)))
    const handle = height + (0.665 - height) * up
    bag.scale.setScalar(size)
    bag.userData.handle(handle)
    bag.rotation.set(angle, Math.PI / 2, 0, 'XYZ')
    bag.position.set(
      contact.x,
      contact.y - handle * size * Math.cos(angle),
      contact.z - handle * size * Math.sin(angle),
    )
    const shadow = bag.userData.shadow
    shadow.visible = up < 0.15
    shadow.position.set(bag.position.x, 0.012, bag.position.z)
    if (p) {
      if (lastX != null && up < 0.15 && stride > 0.01) {
        // Actual displacement keeps the wheels still when waiting or on the stairs.
        const distance = Math.hypot(p.x - lastX, p.z - lastZ)
        if (distance > 0 && distance < 0.6) bag.userData.roll(distance / size)
      }
      lastX = p.x
      lastZ = p.z
    }
  }
  if (bag && !seated) holdCase()
  const waveArm = joint('UpperArmL'),
    waveElbow = joint('ElbowL'),
    waveWrist = joint('WristL')
  function farewell(elapsed) {
    if (elapsed <= 0 || elapsed >= 2.3 || seated || !waveWrist) return
    // The right hand keeps pulling the case. Blend only the free arm and head.
    const weight =
      T.MathUtils.smoothstep(elapsed, 0, 0.44) * (1 - T.MathUtils.smoothstep(elapsed, 1.76, 2.3))
    const arc = Math.sin(elapsed * 9.3)
    waveArm.rotation.x = T.MathUtils.lerp(waveArm.rotation.x, -0.68, weight)
    waveArm.rotation.z = T.MathUtils.lerp(waveArm.rotation.z, 1.46 + arc * 0.115, weight)
    waveElbow.rotation.x = T.MathUtils.lerp(waveElbow.rotation.x, -0.44, weight)
    waveElbow.rotation.z = T.MathUtils.lerp(waveElbow.rotation.z, 1.13 + arc * 0.21, weight)
    waveWrist.rotation.z = weight * arc * 0.26
    head.rotation.y = -0.56 * weight
  }
  function stepPose(phase, p, s) {
    scanning?.pose(p, s)
    if (bag) {
      bag.visible = !checkedInBag(p)
      if (!bag.visible) bag.userData.shadow.visible = false
      else if (!seated) holdCase(p)
    }
    carry.visible = !!p.handoff && !['passing', 'scan', 'approach'].includes(p.state)
    if (carry.visible) carry.position.set(0.25, 0.787, 0.171)
    if (phase !== null && !seated) {
      for (const [i, [thigh, knee]] of legs.entries()) {
        const lift = Math.max(0, Math.sin(Math.PI * phase + i * Math.PI))
        thigh.rotation.x -= lift * 0.48
        knee.rotation.x += lift * 0.55
      }
    }
  }
  let low = false
  function update(dt, type, distance, time) {
    scanning?.restore()
    const moving = type === 'Walk'
    if (bag && !seated) stride = T.MathUtils.damp(stride, moving ? 1 : 0, 11, dt)
    if (seated) type = 'Idle'
    const far = distance > 4.8
    if (far !== low) {
      low = far
      for (const [o, a, b] of parts) o.geometry = low ? b : a
    }
    if (motion !== type) {
      const old = clips[motion]
      old.fadeOut(0.2)
      motion = type
      clips[type].reset().fadeIn(0.19).play()
    }
    if (type === 'Walk')
      clips.Walk.timeScale = (clips.Walk.getClip().duration * 1.02) / (0.612 * scale)
    mixer.update(dt)
    if (job && !ground) {
      const work = type === 'Idle',
        strike = 0.5 + 0.5 * Math.sin(time * 10 + id)
      tool.visible = work
      if (work) {
        arm.rotation.x =
          job === 'crew' ? -0.62 - strike * 0.9 : -0.28 - 0.12 * Math.sin(time * 1.88)
        forearm.rotation.x = job === 'crew' ? -1.12 + strike * 0.71 : -1.12
      }
    }
    if (seated) {
      seated(dt, moving)
      bag.position.set(0, 0.195 * scale, -0.369 * scale)
      bag.scale.setScalar(0.82 * scale)
      bag.userData.handle(0.63)
      bag.userData.shadow.visible = false
    }
  }
  function buildPose(time, i) {
    if (!tool || job !== 'crew') return
    tool.visible = time > 1.35 && time < 5.86
    if (tool.visible) {
      const lift = swing(time, i)
      head.rotation.x = 0.276 - 0.146 * lift
      arm.rotation.set(-0.74 - 0.393 * lift, 0, -0.052)
      forearm.rotation.set(-0.775 - 0.324 * lift, 0, 0)
      model.getObjectByName('WristR').rotation.x = 0
      tool.rotation.x = -arm.rotation.x - forearm.rotation.x - 1.22 * lift
      model.getObjectByName('UpperArmL').rotation.x = -0.99
      model.getObjectByName('ElbowL').rotation.x = -0.45
    } else if (time > 7.38 && time < 9.84) head.rotation.x = -0.44
  }
  function liftBag(weight, bend, low) {
    for (const [i, d] of ['R', 'L'].entries()) {
      model
        .getObjectByName('UpperArm' + d)
        .rotation.set(-0.21 - 0.79 * weight + bend * (low ? 0.53 : 0.16), 0, (i ? 1 : -1) * 0.036)
      model.getObjectByName('Elbow' + d).rotation.x = -0.24 - 0.83 * weight
    }
    head.rotation.x = 0.19 * weight + 0.17 * bend
    model.getObjectByName('Spine').rotation.x = 0.26 * bend
  }
  return { root, model, head, bag, update, stepPose, buildPose, liftBag, farewell }
}
// A tag request can be pending while the passenger is still at the reader.
// Transfer the case to staff only once the scan is accepted.
export const checkedInBag = (p) =>
  !!p.checkedAtGate && (p.state === 'passing' || p.state === 'aboard')
