// A1 keeps a single retail lease. The lounge stays in front of this room,
// leaving the western end of the concourse free for a dedicated entrance.
import { stars as airportStars } from './ratings.js'
import { actor } from './actors.js'
import { gateX } from './layout.js'
import { box, soft, rod, ball, between, shade, label, words, group, pi, batch } from './shapes.js'

const ink = 0x102c43,
  gold = 0xe8ad54,
  linen = 0xffedcf,
  lamp = 0xffdf98
const tenants = {
  vinyl: {
    name: ['Echo', '回声唱片店'],
    category: ['Vinyl records', '黑胶唱片'],
    keeper: ['Lena', '莱娜'],
    cost: 185,
    requires: 4,
    deep: 0x382058,
    accent: 0xdb7368,
    wood: 0x955342,
    ink: '#39234f',
    color: '#ffe49c',
    logo: 'E',
    stock: [
      [
        'Late Connection',
        '深夜转机',
        'Soft piano recorded in the empty terminal after the last flight.',
        '末班飞机离港后，在空荡的航站楼录下的一段钢琴曲。',
      ],
      [
        'Platform Four',
        '四号站台',
        'A cello quartet on tour. There’s a luggage tag tucked inside the sleeve.',
        '巡演中的大提琴四重奏。唱片封套里还藏着行李牌。',
      ],
      [
        'Snowline',
        '雪线',
        'A winter pressing in translucent glacier blue.',
        '冰川蓝半透明冬季限定唱片。',
      ],
    ],
  },
  books: {
    name: ['Page & Peak', '峰页书屋'],
    category: ['Travel books', '旅行书店'],
    keeper: ['Jonas', '乔纳斯'],
    cost: 85,
    deep: 0x173857,
    accent: 0x31908a,
    wood: 0xa96740,
    ink: '#163953',
    color: '#ffdc9e',
    logo: 'P',
    stock: [
      [
        'The Ridge Atlas',
        '山脊地图集',
        'Fold out the last page for a panorama of the peaks beyond A1.',
        '翻开最后的折页，就能看到 A1 窗外群峰的全景。',
      ],
      [
        'Last Train North',
        '北行末班车',
        'A sleeper-train mystery for the flight home.',
        '一桩发生在夜行列车上的谜案，适合在回家的航班上读。',
      ],
      [
        'Field Notes',
        '旅途手记',
        'A pocket notebook with a sleeve for old boarding passes.',
        '袖珍笔记本，内页还有收纳登机牌的夹层。',
      ],
    ],
  },
  gifts: {
    name: ['Northbell', '北铃礼坊'],
    category: ['Mountain gifts', '高山礼品店'],
    keeper: ['Lina', '莉娜'],
    cost: 115,
    deep: 0x84283e,
    accent: 0xc86755,
    wood: 0x905138,
    ink: '#822840',
    color: '#ffe4ab',
    logo: 'N',
    stock: [
      [
        'First snow',
        '初雪水晶球',
        'A tiny mountain under glass. Turn it over to start the snowfall.',
        '玻璃球里藏着一座小山。翻转一下，雪就飘起来了。',
      ],
      [
        'Ribbon box',
        '丝带礼盒',
        'Hand-tied by the morning team for a welcome-home surprise.',
        '早班同事亲手系的蝴蝶结，给回家的人一份惊喜。',
      ],
      [
        'Summit bell',
        '山巅铜铃',
        'A brass keepsake with the outline of the local peaks.',
        '小铜铃上刻着窗外山峰的轮廓。',
      ],
    ],
  },
}
const tenant = (id) => (Object.hasOwn(tenants, id) ? tenants[id] : null)
export function buyTenant(s, arg) {
  const offer = tenant(arg)
  if (
    !offer ||
    (offer.requires && airportStars(s.c) < offer.requires) ||
    !s.result ||
    s.c.level < 2 ||
    s.c.tenant === arg ||
    !(s.c.credits >= offer.cost)
  )
    return false
  s.c.credits -= offer.cost
  s.c.tenant = arg
  s.event++
  return true
}
export const displayCost = 75
export function installWindow(s) {
  const { c } = s
  if (!s.result || !tenant(c.tenant) || c.shopDisplays?.[c.tenant] || c.credits < displayCost)
    return false
  ;(c.shopDisplays ??= {})[c.tenant] = { day: c.day }
  c.credits -= displayCost
  s.event++
  return true
}
export function shopRent(s, count, stars) {
  if (!tenant(s.c.tenant)) return 0
  const rating = Math.min(
    5,
    Math.max(0, Number(typeof stars === 'function' ? stars(s.c) : stars) || 0),
  )
  const traffic = Math.min(10, Math.max(0, Number(count) || 0))
  const premium = s.c.shopDisplays?.[s.c.tenant] ? 5 : 0
  return (
    premium +
    (s.c.tenant === 'vinyl'
      ? 8 + Math.floor((traffic * rating) / 2)
      : s.c.tenant === 'books'
        ? 7 + Math.floor((traffic * rating) / 8)
        : 3 + Math.floor((traffic * rating) / 3))
  )
}

// Bounds are shared by movement and the pathfinder. Keep the counter, shop
// employee, rear shelves and wall displays outside the public walkable area.
const furniture = [
  [-7.65, 12.81, 2.68, 1.83],
  [-8.44, 13.763, 6.83, 0.46],
  [-5.32, 11.891, 0.56, 3.325],
  [-7.73, 10.294, 4.504, 0.432],
]
export function insideRetail(s, x, z) {
  if (!tenant(s.c.tenant) || z <= 9.02 || z > 13.25) return false
  const local = x - gateX(s)
  if (z < 10.51) return local > -11.565 && local < -10.514
  return (
    local > -11.55 &&
    local < -5.65 &&
    !furniture.some(
      ([u, v, w, d]) => Math.abs(local - u) < w / 2 + 0.25 && Math.abs(z - v) < d / 2 + 0.25,
    )
  )
}

function sign(g, brand, x, y, z, w, h, txt, angle = pi) {
  const a = group(g, x, y, z)
  a.rotation.y = angle
  soft(a, gold, 0, 0, 0, w, h, 0.113, 0.053)
  soft(a, brand.deep, 0, 0, 0.041, w - 0.06, h - 0.06, 0.083, 0.037)
  label(
    a,
    0,
    0,
    0.085,
    w - 0.135,
    h - 0.12,
    words(txt, 0.638, brand.color, null, 'Fraunces', 750),
    512,
  )
}
function entrance(g, b, zh) {
  // The existing rear wall terminates at -10.23. This header closes the
  // section above the door, without interfering with the upgrades at A1.
  box(g, linen, -11.115, 4.18, 10, 1.77, 2.84, 0.23)
  for (const x of [-11.88, -10.22]) {
    box(g, b.deep, x, 1.381, 10, 0.135, 2.762, 0.392)
    box(g, gold, x, 1.37, 9.791, 0.065, 2.74, 0.024)
    box(g, lamp, x, 1.43, 9.774, 0.022, 2.41, 0.012, 'lit')
  }
  box(g, b.deep, -11.05, 2.752, 10, 1.79, 0.098, 0.423)
  box(g, lamp, -11.05, 2.69, 10, 1.62, 0.033, 0.242, 'lit')
  sign(g, b, -11.05, 3.12, 9.716, 1.76, 0.602, b.name[+!!zh])
  // A projecting marker is readable from the main aisle beside the lounge.
  for (const z of [7.04, 8.64]) rod(g, ink, -10.985, 4.37, z, 0.017, 2.251)
  sign(g, b, -10.985, 3.244, 7.84, 2.19, 0.605, (zh ? '← ' : '←  ') + b.category[+!!zh], pi / 2)
  for (let i = 0; i < 3; i++) {
    for (const d of [-1, 1])
      box(
        g,
        b.accent,
        -11.05 + d * 0.093,
        0.008,
        7.736 + i * 0.558,
        0.25,
        0.012,
        0.056,
      ).rotation.y = d * 0.68
  }
  sign(g, b, -11.05, 2.948, 10.183, 1.686, 0.391, zh ? '↑  A1 登机口' : '↑  Gate A1', 0)
}
const covers = [0x42948c, 0xcc6351, 0xffc555, 0x326b8f, 0xf0e1c3, 0x994354]
function books(g, x, y, i) {
  for (let j = 0; j < 6; j++) {
    const at = x + (j - 2.5) * 0.092,
      h = 0.251 + ((i + j * 2) % 5) * 0.017
    box(g, covers[(j + i) % 6], at, y + h * 0.5, 0, 0.085, h, 0.176)
    box(g, gold, at, y + h - 0.066, 0.091, 0.056, 0.012, 0.007)
  }
}
function bell(g, x, y) {
  rod(g, gold, x, y + 0.128, 0, 0.127, 0.168, 0.069, 'gold')
  ball(g, gold, x, y + 0.196, 0, 0.077, 0.075, 0.078, 'gold')
  rod(g, ink, x, y + 0.044, 0, 0.131, 0.03)
  ball(g, gold, x, y + 0.02, 0, 0.026)
  ball(g, 0xc84938, x, y + 0.267, 0, 0.025)
}
function present(g, x, y, color) {
  soft(g, color, x, y + 0.12, 0, 0.297, 0.235, 0.21, 0.015)
  box(g, color, x, y + 0.222, 0, 0.32, 0.055, 0.227)
  box(g, gold, x, y + 0.127, 0, 0.055, 0.251, 0.232)
  box(g, gold, x, y + 0.131, 0, 0.322, 0.04, 0.23)
  for (const d of [-1, 1])
    ball(g, gold, x + 0.053 * d, y + 0.268, 0, 0.056, 0.024, 0.028).rotation.z = d * 0.38
}
function globe(g, x, y) {
  rod(g, ink, x, y + 0.026, 0, 0.125, 0.052)
  rod(g, gold, x, y + 0.068, 0, 0.107, 0.031)
  ball(g, 0x8ed6da, x, y + 0.196, 0, 0.134)
  rod(g, 0xf8efd8, x, y + 0.157, 0.102, 0.076, 0.129, 0.006)
  ball(g, 0xfafffe, x - 0.054, y + 0.26, 0.106, 0.026, 0.031, 0.013)
}
function record(g, x, y, z, i) {
  const sleeve = group(g, x, y + 0.17, z)
  const art = covers[i % 6]
  box(sleeve, art, -0.069, 0, 0, 0.335, 0.334, 0.048)
  box(sleeve, linen, -0.105, 0.1, 0.029, 0.2, 0.024, 0.009)
  box(sleeve, gold, -0.105, 0.05, 0.029, 0.2, 0.018, 0.009)
  for (const [r, c, h] of [
    [0.158, ink, 0],
    [0.096, 0x342c51, 0.006],
    [0.061, i % 2 ? gold : art, 0.013],
    [0.014, linen, 0.017],
  ])
    rod(sleeve, c, 0.105, 0.004, 0.055 + h, r, 0.016).rotation.x = pi / 2
}
function displayWall(g, b, x, z, angle, sections) {
  const rack = group(g, x, 0, z)
  rack.rotation.y = angle
  const width = sections * 0.674
  box(rack, b.deep, 0, 1.348, -0.159, width, 2.694, 0.116)
  box(rack, b.wood, 0, 0.29, 0, width, 0.538, 0.337)
  for (const edge of [-1, 1]) box(rack, gold, (edge * width) / 2, 1.321, 0, 0.038, 2.639, 0.334)
  for (let i = 0; i <= 4; i++) {
    const y = 0.58 + i * 0.49
    box(rack, b.wood, 0, y, 0, width, 0.056, 0.365)
    box(rack, lamp, 0, y - 0.031, 0.137, width - 0.02, 0.018, 0.062, 'lit')
    if (i === 4) break
    for (let j = 0; j < sections; j++) {
      const at = (j - (sections - 1) / 2) * 0.674
      if (b === tenants.books) books(rack, at, y + 0.031, i + 2 * j)
      else if (b === tenants.vinyl) record(rack, at, y + 0.03, 0.034, i + j)
      else if ((i + j) % 3 === 0) globe(rack, at, y + 0.031)
      else if ((i + j) % 3 === 1) bell(rack, at, y + 0.031)
      else present(rack, at, y + 0.031, covers[(i + j) % 6])
    }
  }
}
function fixtures(g, b, zh) {
  const bookseller = b === tenants.books
  box(g, b.wood, -8.47, -0.057, 12, 6.92, 0.106, 4.05)
  for (let i = 0; i < 16; i++)
    box(g, i % 2 ? 0xc49060 : 0xc38a58, -8.47, -0.003, 10 + (i + 0.5) * 0.25, 6.92, 0.007, 0.246)
  box(g, b.deep, -8.47, 1.659, 14, 6.92, 3.317, 0.113)
  box(g, linen, -8.47, 3.268, 12, 6.92, 0.123, 4.04)
  for (const x of [-11.932, -5.008]) box(g, linen, x, 1.662, 12, 0.109, 3.324, 4.04)
  for (const x of [-11.75, -9.28, -6.92, -5.26]) {
    box(g, b.wood, x, 3.152, 12, 0.16, 0.175, 3.848)
    box(g, lamp, x, 3.052, 12, 0.077, 0.023, 3.78, 'lit')
  }
  soft(g, b.deep, -8.31, 0.008, 11.13, 4.633, 0.012, 1.576, 0.005)
  for (const d of [-1, 1]) box(g, gold, -8.31, 0.019, 11.13 + d * 0.721, 4.48, 0.01, 0.032)
  displayWall(g, b, -10.515, 13.72, pi, 3)
  displayWall(g, b, -5.316, 11.963, -pi / 2, 4)
  displayWall(g, b, -7.75, 10.338, 0, 6)
  sign(g, b, -7.65, 2.501, 13.835, 3.435, 0.677, b.name[+!!zh])
  for (const d of [-1, 1]) {
    const x = -7.65 + d * 1.79
    rod(g, gold, x, 2.576, 12.17, 0.014, 1.07)
    rod(g, b.accent, x, 2.125, 12.17, 0.183, 0.169, 0.098)
    ball(g, lamp, x, 2.049, 12.17, 0.089, 0.087, 0.089, 'lit')
  }
  soft(g, b.deep, -7.65, 0.497, 12.233, 2.65, 0.979, 0.613, 0.068)
  soft(g, linen, -7.65, 1.01, 12.233, 2.696, 0.099, 0.661, 0.041)
  box(g, gold, -7.65, 0.127, 11.923, 2.55, 0.056, 0.02)
  for (let i = 0; i <= 8; i++)
    box(g, b.accent, -8.752 + i * 0.276, 0.533, 11.921, 0.186, 0.691, 0.032)
  sign(g, b, -7.65, 0.553, 11.874, 1.604, 0.444, b.category[+!!zh])
  shade(g, -7.65, 12.17, 3.61, 1.49, 0.47, 0.022)
  soft(g, ink, -8.518, 1.176, 12.192, 0.402, 0.235, 0.053, 0.019).rotation.x = 0.21
  box(g, gold, -8.518, 1.077, 12.212, 0.419, 0.036, 0.246)
  if (bookseller) {
    for (let i = 0; i < 3; i++) {
      const item = group(g, -6.82, 1.09 + i * 0.07, 12.19)
      item.rotation.y = i * 0.128
      box(item, covers[i + 1], 0, 0, 0, 0.396, 0.069, 0.301)
      box(item, linen, 0, 0, 0, 0.391, 0.049, 0.303)
    }
  } else if (b === tenants.vinyl) {
    const rack = group(g, -6.93, 0, 12.16)
    rack.rotation.y = pi
    record(rack, 0, 1.061, 0, 3)
  } else {
    globe(group(g, 0, 0, 12.193), -6.98, 1.067)
    present(group(g, 0, 0, 12.193), -6.583, 1.066, 0xbf4350)
  }
  // Gift bags ready for the next sale.
  for (let i = 0; i < 4; i++) {
    const x = -8.39 + i * 0.478,
      z = 13.693
    box(g, b.accent, x, 0.751, z, 0.353, 0.411, 0.197)
    for (const d of [-1, 1])
      between(g, gold, [x + d * 0.081, 0.946, z], [x + d * 0.058, 1.044, z], 0.011)
    box(g, gold, x, 1.044, z, 0.123, 0.019, 0.019)
    box(g, linen, x, 0.73, z - 0.105, 0.123, 0.067, 0.023)
  }
  box(g, b.wood, -7.65, 0.277, 13.721, 3.439, 0.547, 0.367)
}

export function retail(root, s, zh) {
  const b = tenant(s.c.tenant)
  if (!b) return { hit: null, obstacles: [], update() {} }
  const ox = gateX(s)
  const store = group(root, ox, 0, 0)
  entrance(store, b, zh)
  fixtures(store, b, zh)
  if (s.c.shopDisplays?.[s.c.tenant]) {
    // The lit display faces into the store from its end wall.
    const display = group(store, -11.87, 0, 12.273)
    display.rotation.y = pi / 2
    soft(display, gold, 0, 1.43, 0, 1.78, 2.34, 0.158, 0.05)
    soft(display, b.deep, 0, 1.43, 0.057, 1.694, 2.244, 0.157, 0.06)
    for (let i = 0; i < 2; i++) {
      const ledge = group(display, 0, 0.6 + i * 0.67, 0.15)
      box(ledge, b.wood, 0, 0, 0.07, 1.55, 0.045, 0.257)
      box(ledge, lamp, 0, -0.027, 0.2, 1.55, 0.019, 0.02, 'lit')
      for (const d of [-1, 1]) {
        const x = d * 0.357
        if (b === tenants.books) books(ledge, x, 0.03, i + d + 2)
        else if (b === tenants.vinyl) record(ledge, x, 0.03, 0.03, i + d + 2)
        else if (d === 1) globe(ledge, x, 0.03)
        else present(ledge, x, 0.03, covers[2 + i])
      }
    }
    label(
      display,
      0,
      2.11,
      0.156,
      1.48,
      0.364,
      words(b.name[+!!zh], 0.75, b.color, null, 'Fraunces', 800),
    )
    for (let i = 0; i < 7; i++)
      ball(display, lamp, 0.21 * (i - 3), 2.392, 0.144, 0.034, 0.034, 0.034, 'lit')
  }
  batch(store)
  const bookseller = b === tenants.books
  // The renderer places actors in world space. Keep the staff parent at
  // the origin, independent of both the fitted shop and the player's bay.
  const staff = actor(group(root), bookseller ? 4 : 2, null, [
    b.keeper[0],
    b.keeper[1],
    bookseller ? 0 : 1,
    bookseller ? '#bd6735' : '#dd9d44',
    b.ink,
    '#666b77',
  ])
  staff.bag.visible = false
  staff.bag.userData.shadow.visible = false
  const chest = staff.model.getObjectByName('Spine')
  soft(chest, b.accent, 0, 0.161, 0.143, 0.341, 0.289, 0.067, 0.031)
  for (const d of [-1, 1]) box(chest, b.accent, d * 0.108, 0.357, 0.144, 0.036, 0.202, 0.029)
  soft(chest, linen, 0.065, 0.267, 0.192, 0.107, 0.048, 0.011, 0.004)
  const hit = [ox - 7.65, 1.32, 12.98, 0.66]
  function update(t, place) {
    const dx = s.pose.x - hit[0],
      dz = s.pose.z - hit[2],
      near = Math.hypot(dx, dz) < 4.3
    const facing = pi + (near ? Math.max(-1, Math.min(1, Math.atan2(-dx, -dz))) : 0.424)
    place(
      staff,
      hit[0] + 0.12 * Math.sin(t * 0.72),
      hit[2],
      facing,
      near && t % 8 < 2 ? 'Wave' : 'Idle',
    )
  }
  return { update, hit, obstacles: furniture.map(([x, z, w, d]) => [x + ox, z, w, d]) }
}

function crest(id) {
  const art =
    id === 'vinyl'
      ? '<circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="6"/><path d="M8 22a14 14 0 0 1 14-14M36 22a14 14 0 0 1-14 14"/>'
      : id === 'books'
        ? '<path d="M4 8l13-4 11 4 12-4v27l-12 4-11-4-13 4zM17 4v27M28 8v27M7 24l6-8 6 7 6-11 11 10"/>'
        : '<path d="M6 17h32v6H6zM9 23v14h26V23M22 17v20M22 17c-3-18-20-8-11-2 3 2 8 2 11 2 3-18 20-8 11-2-3 2-8 2-11 2z"/>'
  return (
    '<svg aria-hidden="true" width="42" height="42" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round">' +
    art +
    '</svg>'
  )
}

export function retailUI(s, zh) {
  const z = +!!zh,
    t = (en, cn) => (zh ? cn : en),
    c = s.c,
    current = tenant(c.tenant)
  const head = (id, b) =>
    '<header>' +
    crest(id) +
    '<div><b>' +
    b.name[z] +
    '</b><span>' +
    b.category[z] +
    ' · A1</span></div></header>'
  if (!s.result) {
    if (!current) return ''
    return (
      '<section class="leaseCard ' +
      c.tenant +
      '">' +
      head(c.tenant, current) +
      '<div class="leaseBody"><b>' +
      current.keeper[z] +
      '</b><p>' +
      t('Welcome! Tap an item to take a closer look.', '欢迎光临！点选商品，看看它的故事。') +
      '</p>' +
      current.stock
        .map(
          (item) =>
            '<details><summary>' + item[z] + '</summary><p>' + item[2 + z] + '</p></details>',
        )
        .join('') +
      '</div></section>'
    )
  }
  const cards = Object.entries(tenants)
    .sort(
      ([a], [b]) => ['books', 'gifts', 'vinyl'].indexOf(a) - ['books', 'gifts', 'vinyl'].indexOf(b),
    )
    .map(([id, b]) => {
      const owned = current === b,
        ratingLocked = b.requires && airportStars(c) < b.requires,
        locked = c.level < 2 || ratingLocked,
        low = c.credits < b.cost
      const title = owned
        ? t('Open at A1', 'A1 营业中')
        : locked
          ? ratingLocked
            ? t('Requires 4 ★', '需 4 星口碑')
            : t('Unlock at Level 2', '2 级解锁')
          : low
            ? t(
                'Need ' + (b.cost - c.credits) + ' more credits',
                '还差 ' + (b.cost - c.credits) + ' 点',
              )
            : (current ? t('Replace tenant', '更换店铺') : t('Open shop', '开店')) + ' · ' + b.cost
      const description =
        id === 'vinyl'
          ? t('Premium tenant · 8–33 credits per flight.', '高级店铺 · 每班 8 至 33 点。')
          : id === 'books'
            ? t('Reliable rent. Earn 7–13 credits per flight.', '租金稳定，每班可得 7 至 13 点。')
            : t(
                'Bigger returns with busy flights. Earn 3–19 credits.',
                '客流越多收益越高，每班可得 3 至 19 点。',
              )
      return (
        '<section class="leaseCard ' +
        id +
        '">' +
        head(id, b) +
        '<div class="leaseBody"><p>' +
        (owned ? '' : t('Opening cost · ' + b.cost + ' credits. ', '开店费 ' + b.cost + ' 点。')) +
        description +
        '</p>' +
        '<button class="' +
        (owned ? 'occupied' : '') +
        '" data-go="tenant:' +
        id +
        '"' +
        (owned || locked || low ? ' disabled' : '') +
        '>' +
        title +
        '</button>' +
        (owned
          ? c.shopDisplays?.[id]
            ? '<p>✓ ' + t('Display window · +5 rent', '橱窗已安装 · 租金 +5') + '</p>'
            : '<button class="refit" data-go="refit" ' +
              (c.credits < displayCost ? 'disabled' : '') +
              '>' +
              t('Window · 75 credits · +5 rent', '安装橱窗 · 75 点 · 租金 +5') +
              '</button>'
          : '') +
        '</div></section>'
      )
    })
    .join('')
  return (
    '<div class="leaseLead"><strong>' +
    t('A1 boutique', 'A1 精品店') +
    '</strong><b>' +
    c.credits +
    t(' credits', ' 点') +
    '</b></div><p class="sub">' +
    (current
      ? t(
          'One shop behind the A1 lounge. Replacing it costs the full opening price.',
          'A1 休息区后方有一个铺位。更换店铺需支付全额开店费。',
        )
      : t(
          'Choose one shop near the A1 lounge. Staff run it. Revenue grows with passenger numbers and airport ratings.',
          '在 A1 休息区旁选一家店，由店员经营。旅客越多、机场评分越高，收入越多。',
        )) +
    '</p>' +
    cards
  )
}
