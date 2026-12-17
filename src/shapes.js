import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export const pi = Math.PI
const geos = new Map(),
  mats = new Map()
function geo(key, f) {
  if (!geos.has(key)) geos.set(key, f())
  return geos.get(key)
}
export function mat(color, mode = 'soft') {
  if (color?.isMaterial) return color
  const key = color + mode
  if (!mats.has(key)) {
    const p = { color }
    const m =
      mode === 'lit'
        ? new T.MeshBasicMaterial(p)
        : mode === 'gold'
          ? new T.MeshStandardMaterial({ ...p, roughness: 0.27, metalness: 0.34 })
          : new T.MeshLambertMaterial(p)
    mats.set(key, m)
  }
  return mats.get(key)
}
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
export function mesh(g, geometry, c, x, y, z, mode) {
  const o = new T.Mesh(geometry, mat(c, mode))
  o.position.set(x, y, z)
  g.add(o)
  return o
}
export function box(g, c, x, y, z, w, h, d, mode) {
  const o = mesh(
    g,
    geo('box', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
    mode,
  )
  o.scale.set(w, h, d)
  return o
}
export function soft(g, c, x, y, z, w, h, d, r = 0.05, mode) {
  return mesh(
    g,
    geo('r' + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 2, r)),
    c,
    x,
    y,
    z,
    mode,
  )
}
export function ball(g, c, x, y, z, w, h = w, d = w, mode) {
  const o = mesh(
    g,
    geo('s', () => new T.SphereGeometry(1, 14, 9)),
    c,
    x,
    y,
    z,
    mode,
  )
  o.scale.set(w, h, d)
  return o
}
export function rod(g, c, x, y, z, r, h, t = r, mode) {
  const o = mesh(
    g,
    geo('cy' + (t / r).toFixed(2), () => new T.CylinderGeometry(t / r, 1, 1, 24)),
    c,
    x,
    y,
    z,
    mode,
  )
  o.scale.set(r, h, r)
  return o
}
export function between(g, c, a, b, w, mode) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b),
    m = u.clone().lerp(v, 0.5)
  const o = rod(g, c, m.x, m.y, m.z, w, u.distanceTo(v), w, mode)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize())
  return o
}
export function canvas(w, h, fn) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  fn(cv.getContext('2d'), w, h)
  const map = new T.CanvasTexture(cv)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export const label = (g, x, y, z, w, h, fn, res = 768) => {
  const map = canvas(res, Math.max(20, Math.round((res * h) / w)), fn)
  const o = mesh(
    g,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.05 }),
    x,
    y,
    z,
  )
  o.userData.unique = true
  return o
}
export const words =
  (str, size = 0.48, color = '#fff', bg = '#102737', font = 'DM', weight = 800) =>
  (c, w, h) => {
    if (bg) {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
    }
    c.fillStyle = color
    c.font = weight + ' ' + Math.min(h * size, w / (str.length * 0.5)) + 'px ' + font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, w / 2, h * 0.52, w * 0.95)
  }
let shadowMap, glowMap
export function shade(g, x, z, w, d, alpha = 0.46, y = 0.012) {
  shadowMap ??= canvas(96, 96, (c) => {
    const a = c.createRadialGradient(48, 48, 2, 48, 48, 48)
    a.addColorStop(0, '#fff')
    a.addColorStop(0.48, '#ffffff87')
    a.addColorStop(1, '#ffffff00')
    c.fillStyle = a
    c.fillRect(0, 0, 96, 96)
  })
  const key = 'shade' + alpha
  if (!mats.has(key))
    mats.set(
      key,
      new T.MeshBasicMaterial({
        map: shadowMap,
        color: 0x392637,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
      }),
    )
  const o = mesh(
    g,
    geo('plane', () => new T.PlaneGeometry()),
    mats.get(key),
    x,
    y,
    z,
  )
  o.scale.set(w, d, 1)
  o.rotation.x = -pi / 2
  return o
}
export function glow(g, x, y, z, w, color = '#ffb944') {
  glowMap ??= canvas(96, 96, (c) => {
    const a = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    a.addColorStop(0, '#fff')
    a.addColorStop(0.14, '#ffffff91')
    a.addColorStop(0.4, '#ffffff30')
    a.addColorStop(1, '#ffffff00')
    c.fillStyle = a
    c.fillRect(0, 0, 96, 96)
  })
  const key = 'glow' + color
  if (!mats.has(key))
    mats.set(
      key,
      new T.MeshBasicMaterial({
        map: glowMap,
        color,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
  const o = mesh(
    g,
    geo('plane', () => new T.PlaneGeometry()),
    mats.get(key),
    x,
    y,
    z,
  )
  o.scale.set(w, w, 1)
  return o
}
// Static architecture shares geometry and materials. Each repeated set costs one draw.
export function batch(g) {
  g.updateWorldMatrix(true, true)
  const inv = g.matrixWorld.clone().invert(),
    sets = new Map()
  g.traverse((o) => {
    if (!o.isMesh || o.userData.unique || o.isInstancedMesh) return
    const key = o.geometry.id + ':' + o.material.id
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key).push(o)
  })
  for (const list of sets.values()) {
    if (list.length < 2) continue
    const inst = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
    list.forEach((obj, i) => {
      inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, obj.matrixWorld))
      obj.removeFromParent()
    })
    inst.computeBoundingSphere()
    g.add(inst)
  }
}
export function dispose(g) {
  g.traverse((o) => {
    if (o.isInstancedMesh) o.dispose()
    if (o.userData.unique) {
      o.geometry.dispose()
      o.material.map?.dispose()
      o.material.dispose()
    }
  })
  g.removeFromParent()
}
export function random(seed = 52) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}
