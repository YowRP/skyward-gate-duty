import { canSendMina } from './readerPause.js'

// Staff-device replay uses the same captions as live coaching.
export const lessons = [
  [
    'receipt',
    'Receipt draft',
    '托运证明',
    'Count the checked tags. A cabin bag travels with the passenger.',
    '数一数托运行李牌。随身行李由旅客带上飞机。',
  ],
  [
    'explain',
    'Tell the traveler',
    '答复旅客',
    'Explain what you verified. Consider how the traveler will feel.',
    '说明核实结果，想想旅客听后的感受。',
  ],
  [
    'reviewClaim',
    'Supervisor',
    '主管复核',
    'The draft conflicts with the tags. Ask a supervisor to verify it.',
    '草稿和行李牌不符。请主管复核。',
  ],
  [
    'supportPair',
    'Accessible boarding',
    '无障碍登机',
    'Both options help Eva. Compare time and the benefit to her group.',
    '两种方案都能协助伊娃。比较耗时和全队的需要。',
  ],
  [
    'priorityPair',
    'Group priorities',
    '团队优先事项',
    'Match the pace to the group and manager. Watch who might need longer.',
    '结合旅客需求和负责人专长，决定验票节奏。',
  ],
  [
    'assignPair',
    'Aurora teams',
    '极光航空团队',
    'Assign a different manager to each group. Compare their strengths.',
    '每队安排不同的负责人，先比较各自的专长。',
  ],
  [
    'pickup',
    'Shop pickup',
    '商店取货',
    'Check both the seat and booking code before handing over the parcel.',
    '交付包裹前，先核对座位号和预订编号。',
  ],
  [
    'voucher',
    'Meal vouchers',
    '餐券',
    'A long delay affects meals. Vouchers help while people wait.',
    '长时间延误影响用餐。可发餐券帮助等待的旅客。',
  ],
  [
    'rest',
    'A place to rest',
    '休息区',
    'Your upgrade gives this tired traveler a place to wait.',
    '升级后的设施可让疲惫的旅客坐下休息。',
  ],
  [
    'spending',
    'Upgrade funds',
    '扩建补贴',
    'Check the shortfall before deciding where to use your grant.',
    '先看还差多少点，再决定是否动用补贴。',
  ],
  [
    'snap',
    'Departure photo',
    '离港照片',
    'Wait for a view you like, then save a picture to your album.',
    '等到喜欢的画面再拍照，照片会存入相册。',
  ],
  [
    'staff',
    'Staff room',
    '员工室',
    'Walk in to see which gate needs you.',
    '走进员工室，查看今天负责的登机口。',
  ],
  [
    'clockIn',
    'Clock in',
    '上班打卡',
    'Check your gate, then clock in to start work.',
    '核对登机口，打卡开始值班。',
  ],
  [
    'tablet',
    'Staff device',
    '员工设备',
    'Check names on the move. Return to your computer to open boarding.',
    '随时查看名单，回到柜台电脑才能开始登机。',
  ],
  [
    'gala',
    'Opening day',
    '国际开幕',
    'Check the airport name before you cut the ribbon. Save the team photo.',
    '剪彩前确认机场名称，开幕后会保存团队合照。',
  ],
  [
    'night',
    'Last connection',
    '末班车',
    'Add the walk and bag pickup before comparing fares.',
    '把走路和取行李的时间算进去，再比较车费。',
  ],
  [
    'early',
    'Check a claim',
    '核对旅客陈述',
    'Compare the claim with their checked bags.',
    '把旅客所说的件数和托运记录对照一下。',
  ],
  [
    'preboard',
    'Preboarding PA',
    '登机前广播',
    'Remind travelers to get ready. The gate stays closed.',
    '提醒旅客做好准备。登机口仍保持关闭。',
  ],
  [
    'studioVisit',
    'Aurora invite',
    '极光航空邀约',
    'Preview the desk. How many good flights will cover its cost?',
    '先预览。要完成几班优质服务才能收回成本？',
  ],
  [
    'refit',
    'Shop displays',
    '店铺橱窗',
    'See the display cost and extra rent before you invest.',
    '先比较橱窗造价和新增租金，再决定是否升级。',
  ],
  [
    'staffFit',
    'Staff room',
    '员工室',
    'Fit a live monitor for flight updates or refresh the lockers.',
    '航班屏可以显示动态，也可选择翻新储物柜。',
  ],
  [
    'guestReply',
    'Chat with a traveler',
    '与旅客交谈',
    'Ask about their trip or help check their lane.',
    '聊聊旅途，或帮忙确认登机通道。',
  ],
  [
    'partyPA',
    'Boarding order',
    '登机顺序',
    'Tap to call groups yourself. Let the first queue clear before inviting the next.',
    '点此改为手动广播。先让队伍前进，再呼叫下一组。',
  ],
  [
    'duration',
    'Contract length',
    '合约期限',
    'Choose when to renew. A short deal lets you change terms sooner.',
    '选择续约时间。短合约可更早修改条款。',
  ],
  [
    'clubVisit',
    'Pacifica invite',
    '太平洋航空邀约',
    'Meet Kei to preview the lounge. Compare its cost to the bonus before you decide.',
    '与小景见面，免费预览贵宾区。比较造价和每班奖励后再决定。',
  ],
  [
    'incident',
    'Medical response',
    '医疗应急',
    'Help is coming. Compare the two queues before redirecting either gate.',
    '医疗组已出发。比较两处队伍，再选择疏导方案。',
  ],
  [
    'fileReport',
    'Incident report',
    '事件报告',
    'Check both flights’ wait times. Choose how to prepare for next time.',
    '核对两个航班的等候时间，再选择下次的预防措施。',
  ],
  [
    'turnDuty',
    'Turnaround duty',
    '过站任务',
    'This aircraft just arrived. Take its next flight to earn overtime and advance the contract.',
    '这架飞机刚到。接手下一航段可获得加班奖励并推进合约。',
  ],
  [
    'arrivalCall',
    'Arrivals request',
    '到达旅客求助',
    'Sending Mina helps arrivals sooner. Check whether your own gate needs her.',
    '派米娜接应能减少旅客等待。先看看本岗是否需要她。',
  ],
  [
    'surge',
    'Cabin hold',
    '客舱暂停登机',
    'Check the gate clock. Faster options can cost trust.',
    '先看关闸倒计时，再比较处理用时。求快可能影响信任。',
  ],
  [
    'relief',
    'Final wave',
    '最后一波',
    'Compare queues. Mina needs 10s to arrive, then saves 2s per check for 36s.',
    '比较队伍。米娜 10 秒后到达，在接下来的 36 秒里，每次核验快 2 秒。',
  ],
  [
    'flightList',
    'Passenger list',
    '旅客名单',
    'Open the list to check who’s flying.',
    '打开旅客名单，核对本班旅客。',
  ],
  [
    'firstScan',
    'First scan',
    '首次扫码',
    'Green means scanned. Aboard counts people inside the aircraft.',
    '绿灯表示扫码成功。进入客舱才计入已登机人数。',
  ],
  [
    'managers',
    'Assign managers',
    '分配主管',
    'Match the team’s needs to a manager’s skill.',
    '看看团队需求，再比较主管的专长。',
  ],
  [
    'recovery',
    'Queue recovery',
    '疏导队伍',
    'Compare the wait. Sending Mina leaves other teams without her.',
    '比较等待时间。派出米娜后，她暂时无法协助其他队。',
  ],
  [
    'international',
    'International teams',
    '国际航班团队',
    'Assign five managers. You handle ten travelers at the desk.',
    '安排五名主管负责各组，你在柜台接待 10 位旅客。',
  ],
  [
    'jetOpen',
    'Call the flight',
    '广播登机',
    'Call boarding when ready. Watch for direct requests and group alerts.',
    '准备好后广播登机。注意柜台求助和团队提醒。',
  ],
  [
    'radioOrder',
    'One microphone',
    '一个话筒',
    'One microphone, two requests. Hear Mina’s advice and choose who goes first.',
    '一个话筒，两件急事。看看米娜的建议，再决定先为谁广播。',
  ],
  [
    'desk',
    'First stop',
    '第一站',
    'Tap Desk. Follow Mina behind the counter.',
    '点「柜台」，跟米娜绕到柜台后方。',
  ],
  [
    'open',
    'Open boarding',
    '开始登机',
    'Both teams are ready. Call boarding and watch the reader.',
    '两组都已就绪。广播开始登机，留意扫码器。',
  ],
  [
    'cancel',
    'Cancellation',
    '航班取消',
    'Open the cancellation notice. All ten travelers need another way home.',
    '打开取消通知，为十位旅客另排行程。',
  ],
  [
    'case',
    'Passenger request',
    '旅客需求',
    'Tap the traveler to hear their request.',
    '点旅客名字，听听对方的需求。',
  ],
  [
    'seats',
    'Seat map',
    '座位图',
    'Open the seat map to see who can move without splitting the pair.',
    '打开座位图，看看谁能换座，让兄妹坐在一起。',
  ],
  [
    'seat',
    'Seat a pair',
    '安排邻座',
    'Lio can swap. Match the row numbers. A is the window. Which green seat works best?',
    '利奥愿意换座。数字相同就是同排，A 靠窗。哪个绿色空位更合适？',
  ],
  [
    'assistance',
    'Arrange help',
    '安排协助',
    'Call the right team now. The traveler will join the queue when help arrives.',
    '联系相应的工作人员。协助人员抵达后，旅客才能排队登机。',
  ],
  [
    'locate',
    'Missing traveler',
    '未到旅客',
    'Open their photo and read the last clue before you call or search.',
    '先看照片和最后一条线索，再决定广播还是去找人。',
  ],
  [
    'page',
    'Gate PA',
    '登机口广播',
    'Page them from the desk, or get cover to search. A reply is only a clue.',
    '可在柜台广播，也可请人代班再去找。回复只是线索，旅客还要登机。',
  ],
  [
    'cover',
    'Cover the queue',
    '请人代班',
    'Mina can supervise self-scanning while you search. You can also stay at the desk.',
    '让米娜照看自助登机队伍，你就能离岗找人。也可以留在柜台。',
  ],
  [
    'search',
    'Match a photo',
    '对照照片',
    'Mina has the gate. Walk close and tap a traveler who matches the photo and luggage.',
    '米娜在代班。对照照片和行李，走近后点选旅客。',
  ],
  [
    'found',
    'Return to gate',
    '引导返回',
    'You found them. Give directions, then watch for their scan and boarding.',
    '找到旅客了！指引他们返回，再确认扫码和登机。',
  ],
  [
    'request',
    'Desk call',
    '柜台呼叫',
    'Tap the desk call. The bar shows time left before self-service takes over.',
    '点开柜台请求。进度条走完后，旅客会改用自助机。',
  ],
  [
    'service',
    'Hand over',
    '交给旅客',
    'Compare the request with the booking before handing anything over.',
    '交给旅客前，先核对需求和预订信息。',
  ],
  [
    'translate',
    'Staff translator',
    '工作平板翻译',
    'Tap Translate. Use the passenger’s words to choose the right document.',
    '点「用工作平板翻译」，再按旅客的需求选择文件。',
  ],
  [
    'vip',
    'VIP requests',
    '贵宾需求',
    'Protect their privacy and keep boarding fair. Check the booking first.',
    '先看预订记录。既要保护隐私，也要公平安排登机。',
  ],
  [
    'instrument',
    'Traveling musicians',
    '巡演乐手',
    'Check the exact pickup point on the case tag. It can vary by flight.',
    '核对琴箱行李牌，每班的领取地点可能不同。',
  ],
  [
    'transfer',
    'Connections',
    '转机',
    'Add the wait and ride for each route. Which fits the time left?',
    '每条路线的等候时间加上车程，哪条赶得上转机？',
  ],
  [
    'express',
    'Express bag',
    '加急行李',
    'One tag only. Compare both times to find the bag that needs express and can make it.',
    '只有一张加急牌。比较两种用时，哪件行李只有加急才能赶上？',
  ],
  [
    'clearance',
    'All aboard',
    '全员登机',
    'Everyone’s aboard. Open the final list to check seats and bags before closing.',
    '全员已登机。关门前打开最终名单，核对座位和行李。',
  ],
  [
    'checkFlight',
    'Flight checks',
    '离港检查',
    'Compare the passenger list and baggage count with the flight record.',
    '对照航班记录，核对旅客名单和行李件数。',
  ],
  [
    'rampReady',
    'Ramp report',
    '机坪报告',
    'Check the ramp report. Wait for “Ramp ready”.',
    '核对地勤报告，等到显示“机坪就绪”。',
  ],
  [
    'cabinReady',
    'Crew clearance',
    '客舱放行',
    'Check the cabin message. Both crews must be ready.',
    '查看客舱消息，确认地勤和乘务组都已就绪。',
  ],
  [
    'reader',
    'Reader fault',
    '扫码器故障',
    'Call technical support. Wait for the reader test to clear before boarding.',
    '呼叫技术支持，等扫码器通过测试后再开始登机。',
  ],
  [
    'protectRide',
    'Onward ride',
    '后续接送',
    'A taxi costs credits. A call takes Mina away from the queue.',
    '发出租车券要花点数。请米娜打电话，她就暂时无法代班。',
  ],
  [
    'paperJam',
    'Reader stuck',
    '扫码器卡住了',
    'Reset and rescan for speed, or let Mina help while you work.',
    '自己重启再扫码更快。也可以交给米娜，腾出手来做别的事。',
  ],
  [
    'holdQueue',
    'Scanner stopped',
    '暂停扫码',
    'Read the reason. Weigh the traveler’s needs against the waiting queue.',
    '先看暂停原因，再权衡这位旅客和排队旅客的需求。',
  ],
  [
    'investigate',
    'Find a lead',
    '寻找线索',
    'Check for a phone number. Ask around and compare sightings with the photo.',
    '先看有没有电话。问问附近的人，再用照片核对目击线索。',
  ],
  [
    'dispatch',
    'Search team',
    '派人寻找',
    'Compare the clues and return times. You must stay at the desk while Mina searches.',
    '对照线索和往返时间。米娜去找人时，你要留守柜台。',
  ],
  [
    'hold',
    'Extra time',
    '申请延时',
    'One request. Weigh their chances against a later departure for everyone.',
    '只能申请一次。多等一会儿能让旅客赶上吗？也要考虑全机旅客。',
  ],
  [
    'office',
    'Airport office',
    '机场办公室',
    'Check the star rating. Use traveler reviews to decide which project would help most.',
    '查看机场星级和旅客评价，想想哪个项目最能解决问题。',
  ],
  [
    'interiors',
    'Gate interiors',
    '登机口装修',
    'Notice the facilities rating. Open Interiors to preview a gate before spending credits.',
    '留意设施评分。打开“装修”，花点数前可先预览登机口。',
  ],
  [
    'terms',
    'Contract terms',
    '合约条款',
    'Compare the guaranteed amount with the bonus for high grades. Choose your terms.',
    '比较保底收入和高评级奖金，再选择合约方案。',
  ],
  [
    'stamp',
    'Sign the offer',
    '盖章签约',
    'Check the tick beside your choice. Stamp to accept or decline without a penalty.',
    '核对打勾的方案。可以盖章签约，也可以拒绝，不会扣分。',
  ],
  [
    'expand',
    'Upgrade A1',
    '扩建 A1',
    'Check your credits after purchase. Expand now or choose Later to save them.',
    '先看扩建后的余额。可立即扩建，也可选“稍后”保留点数。',
  ],
  [
    'contract',
    'Sign a contract',
    '签约',
    'Compare the aircraft and route. Signing is free and keeps regular shifts available.',
    '先看机型和航线。签约免费，仍可选择普通班次。',
  ],
  [
    'operate',
    'Guest flights',
    '合作航班',
    'Contract signed. Choose the new flight or keep your regular shift.',
    '签约成功。可以执勤新航班，也能照常值班。',
  ],
  [
    'roster',
    'Live flights',
    '实时航班',
    'Tap the second gate to see who needs staff.',
    '点相邻登机口，看看哪边需要人手。',
  ],
  [
    'coordinate',
    'Staff cover',
    '人员调配',
    'Need to search on foot? You’ll need cover.',
    '离岗寻找旅客时，需要有人代班。',
  ],
  [
    'network',
    'Other stands',
    '其他机位',
    'Tap a stand to watch another crew. Your clock runs. Fees settle after duty.',
    '点机位查看其他团队的工作。倒计时继续，服务费在班后结算。',
  ],
  [
    'watchNeighbor',
    'Live camera',
    '实时镜头',
    'Watch the gate or walk over. Both clocks keep running.',
    '可查看实时镜头或步行前往。两个航班都会继续运行。',
  ],
  [
    'walkOut',
    'Exit',
    '离开柜台',
    'Ask for cover before leaving a live queue.',
    '队伍还在登机，离开前请同事代班。',
  ],
  [
    'walk',
    'Map',
    '地图',
    'Tap a stop to walk. The orange dot is you.',
    '橙色圆点是你的位置。点选地点即可步行前往。',
  ],
  [
    'manifest',
    'Manifest',
    '舱单',
    'Match every name to a seat. Closing keeps the flight on schedule.',
    '核对每个人的座位。关门后，飞机仍按计划离港。',
  ],
  [
    'departureView',
    'Departure',
    '离港',
    'Switch views or walk to the window. Fast-forward is optional.',
    '可以切换镜头或走到窗边，也可以快进。',
  ],
  [
    'claim',
    'Gifts',
    '礼物',
    'Open an earned gift for airport credits. Promotions are automatic.',
    '领取礼物可获机场点数，晋升会自动生效。',
  ],
  [
    'opening',
    'New gate',
    '新登机口',
    'Watch the crew, then explore your free gate.',
    '观看施工，再去参观免费解锁的登机口。',
  ],
  [
    'renew',
    'Renewal',
    '续约',
    'Renew to continue this route. A regular shift is always available.',
    '续约可继续执勤这条航线，也可以先选普通班次。',
  ],
  [
    'income',
    'Income',
    '收入',
    'Open the income breakdown to see what earned credits.',
    '展开收入明细，查看机场点数来源。',
  ],
  [
    'pour',
    'Café',
    '咖啡厅',
    'Match the order. Tap a drink, then stop the pour in the green zone.',
    '核对订单，点选饮料，在绿色区停止。',
  ],
  [
    'book',
    'Rebooking',
    '改签',
    'Check support needs before using scarce seats. Keep families together.',
    '先看协助需求，再分配有限座位。让家人同行。',
  ],
  [
    'delay',
    'Delay',
    '延误',
    'Passengers need the new time. Use the PA to tell them.',
    '旅客需要新的离港时间，请通过广播通知。',
  ],

  [
    'groups',
    'Group desk',
    '团队柜台',
    'Ten are at your desk. Give the other two parties a manager each. You approve support.',
    '你负责十位旅客。另两个团各需要一名负责人，特殊协助由你确认。',
  ],
  [
    'offload',
    'Return bags',
    '卸下行李',
    'Send the missing travelers’ tags to the ramp. Watch the belt reverse and wait for clearance.',
    '把未登机旅客的行李牌号发给地勤，观察行李卸载并等候放行。',
  ],
  [
    'tenant',
    'Choose a tenant',
    '选择商户',
    'One space. Compare rent on a quiet day and a busy one. Replacing a shop costs the full opening price.',
    '只有一个铺位。比较淡旺时段的租金，更换商户需支付全额开店费。',
  ],
  [
    'aerial',
    'Airport views',
    '机场视角',
    'Select a gate and switch views to see its entrance and stand.',
    '点选登机口，切换视角，看看入口和停机位。',
  ],
  [
    'fleet',
    'Aircraft collection',
    '飞机收藏室',
    'Drag to turn the model. Sign a new airline to add its aircraft.',
    '拖动查看机型。与新航司签约即可解锁它的飞机。',
  ],
  [
    'album',
    'Your album',
    '航班相册',
    'Open a flight to revisit its travelers. Check the daily and weekly goals to claim gifts.',
    '展开航班，回顾每位旅客的去向。完成每日和每周挑战可领礼物。',
  ],
  [
    'apology',
    'Repair trust',
    '重建信任',
    'Read what went wrong before replying. An apology helps. Good service earns back trust.',
    '先读懂旅客的意见，再回复。道歉后，还要靠之后的服务重建信任。',
  ],
  [
    'inaugural',
    'A new airline',
    '新航司',
    'Inspect the 20-seat offer at the new desk. Signing is free and regular shifts continue.',
    '在新柜台看看 20 座航班的邀约。签约免费，常规班次照旧。',
  ],
  [
    'tourGate',
    'Tour',
    '参观',
    'Tap a gate number to walk to its desk.',
    '点登机口编号，步行前往柜台。',
  ],
]

const descriptions = new Map(lessons.map((item) => [item[0], item]))
const clips = {
  flightList: 'teachList',
  open: 'teachOpen',
  seat: 'teachSeat',
  page: 'teachPage',
  manifest: 'teachClearance',
  transfer: 'teachTransfer',
  express: 'teachExpress',
  rampReady: 'teachRamp',
  cabinReady: 'teachCabin',
  reader: 'teachTech',
  checkFlight: 'teachFlight',
  investigate: 'teachCase',
  dispatch: 'teachDispatch',
  hold: 'teachHold',
  book: 'teachBook',
  office: 'teachOffice',
  roster: 'teachRoster',
  coordinate: 'teachCoordinate',
  watchNeighbor: 'teachWatchNeighbor',
  walk: 'teachWalk',
  claim: 'teachClaim',
  renew: 'teachRenew',
  pour: 'teachPour',
}
const prep = { tech: 'reader', ramp: 'rampReady', cabin: 'cabinReady' }

function complete(c, id) {
  if (!descriptions.has(id)) return
  ;(c.learned ??= {})[id] = true
  if (c.replay === id) delete c.replay
}

// Called before the game handles an action. Never award a lesson for merely
// putting a hint on the screen or for tapping an unrelated passenger.
export function markLesson(game, action, arg) {
  const { s } = game
  const { c } = s
  if (action === 'skipTip') return complete(c, arg)
  if (s.earlyNews && !s.earlyNews.first && (action === 'page' || action === 'delay'))
    complete(c, 'radioOrder')
  if (action === 'noGuide' || action === 'skipTraining') {
    delete c.replay
    return
  }
  let id = action
  switch (action) {
    case 'gala':
      if (arg !== 'cut') return
      break
    case 'early':
      if (arg === 'review') id = 'reviewClaim'
      else if (arg?.startsWith('count-')) id = 'receipt'
      else if (['brief', 'explain', 'refer', 'apology'].includes(arg)) id = 'explain'
      else if (arg !== 'check') return
      break
    case 'useGrant':
    case 'keepGrant':
      id = 'spending'
      break
    case 'incident':
      if (!arg) return
      id = s.result ? 'fileReport' : 'incident'
      break
    case 'arrivalCall':
      if (!['desk', 'mina'].includes(arg) || !s.arrivalCall || s.arrivalCall.choice) return
      break
    case 'surge':
      if (
        !['rapid', 'care', 'relief'].includes(arg) ||
        !s.surge?.current ||
        s.surge.current.choice ||
        (arg === 'relief' && !s.surge.relief)
      )
        return
      break
    case 'lens':
    case 'bay':
      id = 'aerial'
      break
    case 'model':
      id = 'fleet'
      break
    case 'prepare':
      if (s.dispatch?.repairAt) return
      id = prep[arg]
      break
    case 'case': {
      const kind = arg?.split('-')[0]
      id = kind === 'send' ? 'dispatch' : kind === 'hold' ? 'hold' : 'investigate'
      break
    }
    case 'handle':
      if (s.dispatch?.jam) return
      if (s.dispatch?.kind === 'seat' && arg === 'pass') return
      id = 'holdQueue'
      break
    case 'account':
      if (arg === 'works') id = 'interiors'
      break
    case 'stamp':
      complete(c, 'terms')
      complete(c, 'duration')
      complete(c, c.signed?.[arg] ? 'renew' : 'contract')
      break
    case 'person': {
      if (s.c.day === 1 && s.ps.some((p) => p.scannedAt != null)) complete(c, 'firstScan')
      const issue = s.ps[arg]?.issue
      if (!issue || s.stage !== 'boarding') return
      id = issue === 'missing' ? 'locate' : 'case'
      break
    }
    case 'groups':
      id = s.f.international ? 'international' : 'groups'
      break
    case 'open':
      id = s.f.international ? 'jetOpen' : s.f.kind === 'cancel' ? 'cancel' : 'open'
      break
    case 'desk':
      if (s.stage !== 'arrival') return
      break
    case 'assist':
    case 'medical':
      id = 'assistance'
      break
    case 'seat':
    case 'keep':
      if (game.panel !== 'seats') return
      id = 'seat'
      break
    case 'manifest':
      id = 'clearance'
      break
    case 'closegate':
      id = 'manifest'
      break
    case 'found':
      if (s.ps[arg]?.issue !== 'missing' || game.near !== Number(arg)) return
      complete(c, 'search')
      break
    case 'cover':
      if (!canSendMina(s)) return
      complete(c, 'page')
      break
    case 'operate':
      if (arg === 'quiet') return
      break
    case 'buy':
      if (arg !== 'gate') return
      id = 'expand'
      break
    case 'sign':
    case 'later':
      id = !arg ? 'expand' : c.signed?.[arg] ? 'renew' : 'contract'
      break
    case 'walkNeighbor':
    case 'visitGate':
      id = game.panel === 'map' ? 'walk' : 'watchNeighbor'
      break
    case 'watchNeighbor':
      if (arg?.startsWith('network-')) id = 'network'
      else if (arg) return
      break
  }
  complete(c, id)
}

// The compact preview is a read-only view of this flight's actual records.
// The full clickable list remains underneath, including booking references.
function previewManifest(s, sheet, note) {
  const labels = new Map(
    [...sheet.querySelectorAll('.entry[data-go^="person:"]')].map((el) => [
      Number(el.dataset.go.split(':')[1]),
      el.querySelector('b')?.textContent,
    ]),
  )
  if (s.ps.some((p) => !labels.get(p.id))) return
  const list = document.createElement('div')
  list.className = 'lessonRoster'
  for (const p of [...s.ps].sort((a, b) => a.seat.localeCompare(b.seat))) {
    const row = document.createElement('span')
    const seat = document.createElement('b')
    seat.textContent = p.seat
    row.append(seat, labels.get(p.id))
    list.append(row)
  }
  note.before(list)
}

// Place hints in normal flow. The hand belongs to the actual button, so
// clicking its fingertip and pressing the label reach the same action.
export function giveTip(game, hand, sound) {
  const { s, panel, opt } = game
  const { c } = s
  if (
    game.title ||
    game.takeoff ||
    game.construction != null ||
    s.watchNeighbor ||
    game.demo ||
    game.arrival ||
    (s.checkIn === 'waiting' && panel && panel !== 'staff')
  )
    return
  const hud = document.getElementById('hud')
  const sheet = document.querySelector('#sheet .scroll')
  let guide = hud.querySelector('.guide')
  const zone = panel ? sheet : hud
  if (!zone) return
  const l = (en, zh) => (opt.zh ? zh : en)
  const focus = (selector) => zone.querySelector(selector)
  const replay = c.replay
  const can = (id) => replay === id || (s.guided !== false && !c.learned?.[id])
  const selector = (key) => '[data-go="' + key + '"]:not(:disabled)'
  const current = game.panel === 'request' ? s.jobs?.find((j) => j.id === game.job) : null
  if (current?.status === 'served') complete(c, current.special || current.puzzle || 'service')
  // Legacy views also draw hands. Establish one focus for this render only.
  if (!panel && guide) {
    guide.querySelectorAll('.tapCue').forEach((el) => el.remove())
    guide.querySelector('.coached')?.classList.remove('coached')
  }
  if (['desk', 'ops', 'person', 'debrief', 'tasks'].includes(panel)) {
    sheet.querySelectorAll('.tapCue').forEach((el) => el.remove())
    sheet.closest('.panel')?.classList.add('guidedSheet')
  }
  if (panel === 'desk') sheet.querySelector('.demoDesk')?.remove()
  if (s.guided === false && !replay) return

  function cue(id, target, anchor, choices = false, copy = '') {
    if (!can(id) || !descriptions.has(id)) return false
    const node = typeof target === 'string' ? focus(target) : target
    if (!node || node.disabled) return false
    const spot = anchor ? focus(anchor) : node
    if (!spot) return false
    const text = copy || descriptions.get(id)[3 + Number(opt.zh)]
    const tipKey = 'tip-' + id
    const clip = clips[id]
    const heard = (opt.zh ? 'zh-' : 'en-') + clip
    // Speak at quiet moments only. The user can replay the voice line from
    // the speaker button even after the one-time introduction.
    if (
      sound &&
      opt.audio &&
      clip &&
      !c.heard?.[heard] &&
      ((id === 'roster' && !s.mentor) ||
        [
          'flightList',
          'open',
          'seat',
          'page',
          'rampReady',
          'cabinReady',
          'reader',
          'investigate',
          'dispatch',
          'checkFlight',
          'office',
        ].includes(id)) &&
      !game.speech &&
      !focus('[data-lesson]')
    ) {
      ;(c.heard ??= {})[heard] = true
      sound.announce(text, false, clip)
    }
    const skip = document.createElement('button')
    skip.type = 'button'
    skip.className = 'lessonDismiss'
    skip.textContent = l('Skip tip', '跳过提示')
    skip.dataset.go = 'skipTip:' + id
    if (choices) {
      spot.classList.add('lessonGroup')
      spot.setAttribute('aria-describedby', tipKey)
      // For a decision, point at the set of options, never a preferred answer.
    } else {
      node.classList.add('lessonAction')
      if (!node.querySelector('.tapCue')) node.insertAdjacentHTML('beforeend', hand)
    }
    // The HUD action is also its own caption. No extra floating rectangle
    // over the player's view, no dummy "Next" step.
    const cta =
      !panel &&
      (node.matches('.guide .cta')
        ? node
        : id === 'roster'
          ? guide?.querySelector('.cta[data-go="roster"]')
          : null)
    if (cta) {
      const sub = cta.querySelector('small')
      sub.className = 'tryLesson lessonInline'
      sub.textContent = text
      sub.id = tipKey
      cta.classList.add('coached')
      if (node !== cta) node.setAttribute('aria-describedby', tipKey)
      if (!guide.querySelector('.skipTips')) guide.prepend(skip)
      return true
    }
    const note = document.createElement('div')
    note.id = tipKey
    note.className = 'tryLesson lessonNote'
    const caption = document.createElement('span')
    caption.textContent = text
    if (choices) note.insertAdjacentHTML('afterbegin', hand)
    note.append(caption)
    if (!panel) {
      if (!guide && game.tour) {
        guide = document.createElement('div')
        guide.className = 'guide'
        hud.append(guide)
      }
      if (!guide) return false
      if (id === 'roster' && guide.querySelector('.cta')) {
        // One instruction even when A1 and A2 are both available.
        guide.querySelector('.cta').remove()
        guide.querySelector('.lessonSteps')?.remove()
      }
      if (id === 'search') {
        const detail = guide.querySelector('.liveBoard small')
        if (detail) {
          detail.textContent = text
          detail.classList.add('tryLesson', 'lessonInline')
          guide.prepend(skip)
          return true
        }
      }
      if (guide.querySelector('.cta')) guide.querySelector('.cta').classList.add('optionalAction')
      guide.prepend(note)
    } else {
      spot.before(note)
      if (id === 'open' || (id === 'rampReady' && s.c.day === 1)) {
        previewManifest(s, sheet, note)
      }
      // Read only on request. Auto-speaking on every render would interrupt
      // passenger dialogue and announcements as self-boarding progresses.
      if (sound && opt.audio && clip) {
        const speak = document.createElement('button')
        speak.type = 'button'
        speak.className = 'lessonListen'
        speak.setAttribute('aria-label', l('Read this tip aloud', '朗读提示'))
        speak.innerHTML =
          '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>'
        speak.addEventListener('click', () => sound.announce(text, false, clip))
        note.append(speak)
      }
    }
    if (!(id === 'international' && focus('[data-go="skipTeams"]'))) note.append(skip)
    if (!choices) node.setAttribute('aria-describedby', tipKey)
    return true
  }

  if (s.checkIn === 'waiting') {
    if (panel === 'staff' || !s.exploring) {
      const btn = focus(selector('clockIn'))
      if (btn && can('clockIn')) {
        btn.classList.add('lessonAction')
        if (!btn.querySelector('.tapCue')) btn.insertAdjacentHTML('beforeend', hand)
        const intro = focus('.crewWelcome b')
        if (intro) {
          intro.id = 'tip-clockIn'
          btn.setAttribute('aria-describedby', 'tip-clockIn')
        }
      }
    } else if (!game.walkingToStaff) cue('staff', selector('staff'))
    return
  }
  if (['awards', 'models'].includes(game.lookout)) return
  if (game.lookout) {
    const id = game.lookout === 'fleet' ? 'fleet' : 'aerial'
    if (can(id)) {
      guide = focus('.lookoutFoot')
      if (guide) cue(id, guide.lastElementChild, null, true)
    }
    return
  }
  if (game.tour) {
    if (game.opening && !cue('tourGate', selector('tourGate:new')))
      if (s.result?.unlocked === 'B1') cue('international', selector('inaugural'))
      else cue('inaugural', selector('inaugural'))
    return
  }
  if (!panel) {
    if (!guide || game.walkingToDesk) return
    const cta = guide.querySelector('.cta')
    const key = cta?.dataset.go.split(':')[0]
    const index = cta?.dataset.go.split(':')[1]
    if (!s.f.international && s.stage === 'arrival' && s.neighbor && cue('roster', '.rosterChip'))
      return
    if (key === 'incident') {
      cue(
        'incident',
        cta,
        null,
        false,
        l('Check the two affected flights.', '查看受影响的两个航班。'),
      )
      return
    }
    if (key === 'arrivalCall') {
      cue(
        'arrivalCall',
        cta,
        null,
        false,
        l('Check which arrivals need help.', '看看哪些到达旅客需要帮助。'),
      )
      return
    }
    if (key === 'surge') {
      if (!s.surge?.current?.choice)
        cue(
          'surge',
          cta,
          null,
          false,
          l('Open the crew call to see who’s waiting.', '点这里查看乘务组来电，确认谁在等候。'),
        )
      return
    }
    if (key === 'offload') {
      cue('offload', cta)
      return
    }
    if (s.offload?.started != null && !s.offload.cleared) return
    if (s.stage === 'closed' && !s.report && !s.skipping) {
      if (!cue('departureView', selector('departureView'))) cue('snap', selector('snap'))
      return
    }
    if (
      !s.ramp &&
      (replay === 'walkOut' || (s.cover && s.ps.some((p) => p.issue === 'missing'))) &&
      cue('walkOut', selector('walkOut'))
    )
      return
    if (key === 'groups' && s.groups?.rush && s.stage === 'boarding') {
      if (focus('[data-go="groups:focus-fault"]') && can('recovery') && !s.groups.dismissed)
        cue(
          'recovery',
          cta,
          null,
          false,
          l('Check the hold before the line grows.', '查看暂停原因，别让队伍越排越长。'),
        )
      else if (index === 'reserve' && !s.groups.dismissed)
        cue('relief', cta, null, false, l('Check who still needs help.', '看看哪队还需要支援。'))
    } else if (key === 'groups') cue(s.f.international ? 'international' : 'groups', cta)
    else if (key === 'desk' && s.dispatch?.blocked && s.dispatch.jam)
      cue(
        'paperJam',
        cta,
        null,
        false,
        l('Open the desk. A pass didn’t scan.', '有人没扫成功，打开柜台电脑。'),
      )
    else if (key === 'desk' && s.stage === 'arrival') {
      if (s.f.international)
        cue(
          'desk',
          cta,
          null,
          false,
          l('Open the computer to staff B1.', '打开电脑，为 B1 安排主管。'),
        )
      else cue('desk', cta)
    } else if (key === 'person') {
      if (s.earlyNews && !s.earlyNews.first && cue('radioOrder', cta)) return
      const id = s.ps[index]?.issue === 'missing' ? 'locate' : 'case'
      cue(id, cta)
    } else if (key === 'manifest') cue('clearance', cta)
    else if (key === 'cover') cue('cover', cta)
    else if (key === 'request') cue('request', cta)
    else if (key === 'ops' && s.delay && !s.updated) cue('delay', cta)
    else if (!key && s.cover && !s.pa && focus('.clue')) cue('search', '.clue', null, true)
    return
  }
  if (!sheet) return
  const action = (id, key = id, anchor) => cue(id, selector(key), anchor)
  const group = (id, target, anchor, copy) => cue(id, target, anchor, true, copy)
  switch (panel) {
    case 'ride':
      group('protectRide', '.rideChoices button:enabled', '.rideChoices')
      break
    case 'incident':
      group('incident', '.surgeOptions button', '.surgeOptions')
      break
    case 'arrivalCall':
      group('arrivalCall', '.surgeOptions button:enabled', '.surgeOptions')
      break
    case 'surge':
      group('surge', '.surgeOptions button', '.surgeOptions')
      break
    case 'roster':
      if (replay === 'network' && group('network', '.networkLeg', '.networkBoard')) break
      if (
        replay !== 'watchNeighbor' &&
        group('coordinate', '.supportChoice button', '.supportChoice')
      )
        break
      if (!action('watchNeighbor', 'watchNeighbor', '.rosterActions'))
        group('network', '.networkLeg', '.networkBoard')
      break
    case 'map':
      group('walk', '.terminalPlan button', '.terminalPlan')
      break
    case 'rewards':
      action('claim', focus('.openGift')?.dataset.go, '.giftList')
      break
    case 'shop':
      if (action('refit')) break
      group('tenant', '[data-go^="tenant:"]:enabled', '.leaseLead')
      break
    case 'groups': {
      if (!s.f.international) {
        const choice = focus('.teamChoice.teamCue button:enabled')
        if (!choice) break
        const id = choice.dataset.go.includes('assign-')
          ? 'assignPair'
          : choice.dataset.go.includes('priority-')
            ? 'priorityPair'
            : 'supportPair'
        if (group(id, choice, '.teamChoice.teamCue')) focus('.teamLesson p')?.remove()
        break
      }
      const tip = focus('.pxDesk .pxTip')
      if (focus('.lastWave')) {
        if (!s.groups.dismissed || replay === 'relief')
          group('relief', '.reserveGrid', '.reserveGrid')
        break
      }
      if (
        tip &&
        s.stage === 'arrival' &&
        s.groups.support &&
        s.groups.teams.every((t) => t.manager)
      ) {
        const next = focus('.jetAction [data-go="desk"]')
        if (next) {
          next.classList.add('lessonAction')
          next.insertAdjacentHTML('beforeend', hand)
          tip.id = 'tip-readyTeams'
          next.setAttribute('aria-describedby', tip.id)
        }
        break
      }
      const options = focus('.pxAction .pxManagers, .pxAction .pxPair')
      if (!options || !tip) break
      const id = focus('.pxFault') ? 'recovery' : 'managers'
      tip.id = 'tip-' + id
      tip.classList.add('tryLesson')
      options.setAttribute('aria-describedby', tip.id)
      options.classList.add('lessonGroup')
      // Keep the pointer within Mina's caption so no option is favoured.
      const caption = tip.querySelector('span') || tip
      caption.insertAdjacentHTML('afterbegin', hand)
      const clip = id === 'recovery' ? 'teachRush' : 'teachManager'
      const label = (opt.zh ? 'zh-' : 'en-') + clip
      if (
        sound &&
        opt.audio &&
        !c.heard?.[label] &&
        (id !== 'recovery' ||
          (s.groups.fault && !s.groups.fault.choice && s.groups.fault.kind !== 'transfer'))
      ) {
        ;(c.heard ??= {})[label] = true
        sound.announce(descriptions.get(id)[3 + Number(opt.zh)], false, clip)
      }
      break
    }
    case 'desk':
      if (s.dispatch?.blocked && s.dispatch.jam) {
        if (!s.dispatch.jam.choice) {
          if (s.dispatch.jam.reset)
            cue(
              'paperJam',
              selector('handle:retry'),
              null,
              false,
              l('Retry the same pass. Watch for green.', '重扫同一张登机牌，看看绿灯是否亮起。'),
            )
          else group('paperJam', '.laneRetry button:enabled', '.laneRetry')
        }
        break
      }
      if (action('flightList')) break
      if (s.groups && action(s.f.international ? 'international' : 'groups', 'groups')) break
      if (action('offload')) break
      if (s.stage === 'arrival') {
        if (s.dispatch?.repairAt || s.dispatch?.pending) break
        const next = focus('.dispatch [data-go^="prepare:"]:not(:disabled)')?.dataset.go
        if (next) action(prep[next.split(':')[1]], next)
        else
          action(s.f.international ? 'jetOpen' : s.f.kind === 'cancel' ? 'cancel' : 'open', 'open')
      } else if (!group('holdQueue', '[data-go^="handle:"]', '.dispatch') && !action('checkFlight'))
        action('manifest', 'closegate')
      break
    case 'help':
    case 'mentor':
      cue('tablet', '.pocketList summary', '.pocketList')
      break
    case 'early':
      if (action('early', 'early:check') || action('reviewClaim', 'early:review')) break
      if (group('receipt', '[data-go^="early:count-"]', '.draftChoices')) break
      group('explain', '.replyChoices button', '.replyChoices')
      break
    case 'grant':
      group('spending', '.spendOptions button', '.spendOptions')
      break
    case 'arcade':
      group('pickup', '[data-go^="pickup:"]', '.pickupChoices')
      break
    case 'guest':
      cue('guestReply', '[data-go^="guestReply:"]')
      break
    case 'ops':
      if (
        !action('delay') &&
        !action('preboard') &&
        !action('partyPA', 'partyPA:toggle') &&
        !action('rest')
      )
        action('voucher')
      break
    case 'person': {
      const p = s.ps[game.person]
      if (p?.issue === 'seats') action('seats')
      else if (p?.issue === 'missing') {
        if (focus('.radioCard')) {
          if (
            focus('[data-go="page:0"]') &&
            group(
              'radioOrder',
              '[data-go="page:0"]',
              '.radioCard',
              l('Compare the wait for news and the wait for Theo.', '想想谁更需要尽快收到消息。'),
            )
          )
            break
          break
        }
        if (action('found', 'found:' + p.id)) break
        if (
          group('dispatch', '[data-go^="case:send-"]', '.caseButtons:has([data-go^="case:send-"])')
        )
          break
        if (group('hold', '[data-go^="case:hold-"]', '.caseHold')) break
        if (group('investigate', '.caseButtons button:enabled', '.caseButtons')) break
        if (
          !action('page', 'page:' + p.id) &&
          !s.cover &&
          !s.cases?.dispatch &&
          !focus('[data-mina]')
        )
          action('cover')
      } else if (['assist', 'medical'].includes(p?.issue)) action('assistance', p.issue)
      break
    }
    case 'coverCheck':
      action('cover')
      break
    case 'seats':
      if (group('seat', '.seatmap .free', '.seatmap')) focus('.seatmap + .sub')?.remove()
      break
    case 'request':
      if (current?.status !== 'waiting') break
      if (current.special === 'translate' && current.interpretedAt == null) {
        action('translate', 'issue:interpret')
      } else if (current.special) {
        group(
          current.special,
          '.careChoices button',
          '.careChoices',
          current.special === 'translate'
            ? l('Match the document to the translated request.', '按翻译后的需求选择文件。')
            : '',
        )
      } else if (current.puzzle) {
        if (group(current.puzzle, '.routeCards button', '.routeCards'))
          focus('.quizPrompt')?.remove()
      } else {
        const prompt = focus('.match + .sub')
        if (group('service', '.papers button', '.papers', prompt?.textContent)) prompt?.remove()
      }
      break
    case 'cafe':
      group('pour', '.till button', '.till')
      break
    case 'rebook':
      group('book', '[data-go^="book:"]:not(:disabled)', '.rebook .persona')
      break
    case 'upgrade':
      action('expand', 'buy:gate')
      break
    case 'office':
      if (cue('staffFit', '[data-go^="staffFit:"]:enabled')) break
      if (cue('apology', '[data-go^="apology:"]')) break
      if (s.result && focus('.reviewMeter')) action('interiors', 'account:works', '.officeTabs')
      break
    case 'terms': {
      const offered = [...sheet.querySelectorAll('[data-go^="terms:"]')]
      if (offered.length && can('terms') && replay !== 'stamp') {
        const choices = document.createElement('div')
        choices.className = 'lessonTerms'
        offered[0].before(choices)
        choices.append(...offered)
        group('terms', offered[0], '.lessonTerms')
      } else if (!group('duration', '[data-go^="duration:"]', '.termChoices'))
        cue('stamp', '[data-go^="stamp:"]')
      break
    }
    case 'airlines':
    case 'debrief': {
      if (group('fileReport', '[data-go="incident:here"]', '.surgeOptions')) break
      if (replay === 'expand' && action('expand', 'buy:gate')) break
      if (replay === 'contract' && cue('contract', '[data-go^="sign:"]:enabled')) break
      if (s.result?.unlocked && action('opening')) break
      if (!c.inauguration && action('gala', 'gala:start')) break
      if (action('turnDuty')) break
      if (!c.club && action('clubVisit')) break
      if (!c.studio && action('studioVisit')) break
      const offer = focus('[data-go^="sign:"]:not(:disabled)')
      const contract = offer && (c.signed?.[offer.dataset.go.split(':')[1]] ? 'renew' : 'contract')
      if (replay === 'income' && cue('income', '.payout summary', '.payout')) break
      if (replay === 'office' && action('office')) break
      if (replay === 'expand' && action('expand', 'buy:gate')) break
      if (
        group(
          'contract',
          '.firstChoice [data-go="next"]',
          '.firstChoice',
          l(
            'Take the busy shift now or review the offer before signing.',
            '直接接高峰班，或先看合约条款再决定。',
          ),
        )
      )
        break
      if (replay === contract && offer && cue(contract, offer)) break
      if (replay === 'inaugural' && action('opening')) break
      if (cue('apology', '[data-go^="apology:"]')) break

      if (action('expand', 'buy:gate')) break
      if (offer && cue(contract, offer)) break
      if (cue('operate', '.contractLesson [data-go^="operate:"]')) break
      if (action('office') || action('album')) break
      if (!focus('.fieldLesson')) cue('income', '.payout summary', '.payout')
      break
    }
  }
}

// Notes and hands live inside the scrollable content, so they move with
// their targets. Bring a new action into view once, never fight a user who
// is scrolling to read the rest of the list as passengers move.
export function revealTeachingTarget(game, resized = false) {
  if (game.panel === 'debrief' && game.paying) {
    game.tipFocus = null
    return
  }
  const area = document.querySelector('#sheet .scroll')
  const target = area?.querySelector('.lessonAction,.lessonGroup')
  if (!target) {
    game.tipFocus = null
    return
  }
  const id = target.getAttribute('aria-describedby')
  const note = id && document.getElementById(id)
  const key = [
    game.panel,
    id,
    target.dataset.go,
    target.querySelector('[data-go]')?.dataset.go,
  ].join('/')
  if (!resized && key === game.tipFocus) return
  game.tipFocus = key
  const a = area.getBoundingClientRect()
  const t = target.getBoundingClientRect()
  const y0 = Math.min(t.top, note?.getBoundingClientRect().top ?? t.top)
  const height = t.bottom - y0
  if (height > a.height - 12) area.scrollTop += y0 - a.top - 6
  else if (y0 < a.top + 5) area.scrollTop -= a.top - y0 + 6
  else if (t.bottom > a.bottom - 6) area.scrollTop += t.bottom - a.bottom + 8
}
