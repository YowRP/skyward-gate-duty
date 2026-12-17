import { swipeCard } from './swipe.js'
import { crowdCarry, roller } from './crowdCarry.js'
import { loungeProps } from './loungeProps.js'
import * as T from 'three'
import { actor } from './actors.js'
import { shade } from './shapes.js'
import { routeColors } from './internationalMotion.js'

// Project the approved character meshes into a light, articulated crowd rig
// once. 110 individual SkeletonUtils clones would run 110 animation mixers,
// render thousands of meshes and duplicate all the painted vertex buffers.
// Use the actual neutral hand/arm geometry from the animated poses.
function rig(parent, female, far = false) {
  const dummy = new T.Group()
  const a = actor(dummy, female ? 2 : 3, null, ['', '', female, '#ffffff', '#ffffff', '#fff'])
  const model = a.model
  model.scale.setScalar(1)
  for (const [side, sign] of [
    ['L', 1],
    ['R', -1],
  ]) {
    model.getObjectByName('UpperArm' + side).rotation.set(0.05, 0, sign * 0.159)
    model.getObjectByName('Elbow' + side).rotation.set(-0.238, 0, 0)
    model.getObjectByName('Wrist' + side).rotation.set(0, 0, 0)
    for (const finger of ['Index', 'Middle', 'Ring', 'Little']) {
      model.getObjectByName(finger + side).rotation.z = sign * -0.19
      model.getObjectByName(finger + 'Bend' + side).rotation.z = sign * -0.28
    }
    for (const bone of ['Thigh', 'Knee', 'Ankle'])
      model.getObjectByName(bone + side).rotation.set(0, 0, 0)
  }
  model.getObjectByName('Head').rotation.set(0, 0, 0)
  model.getObjectByName('Spine').rotation.set(0, 0, 0)
  model.getObjectByName('Hips').rotation.set(0, 0, 0)
  model.updateWorldMatrix(true, true)
  const parts = new Map()
  function part(joint, tint) {
    const key = joint + tint
    if (!parts.has(key))
      parts.set(key, { joint, tint, position: [], normal: [], color: [], index: [], lips: [] })
    return parts.get(key)
  }
  const v = new T.Vector3(),
    n = new T.Vector3(),
    c = new T.Color()
  model.traverseVisible((mesh) => {
    if (!mesh.isMesh || !mesh.name) return
    const name = mesh.name
    const side = name.match(/(?:Thigh|Ankle|Arm|Hand|Wrist)([LR])/)?.[1]
    const joint = /Thigh|Ankle/.test(name)
      ? 'leg' + side
      : /Arm|Wrist|Hand/.test(name)
        ? 'arm' + side
        : /Head|Ear|Eye|Beanie|^Patch/.test(name)
          ? 'head'
          : 'chest'
    // Tiny pins are baked into the original character's coat. Skip the
    // loose pins and jewelry when their parent hat is absent.
    if (/FlightPin|Nameplate|^Patch|_gold/.test(name)) return
    const tint = /skin|Hand/.test(name)
      ? 'skin'
      : /Head_hair/.test(name)
        ? 'hair'
        : /Beanie|Scarf|_silk|TravelPatch/.test(name)
          ? 'trim'
          : /Thigh|Hips/.test(name)
            ? 'trousers'
            : /Spine_cloth|UpperArm|Wrist/.test(name)
              ? 'coat'
              : 'fixed'
    const set = part(joint, tint)
    const { position, color, normal } = mesh.geometry.attributes
    const map = new Map(),
      indices = [],
      counts = []
    const nm = new T.Matrix3().getNormalMatrix(mesh.matrixWorld)
    const scale = far
      ? /Eye/.test(name)
        ? 51
        : /Head_skin|Ear/.test(name)
          ? 22
          : /Hand/.test(name)
            ? 14
            : /Beanie|silk|Scarf/.test(name)
              ? 19
              : 12
      : /Eye|Ear|Head_skin/.test(name)
        ? 106
        : /Hand/.test(name)
          ? 62
          : /Beanie|silk|Scarf|Spine/.test(name)
            ? 83
            : 37
    if (mesh.isSkinnedMesh) mesh.skeleton.update()
    const first = set.position.length / 3
    for (let j = 0; j < position.count; j++) {
      mesh.getVertexPosition(j, v)
      v.applyMatrix4(mesh.matrixWorld)
      // Keep the outer hair and wool shell just above the skin, including
      // on the distant rig where neighboring vertices share a cluster.
      if (/Head_hair|Beanie/.test(name)) {
        const shell = far ? 1.067 : 1.021
        v.x *= shell
        v.y = 1.27 + (v.y - 1.27) * shell
        v.z = 0.02 + (v.z - 0.02) * shell
        if (far) v.y += 0.013 * T.MathUtils.smoothstep(v.y, 1.35, 1.46)
      }
      n.fromBufferAttribute(normal, j).applyNormalMatrix(nm)
      // Cluster in world units. Colors and normals are averaged separately
      // within each piece to retain the warm shading in the original mesh.
      // Preserve the expression and separate layers at the collar/hat.
      // Cluster away from the smile, not across it.
      const smile =
        name === 'Head_skin' && v.z > 0.185 && Math.abs(v.x) < 0.061 && v.y < 1.217 && v.y > 1.156
      const k = smile
        ? j + 1099511627776
        : Math.round(v.x * scale) * 1048576 +
          Math.round(v.y * scale) * 1024 +
          Math.round(v.z * scale)
      const ix = map.get(k) ?? map.size
      const offset = (ix + first) * 3
      if (!counts[ix]) {
        map.set(k, ix)
        counts[ix] = 0
        set.position.push(0, 0, 0)
        set.normal.push(0, 0, 0)
        set.color.push(0, 0, 0)
      }
      if (color) c.fromBufferAttribute(color, j)
      else c.copy(mesh.material.color)
      if (tint === 'skin') {
        const lipstick = smile && c.r < 0.21
        if (lipstick) set.lips.push(first + ix)
        else
          c.setRGB(
            c.r * (female ? 1.07 : 2.07),
            c.g * (female ? 2.36 : 6.76),
            c.b * (female ? 4.1 : 13.9),
          )
      } else if (tint !== 'fixed') {
        const brightness = Math.max(c.r, c.g, c.b)
        const base =
          tint === 'hair' || tint === 'trousers'
            ? 0.79 + 0.21 * brightness
            : 0.24 + 0.76 * Math.sqrt(brightness)
        c.setRGB(base, base, base)
      } else if (color) c.multiply(mesh.material.color)
      const f = 1 / ++counts[ix]
      for (const [idx, x, y, z] of [
        [offset, v.x, n.x, c.r],
        [offset + 1, v.y, n.y, c.g],
        [offset + 2, v.z, n.z, c.b],
      ]) {
        set.position[idx] += (x - set.position[idx]) * f
        set.normal[idx] += (y - set.normal[idx]) * f
        set.color[idx] += (z - set.color[idx]) * f
      }
      indices.push(first + ix)
    }
    const idx = mesh.geometry.index?.array
    for (let i = 0, len = idx?.length ?? position.count; i < len; i += 3) {
      const a = indices[idx ? idx[i] : i],
        b = indices[idx ? idx[i + 1] : i + 1],
        c = indices[idx ? idx[i + 2] : i + 2]
      if (a !== b && a !== c && b !== c) set.index.push(a, b, c)
    }
  })
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  const expression = { morphTargetInfluences: [0] }
  const pieces = []
  function piece(geo, paint, joint, tint) {
    const obj = new T.InstancedMesh(geo, paint, 110)
    // Allocate one shared blend weight per booking. No extra face meshes,
    // draw calls or skeleton mixers when a line becomes frustrated.
    if (geo.morphAttributes.position) obj.setMorphAt(0, expression)
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.frustumCulled = false
    parent.add(obj)
    pieces.push({ obj, joint, tint })
  }
  for (const data of parts.values()) {
    const geo = new T.BufferGeometry()
    for (const name of ['position', 'normal', 'color'])
      geo.setAttribute(name, new T.Float32BufferAttribute(data[name], 3))
    if (data.lips.length) {
      const delta = new Float32Array(data.position.length)
      for (const i of data.lips) {
        const w = data.position[i * 3] / (female ? 0.042 : 0.048)
        delta[i * 3 + 1] = 0.006 - 0.03 * w * w
        delta[i * 3 + 2] = 0.0015
      }
      geo.morphTargetsRelative = true
      geo.morphAttributes.position = [new T.BufferAttribute(delta, 3)]
    }
    // Bake a knee bend into the same instanced mesh. The shoe and cuff
    // follow the shin and the cloth blends through the knee. This lets
    // each guest stand independently without another set of draw calls.
    if (data.joint.startsWith('leg')) {
      const bend = new Float32Array(data.position.length)
      const knee = 0.321,
        hip = 0.573,
        angle = -1.32
      const sin = Math.sin(angle),
        cos = Math.cos(angle)
      for (let i = 0; i < bend.length; i += 3) {
        const y = data.position[i + 1],
          z = data.position[i + 2]
        const thigh = T.MathUtils.smoothstep(y, knee - 0.06, knee + 0.06)
        const a = (knee - hip) * (1 - cos)
        const b = (knee - hip) * sin
        bend[i + 1] = (1 - thigh) * -a + thigh * ((y - hip) * (cos - 1) - z * sin)
        bend[i + 2] = (1 - thigh) * b + thigh * ((y - hip) * sin + z * (cos - 1))
      }
      geo.morphTargetsRelative = true
      geo.morphAttributes.position = [new T.BufferAttribute(bend, 3)]
    }
    geo.setIndex(data.index)
    geo.normalizeNormals()
    piece(geo, material, data.joint, data.tint)
  }
  const shadow = shade(dummy, 0, 0, 1, 1, 0.51)
  piece(shadow.geometry, shadow.material, 'shadow', 'fixed')
  const palm = model.getObjectByName('PalmL').getWorldPosition(v)
  const card = new T.BoxGeometry(0.129, 0.151, 0.013).translate(
    palm.x,
    palm.y - 0.127,
    palm.z + 0.034,
  )
  piece(card, new T.MeshLambertMaterial({ color: 0xffffff }), 'pass', 'device')
  const code = new T.BoxGeometry(0.048, 0.053, 0.016).translate(
    palm.x,
    palm.y - 0.118,
    palm.z + 0.034,
  )
  piece(code, new T.MeshLambertMaterial({ color: 0xffffff }), 'pass', 'code')
  pieces.tip = palm.clone().add(new T.Vector3(0, -0.069, 0.013))
  const stripe = new T.BoxGeometry(0.129, 0.042, 0.014).translate(
    palm.x,
    palm.y - 0.174,
    palm.z + 0.034,
  )
  piece(stripe, new T.MeshLambertMaterial({ color: 0xffffff }), 'pass', 'party')
  pieces.wrist = model.getObjectByName('PalmL').getWorldPosition(new T.Vector3())
  pieces.grip = model.getObjectByName('PalmR').localToWorld(new T.Vector3(0.021, -0.069, 0))
  return pieces
}
const palette = {
  skin: [0xf1b586, 0xd58760, 0xf2b788, 0x955b46, 0xf5bf96, 0xdf8d66, 0xffcd9d],
  hair: [0x512a24, 0x301a1a, 0x683629, 0xae6735, 0x351e27],
  coat: [
    0xefa131, 0x115375, 0x167975, 0x954c7c, 0xc54e31, 0x444f7b, 0xf1ddc6, 0x4783a6, 0x812e46,
    0x489878, 0xd97b70, 0x283856, 0xbe7a40, 0x8ca3c9, 0xd24a51, 0x486052, 0x8d659a,
  ],
  trim: [
    0xffdd74, 0xfd6449, 0x33aca3, 0xd54049, 0x693761, 0x35629c, 0xe3e6db, 0x104453, 0x23385a,
    0x962d4b, 0xcb8e51,
  ],
  trousers: [0x1d3047, 0x2c344a, 0x49333a, 0x3c4a59, 0x815e41],
}
// The pass stripe identifies the party. Personal clothes stay attached to
// each booking independently of which cluster or manager they walk to.
function outfit(i) {
  const team = Math.floor(i / 22)
  const child = team === 1 && [2, 3, 6, 9, 10, 13, 15, 18, 21].includes(i % 22)
  const tint = { party: new T.Color(routeColors[team]) }
  let seed = i + 17
  for (const [name, colors] of Object.entries(palette)) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    tint[name] = new T.Color(colors[(seed >>> 11) % colors.length])
  }
  if (team === 0 && i % 4 !== 0) tint.hair.set([0x7b675a, 0xaf9f91, 0x594d4c][i % 3])
  if (i % 9 === 1) tint.coat.set(routeColors[team])
  if (i % 22 === 0 && (team === 0 || team === 3)) tint.trim.set(0xcb4538)
  if (team === 3 && i % 5 === 0) tint.trim.set(0x19c4d4)
  const size = child ? 0.76 : team === 4 && i % 22 > 0 ? 0.91 : 1.005
  return {
    tint,
    size: size + Math.sin(i * 1.818) * 0.066,
    female:
      i % 22 === 0 ? team % 2 === 0 : i % 7 === 0 || i % 7 === 3 || i % 7 === 5 || i % 11 === 9,
  }
}

const coverPaper = new T.Color(0xfff8e7),
  coverPhone = new T.Color(0x1b3141)
const film = new T.Color(0x263d51),
  display = new T.Color(0x8af9ff)

export function crowdRig(root) {
  const sets = [rig(root, false), rig(root, true), rig(root, false, true), rig(root, true, true)]
  const bags = crowdCarry(root)
  const props = loungeProps(root)
  const tucked = new T.Matrix4().makeScale(0, 0, 0)
  const wardrobe = Array.from({ length: 110 }, (_, i) => outfit(i))
  const rot = new T.Matrix4(),
    delta = new T.Matrix4(),
    origin = new T.Matrix4()
  const joints = Object.fromEntries(
    ['head', 'chest', 'legL', 'legR', 'armL', 'armR', 'shadow'].map((name) => [
      name,
      new T.Matrix4(),
    ]),
  )
  const counts = [0, 0, 0, 0]
  const expression = { morphTargetInfluences: [0] }
  function pivot(name, x, y, z, pitch, yaw = 0) {
    const m = joints[name].copy(joints.chest)
    m.multiply(delta.makeTranslation(x, y, z)).multiply(rot.makeRotationX(pitch))
    if (yaw) m.multiply(rot.makeRotationY(yaw))
    m.multiply(delta.makeTranslation(-x, -y, -z))
  }
  return {
    reset() {
      bags.reset()
      props.reset()
      counts.fill(0)
    },
    add(p, pose, t, distance2) {
      const { tint, size, female } = wardrobe[p.look ?? p.id - 10]
      // Individual cadence follows distance traveled, even in a catch-up
      // frame. Keep hurried walkers leaning into their stride, then settle
      // back into place as the physical gap closes in front of them.
      const hurry = pose.hurry * pose.pace
      const worry = pose.concern * (1 - pose.pace)
      const cadence = p.team === 0 ? 0.86 : p.team === 3 ? 0.975 : 0.92
      const phase = (pose.stride * 2 * Math.PI) / (cadence * size) + p.id * 1.766
      const beat = t * (1.63 + 0.039 * (p.id % 11)) + p.id * 4.7
      const r = Math.sin(phase) * pose.pace
      const idle = p.state === 'waiting' && pose.pace < 0.01 && !pose.concern
      const weight = Math.sin(beat) * worry + (idle ? 0.46 * Math.sin(beat * 0.55) : 0)
      const tap = worry * (p.id % 3 === 0 ? Math.max(0, Math.sin(beat * 4.56)) : 0)
      const bob = (0.017 + hurry * 0.027) * Math.abs(r) + 0.004 * Math.sin(2 * t + p.id)
      const y = pose.y
      const sit = pose.sit ?? 0
      origin
        .makeRotationY(pose.angle)
        .multiply(rot.makeScale(size, size, size))
        .setPosition(pose.x, y, pose.z)
      joints.chest
        .copy(origin)
        .multiply(delta.makeTranslation(0.033 * weight, bob + sit * (0.615 / size - 0.573), 0))
      const stride = ((0.327 * cadence) / 0.92 + 0.143 * hurry) * r
      pivot('legL', 0.1, 0.573, 0, -stride)
      pivot('legR', -0.1, 0.573, 0, stride - 0.103 * tap)
      if (hurry || worry || sit) {
        joints.chest
          .multiply(delta.makeTranslation(0, 0.573, 0))
          .multiply(
            rot.makeRotationX(hurry * 0.147 + 0.057 * worry + 0.52 * sit * (1 - sit) + 0.07 * sit),
          )
          .multiply(rot.makeRotationY(0.124 * weight))
          .multiply(delta.makeTranslation(0, -0.573, 0))
      }
      // The front traveler shows their card. Further back people alternate
      // between glancing down, turning to talk, and shuffling their feet.
      const check = worry * T.MathUtils.smoothstep(Math.cos(beat), -0.44, 0.44)
      const gaze =
        p.state === 'waiting' && !pose.joining ? Math.sin(t * 0.58 + p.id * 7.53) * 0.34 : 0.03 * r
      const talk = (pose.family ? 0.73 : 0.44) * weight
      const glance = 0.039 * Math.cos(t * 1.52 + p.id) + 0.28 * pose.read + 0.29 * check
      pivot('head', 0, 1.23, 0, glance - hurry * 0.12, gaze + talk)
      const swing = (0.31 + 0.21 * hurry) * r
      const showCard = pose.atFront ? 1.59 : pose.family ? 0.89 : 0.53
      const lookAtPass = pose.reading
        ? pose.attention * (0.81 + 0.17 * Math.sin(beat * 0.72))
        : pose.browse
          ? (p.parcel ? 0.16 : 0.59 + 0.28 * Math.sin(beat * 0.73)) * (1 - pose.pace)
          : idle && p.id % 3
            ? T.MathUtils.smoothstep(Math.sin(beat * 0.56), 0.58, 0.96)
            : 0
      if (lookAtPass)
        pivot(
          'head',
          0,
          1.23,
          0,
          glance + (pose.reading ? 0.45 : 0.29) * lookAtPass,
          gaze + lookAtPass * 0.24,
        )
      if (pose.chat != null) pivot('head', 0, 1.23, 0, 0.085 * Math.sin(beat * 2.4), pose.chat)
      const pay = pose.payment ?? 0
      pivot(
        'armL',
        0.21,
        0.97,
        0,
        (1 - pay) *
          (swing * (1 - pose.read) -
            1.68 * pose.read -
            showCard * check -
            (1.18 - 0.51 * sit) * lookAtPass -
            0.54 * sit) -
          pay * (1.74 + 0.035 * Math.sin(beat * 2)),
        pose.reading ? -0.28 * pose.attention : 0,
      )
      pivot(
        'armR',
        -0.21,
        0.97,
        0,
        -swing - 0.55 * sit - (worry - check) * (pose.atFront ? 1.21 : 0.419),
      )
      const rolling = roller(p, size < 0.84)
      if (rolling) {
        // Ease from a parked upright case to a trailing angle after standing.
        pivot('armR', -0.21, 0.97, 0, 0.39 * pose.pace - 0.76 * sit + 0.014 * Math.sin(beat))
        const arm = joints.armR
        arm
          .multiply(delta.makeTranslation(-0.21, 0.97, 0))
          .multiply(rot.makeRotationZ(-0.235))
          .multiply(delta.makeTranslation(0.21, -0.97, 0))
      }
      joints.shadow
        .copy(origin)
        .multiply(rot.makeRotationX(-Math.PI / 2 + pose.pitch))
        .multiply(delta.makeScale(1.1, 0.72, 1))
      joints.shadow.elements[13] += 0.021
      const j =
          +female +
          (distance2 > 12 && (p.state !== 'waiting' || pose.z > 3.18 || distance2 > 76) ? 2 : 0),
        count = counts[j]++
      const shown = swipeCard(joints.armL, sets[j], pose, size)
      tint.device = pose.phone ? coverPhone : coverPaper
      tint.code = pose.phone ? display : film
      bags.add(origin, joints, sets[j].grip, p, pose, tint, rolling, sets[j].wrist)
      joints.pass = props.hold(pose, joints.armL, sets[j].wrist, beat) ? tucked : shown
      for (const { obj, joint, tint: key } of sets[j]) {
        obj.setMatrixAt(count, joints[joint])
        if (obj.morphTexture) {
          expression.morphTargetInfluences[0] = joint.startsWith('leg')
            ? sit
            : Math.max(pose.concern, hurry * 0.49)
          obj.setMorphAt(count, expression)
        }
        if (key !== 'fixed') obj.setColorAt(count, tint[key])
      }
    },
    commit() {
      bags.commit()
      props.commit()
      sets.forEach((pieces, i) => {
        for (const { obj } of pieces) {
          obj.count = counts[i]
          obj.visible = counts[i] > 0
          if (obj.visible) {
            obj.instanceMatrix.needsUpdate = true
            if (obj.instanceColor) obj.instanceColor.needsUpdate = true
            if (obj.morphTexture) obj.morphTexture.needsUpdate = true
          }
        }
      })
    },
  }
}
