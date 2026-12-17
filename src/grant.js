// The training credit is part of the normal balance. Ask once before an
// alternative purchase would spend the amount needed for A1. A quote never
// mutates the booking, the balance, the physical terminal or the save.
import { costs, purchase } from './state.js'
import { fitOut } from './profession.js'
import { improveStaff } from './staffSpaces.js'
import { buyTenant, installWindow } from './retail.js'
import { acceptClub, signStudio } from './club.js'

const projects = {
  buy: (s, id) => id !== 'gate' && purchase(s, id),
  fitOut: (s, id, game) => fitOut(s, game.previewGate, game.previewFinish),
  tenant: buyTenant,
  refit: installWindow,
  staffFit: improveStaff,
  clubSign: acceptClub,
  studioSign: signStudio,
}
export function reservedForGate(c) {
  return c.trainingReserve && !c.grantReleased && c.works !== 'gate' && !c.bought.includes('gate')
    ? costs.gate
    : 0
}

export function grantQuote(game, raw) {
  const { s } = game,
    c = s.c
  const reserve = reservedForGate(c)
  if (!s.result || !reserve) return
  const [key, arg] = raw.split(':')
  if (!Object.hasOwn(projects, key)) return
  const copy = {
    ...s,
    c: { ...c, shopDisplays: { ...c.shopDisplays }, facilities: { ...c.facilities } },
  }
  if (!projects[key](copy, arg, game) || copy.c.credits >= reserve) return
  return {
    raw,
    amount: c.credits - copy.c.credits,
    remaining: copy.c.credits,
    short: reserve - copy.c.credits,
  }
}

export function grantPrompt(game, raw, panel, refresh, action) {
  const { s } = game
  if (game.panel === 'grant') {
    const request = game.grantIntent
    if (!request || request.shift !== s) return false
    if (!['useGrant', 'keepGrant', 'back'].includes(raw)) return true
    delete game.grantIntent
    game.panel = request.page
    const now = grantQuote(game, request.raw)
    if (
      raw === 'useGrant' &&
      now &&
      now.amount === request.amount &&
      now.remaining === request.remaining
    ) {
      s.c.grantReleased = true
      action(request.raw, true)
    } else refresh(true)
    return true
  }
  if (raw === 'useGrant' || raw === 'keepGrant') return true
  const quote = grantQuote(game, raw)
  if (!quote) return false
  game.grantIntent = { ...quote, shift: s, page: game.panel }
  panel('grant')
  return true
}

export function grantPanel(game, { l, h2, hint, line, primary }) {
  const q = game.grantIntent
  if (!q || q.shift !== game.s) return line('back', l('Go back', '返回'))
  return (
    h2(l('Use your A1 grant here?', '把 A1 的补贴用在这里？')) +
    '<div class="grantQuote">' +
    '<div>' +
    l('Project', '项目费用') +
    '<b>−' +
    q.amount +
    '</b></div>' +
    '<div>' +
    l('Balance after', '购买后余额') +
    '<b>' +
    q.remaining +
    '</b></div></div>' +
    hint(
      l(
        'You’ll need ' + q.short + ' more credits to expand A1. You can still sign for free.',
        '购买后，扩建 A1 还差 ' + q.short + ' 点。签约仍然免费。',
      ),
    ) +
    '<div class="spendOptions">' +
    primary(
      'keepGrant',
      l('Keep ' + costs.gate + ' for A1', '为 A1 保留 ' + costs.gate + ' 点'),
      'return',
    ) +
    line(
      'useGrant',
      l('Use grant · Buy for ' + q.amount, '使用补贴 · 花 ' + q.amount + ' 点购买'),
      'money',
    ) +
    '</div>'
  )
}
