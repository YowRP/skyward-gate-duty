import { stars } from './profession.js'
import { signed, partner } from './career.js'

// Optional partnership extension. Keep every regular seat and every through aisle.
export const clubPrice = 320
export const clubFee = 45
export function invited(c) {
  return (
    c.gates >= 6 &&
    !!c.service?.international &&
    stars(c) >= 4 &&
    signed(c, partner('pacifica')) &&
    c.signed.pacifica.trust >= 70
  )
}
export function acceptClub(s) {
  const c = s.c
  if (!s.result || c.club || c.credits < clubPrice || !invited(c)) return false
  c.credits -= clubPrice
  c.club = { day: c.day, fee: clubFee, cost: clubPrice }
  s.event++
  return true
}
export function partnership(s, l, line) {
  const c = s.c
  if (c.gates < 6 || !c.signed?.pacifica) return ''
  const eligible = invited(c)
  if (!eligible && !c.club)
    return (
      '<p class="clubHint">' +
      l(
        'Pacifica lounge · Complete a full-service B1 flight. Keep a signed contract, 70 airline trust and 4 ★.',
        '太平洋航空贵宾区 · 完成一次 B1 全员登机，保持有效合约、70 点航司信任和 4 星口碑。',
      ) +
      '</p>'
    )
  return (
    '<section class="clubInvite"><small>PACIFICA · B1</small><h3>' +
    l('Summit Hall lounge', '云峰候机厅贵宾区') +
    '</h3><p>' +
    (c.club
      ? l(
          'Lounge installed. Earn +45 on each A or S Pacifica flight.',
          '贵宾区已开放。太平洋航空每班评为 A 或 S 可获 45 点。',
        )
      : l(
          'Kei · “Fit out our lounge for 320 credits. We’ll add 45 for each A or S Pacifica flight.”',
          '小景 · “花 320 点布置贵宾区。每班太平洋航空航班获 A 或 S 级，加奖 45 点。”',
        )) +
    '</p>' +
    (s.result
      ? line(
          'clubVisit',
          c.club
            ? l('Visit lounge', '参观贵宾区')
            : l('Meet Kei · Free preview', '见小景 · 免费预览'),
          'plane',
        )
      : l('Visit after duty', '值班后可参观')) +
    '</section>'
  )
}
export function clubHud(c, l, button) {
  const cost = c.club
    ? l('Open · +45 per A or S flight', '已开放 · A 或 S 航班 +45')
    : l('Preview · +45 per A or S flight', '预览 · A 或 S 航班 +45')
  return (
    '<div class="clubHud"><div><small>PACIFICA · ' +
    l('Kei', '小景') +
    '</small><b>' +
    cost +
    '</b></div>' +
    (c.club
      ? ''
      : button(
          'clubSign',
          c.credits >= clubPrice
            ? l('Sign · 320', '签约 · 320')
            : l('Need ', '还差 ') + (clubPrice - c.credits),
          'primary',
          c.credits >= clubPrice ? '' : 'disabled',
        )) +
    button('clubEnd', c.club ? l('Contracts', '合约') : l('Later', '稍后'), 'lang') +
    '</div>'
  )
}

// Aurora's touring musicians use a second desk for bulky instruments.
// The tour partnership is optional, even after meeting the requirements.
export const studioPrice = 180
export function musicInvite(c) {
  return (
    c.gates >= 2 &&
    signed(c, partner('aurora')) &&
    !!c.honours?.teams &&
    c.signed.aurora.trust >= 70 &&
    stars(c) >= 3.7 &&
    ['books', 'vinyl'].includes(c.tenant)
  )
}
export function signStudio(s) {
  const c = s.c
  if (!s.result || c.studio || c.credits < studioPrice || !musicInvite(c)) return false
  c.credits -= studioPrice
  c.studio = { day: c.day, fee: 25, cost: studioPrice }
  s.event++
  return true
}
export function musicOffer(s, l, line) {
  const c = s.c
  if (!c.signed?.aurora || c.gates < 2) return ''
  if (!c.studio && !musicInvite(c))
    return (
      '<p class="clubHint">' +
      l(
        'Aurora · Serve all 20, keep 70 trust, 3.7 ★ and an active deal. Host Page & Peak or Echo at A1.',
        '极光航空 · 全员 20 人登机，保持有效合约、70 点航司信任、3.7 星和 A1 的峰页书屋或回声唱片店。',
      ) +
      '</p>'
    )
  return (
    '<section class="clubInvite studioInvite"><small>AURORA　·　A2</small><h3>' +
    l('Touring artists’ desk', '巡演乐器服务台') +
    '</h3><p>' +
    (c.studio
      ? l(
          'Open · +25 on each A or S Aurora service.',
          '已开放 · 极光航班每获 A 或 S 级可得 25 点。',
        )
      : l(
          'Inez · “Our musicians need space for instruments. Install for 180, earn 25 on each A or S Aurora flight.”',
          '伊内丝 · “乐团需要办理乐器托运。造价 180 点，极光航班每获 A 或 S 级可得 25 点。”',
        )) +
    '</p>' +
    (s.result
      ? line(
          'studioVisit',
          c.studio
            ? l('See the desk', '参观服务台')
            : l('Meet Inez · Free preview', '见伊内丝 · 免费预览'),
          'plane',
        )
      : l('Visit after duty', '值班后可参观')) +
    '</section>'
  )
}
export function studioHud(c, l, button) {
  const low = c.credits < studioPrice
  return (
    '<div class="clubHud"><div><small>AURORA · ' +
    l('Inez', '伊内丝') +
    '</small><b>' +
    l('Instrument desk · +25 per A/S flight', '乐器服务台 · A 或 S 航班 +25') +
    '</b></div>' +
    (c.studio
      ? ''
      : button(
          'studioSign',
          low ? l('Need ', '还差 ') + (studioPrice - c.credits) : l('Sign · 180', '签约 · 180'),
          'primary',
          low ? 'disabled' : '',
        )) +
    button('studioEnd', c.studio ? l('Contracts', '合约') : l('Later', '稍后'), 'lang') +
    '</div>'
  )
}
