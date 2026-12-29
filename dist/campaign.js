const missions = [
  null,
  {
    name: 'Cisza radiowa',
    brief: 'Zniszcz trzy radary i wróć na H.',
    limit: 45,
    sites: [
      [1690, 1280],
      [620, 1020],
      [1410, 520],
    ],
  },
  {
    name: 'Ostatni sygnał',
    brief: 'Zawiśnij w każdej z trzech zielonych stref i zabierz pilotów do bazy.',
    limit: 55,
    sites: [
      [680, 1390],
      [1800, 1020],
      [740, 550],
    ],
  },
  {
    name: 'Żelazny sztorm',
    brief: 'Wyłącz dwie stacje osłony, potem zniszcz czołg dowodzenia i wróć na H.',
    limit: 65,
    sites: [
      [900, 1100],
      [1760, 1090],
      [1300, 430],
    ],
  },
]
const reefs = [
  [930, 1420, 97],
  [1040, 850, 132],
  [1900, 790, 146],
  [480, 1630, 80],
  [2040, 470, 97],
  [860, 420, 122],
  [2180, 1690, 125],
  [370, 400, 132],
  [1990, 380, 145],
  [560, 1710, 108],
]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (t) => Math.max(0, Math.min(1, t)),
  ease = (t) => 1 - (1 - clamp(t)) ** 3
const nearest = (list) => list.reduce((a, b) => (!a || dist(p, b) < dist(p, a) ? b : a), null)
let loot = [],
  rescues = [],
  kills,
  damage,
  shake,
  altitude,
  finish,
  chain,
  chainTime,
  highest,
  savedStars = [0, 0, 0, 0],
  boss,
  repairing,
  missionTime
try {
  let data = JSON.parse(localStorage.getItem('kestrel.medals'))
  if (Array.isArray(data) && data.length === 4)
    savedStars = data.map((n) => Math.floor(clamp(+n / 3) * 3) || 0)
} catch {}
const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)
function refreshMenu() {
  $('sortie').textContent = savedStars[3]
    ? 'Wybierz misję'
    : fleet.region > 1
      ? 'Kontynuuj'
      : 'Rozpocznij misję'
}
function missionMap() {
  dialog(
    'map',
    'Operacje',
    missions
      .slice(1)
      .map(({ name, brief, limit }, i) => {
        let n = i + 1,
          locked = n > fleet.region
        return (
          '<button class="mission" data-id="' +
          n +
          '" ' +
          (locked ? 'disabled' : '') +
          '><span class="rank">' +
          icon(locked ? 'lock' : flightIcon[n], 26) +
          '</span><span><b>' +
          regionNames[n] +
          ' · ' +
          name +
          '</b><small>' +
          (locked
            ? 'Ukończ poprzednią misję'
            : brief + '<small class="manual">' + manualHint(n) + '</small>') +
          '</small></span><em>' +
          (locked ? '—' : stars(savedStars[n])) +
          '</em></button>'
        )
      })
      .join('') +
      '<small>' +
      icon('pad', 16) +
      ' Powrót　' +
      icon('clock', 16) +
      ' Czas　' +
      icon('armor', 16) +
      ' Straty ≤ 50%</small>',
    'WRÓĆ',
    menu,
  )
  $('back').hidden = true
  for (let button of document.querySelectorAll('.mission')) button.onclick = () => start(+button.dataset.id)
}
$('missions').onclick = missionMap
$('play').onclick = () => (savedStars[3] ? missionMap() : start(fleet.region))
function start(level) {
  if (!missions[level] || level > fleet.region) return
  region = level
  bases.splice(0, 3, ...missions[level].sites)
  prepareTerrain(level)
  let max = 100 + 35 * (fleet.armor - 1)
  p = {
    ...home,
    h: max,
    max,
    vx: 0,
    vy: 0,
    a: angle(home, { x: bases[0][0], y: bases[0][1] }) + pi / 2,
    fire: 0,
    reload: 0,
    gun: 0,
    bank: 0,
    rotor: 0,
  }
  shots = []
  fx = []
  time = score = flash = kills = damage = shake = altitude = chain = chainTime = highest = missionTime = 0
  units = []
  rescues = []
  loot = []
  boss = finish = null
  repairing = false
  function spawn(x, y, n, kind, r = false) {
    let h = n * (1 + (region - 1) * 0.39),
      u = { x, y, h, max: h, r, kind, fire: 1 }
    units.push(u)
    return u
  }
  bases.forEach(([x, y], i) => {
    if (region === 2) rescues.push({ x, y, progress: 0 })
    else if (region === 3 && i === 2) {
      boss = spawn(x, y, 530, null, true)
      boss.boss = true
      boss.fire = 1.5
    } else spawn(x, y, 170, null, true)
    for (let j = 0; j < (region === 1 ? i : region === 2 ? i + 1 : 2); j++) {
      let a = j * 2 + region
      spawn(x + 150 * Math.cos(a), y + 120 * Math.sin(a), 70)
    }
    spawn(x + 35, y + 74, 80, 'tank')
    for (let j = 0; j < 2 + region; j++) spawn(x - 110 + 72 * j, y - 100 + (j % 2) * 155, 24, 'troop')
  })
  mode = 'flight'
  pilot(false)
  sync()
  audio('lock')
  notify(
    region === 2
      ? 'Zawiśnij w kręgu'
      : region === 3
        ? 'Wyłącz obie stacje osłony'
        : matchMedia('(pointer:coarse)').matches
          ? 'Przeciągnij lub włącz AUTO'
          : 'WASD lub AUTO',
  )
  ttl = 4
}
function protectedBoss(u) {
  return u.boss && units.some((v) => v.r && !v.boss && v.h > 0)
}
function goals() {
  return region === 2
    ? rescues.filter((v) => v.progress < 1)
    : units.filter((u) => u.r && u.h > 0 && !protectedBoss(u))
}
function objective(list) {
  if (!list.length) return 'Wróć na lądowisko H'
  if (region === 2) return 'Uratuj pilotów   ' + (3 - list.length) + '/3'
  if (region === 3) return list[0].boss ? 'Zniszcz dowódcę' : 'Wyłącz osłonę   ' + (2 - list.length) + '/2'
  return 'Zniszcz radary   ' + (3 - list.length) + '/3'
}
function cash(n, x, y) {
  earn(n)
  score += n
  if (!reduced.matches) for (let i = 0; i < 3; i++) loot.push({ x, y, t: -i * 0.055, dx: (i - 1) * 34 })
  fx.push({ x, y: y - 32, vx: 0, vy: -48, t: 1.15, msg: '+' + n })
}
function end(win) {
  if (finish) return
  finish = { win, t: 0 }
  if (!win) {
    blast(p.x, p.y, 2)
    audio('boom')
  } else audio('clear')
  $('rocket').hidden = $('auto').hidden = $('tools').hidden = true
}
function report() {
  const manual = finish.win && !p.assisted
  const pilotBonus = manual && !manualTimes[region] ? 60 : 0
  const record = manual && recordFlight(region, missionTime)
  let win = finish.win,
    bonus = win ? 40 * region + pilotBonus : 0,
    m = missions[region],
    fast = missionTime <= m.limit,
    healthy = damage <= p.max / 2
  const oldTotal = medalsTotal()
  let medals = win ? 1 + Number(fast) + Number(healthy) : 0
  if (win) {
    earn(bonus)
    conquer(region)
    savedStars[region] = Math.max(medals, savedStars[region])
    try {
      localStorage.setItem('kestrel.medals', JSON.stringify(savedStars))
    } catch {}
  }
  let finale = win && region === 3
  let next = win ? region + 1 : region
  let awards = [
    icon('pad', 16) + ' Baza',
    icon('clock', 16) + ' ' + m.limit + ' s',
    icon('armor', 16) + ' ≤ 50%',
  ]
  let tiles = awards
    .map(
      (name, i) =>
        '<span class="' +
        ([win, win && fast, win && healthy][i] ? 'gold' : '') +
        '"><i>★</i>' +
        name +
        '</span>',
    )
    .join('')
  dialog(
    'end',
    finale ? 'Archipelag wolny' : win ? 'Misja wykonana' : 'Utrata maszyny',
    '<div class="eyebrow">0' +
      region +
      ' / ' +
      regionNames[region] +
      ' · ' +
      m.name +
      '</div><div class="awards">' +
      tiles +
      '</div>' +
      '<div class="stats"><span aria-label="Czas">' +
      icon('clock') +
      '<strong>' +
      Math.ceil(missionTime) +
      ' s</strong></span><span aria-label="Zniszczone cele">' +
      icon('target') +
      '<strong>' +
      kills +
      '</strong></span><span aria-label="Części">' +
      icon('parts') +
      '<strong id="reward">+' +
      (score + bonus) +
      '</strong></span></div>' +
      '<small>' +
      (finale
        ? 'Kampania ukończona · ' + savedStars.reduce((a, b) => a + b, 0) + '/9 odznak'
        : win
          ? icon('pad', 16) + ' +' + 40 * region + '　' + icon('fire', 16) + ' ×' + highest
          : 'Części zostają w hangarze.') +
      '</small>',
    finale ? 'WYBIERZ MISJĘ' : win ? 'DALEJ  ›  ' + regionNames[next].toUpperCase() : 'SPRÓBUJ PONOWNIE',
    () => (finale ? missionMap() : start(next)),
  )
  const unlock = Object.values(liveries).find((l) => l.stars > oldTotal && l.stars <= medalsTotal())
  const tip = document.createElement('div')
  tip.className = 'afterFlight'
  tip.textContent = unlock ? 'Nowy kolor · ' + unlock.name : '★ ' + medalsTotal() + '/9  ·  ' + progressHint()
  $('details').append(tip)
  if (win) {
    const line = document.createElement('small')
    line.textContent = pilotBonus
      ? 'Bez AUTO · +60 cz.'
      : record
        ? 'Nowy rekord! ' + manualHint(region)
        : 'Wyzwanie · ' + manualHint(region)
    $('details').append(line)
  }
  $('extra').hidden = false
  $('extra').innerHTML = icon('base') + ' Hangar · ' + badge() + '　' + icon('parts', 17) + ' ' + fleet.parts
  $('extra').onclick = () =>
    hangar(() => {
      $('extra').innerHTML =
        icon('base') + ' Hangar · ' + badge() + '　' + icon('parts', 17) + ' ' + fleet.parts
    })
  warmUp(fleet.region)
  let node = $('reward'),
    begin = performance.now()
  function count(now) {
    if (mode !== 'end' || !node.isConnected) return
    let q = reduced.matches ? 1 : clamp((now - begin) / 650)
    node.textContent = '+' + Math.round(ease(q) * (score + bonus))
    if (q < 1) requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
}
function burst(x, y, n) {
  for (let i = 0; i < n; i++) {
    let a = Math.random() * tau,
      v = Math.random() * 180
    fx.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      t: 0.18 + Math.random() * 0.42,
      s: n > 10 ? 15 : 5,
    })
  }
}
function blast(x, y, k) {
  shake = Math.max(shake, 6 * k)
  fx.push({ x, y, vx: 0, vy: 0, k, t: 0.65 })
  burst(x, y, Math.round(20 * k))
}
function hit(u, d) {
  if (u.h <= 0 || protectedBoss(u)) return
  u.h -= d
  u.impact = 0.12
  burst(u.x, u.y, 4)
  if (u.h > 0) return
  kills++
  chain = chainTime > 0 ? chain + 1 : 1
  chainTime = 2.8
  highest = Math.max(highest, chain)
  let n = region * (u.r ? 18 : u.kind === 'troop' ? 3 : 8) + Math.min(4, chain - 1)
  cash(n, u.x, u.y)
  blast(u.x, u.y, u.boss ? 2.3 : u.r ? 1.5 : u.kind === 'troop' ? 0.45 : 0.9)
  audio('boom')
  if (u.r) {
    audio('lock')
    notify(
      !goals().length
        ? 'Cel wykonany! Wróć na H'
        : region === 1
          ? 'Radar zniszczony'
          : protectedBoss(boss)
            ? 'Stacja wyłączona'
            : 'Osłona wyłączona! Atakuj dowódcę',
    )
  }
}
function launch() {
  if (mode !== 'flight' || finish || p.reload > 0) return
  let u = nearest(units.filter((u) => u.h > 0 && !protectedBoss(u) && dist(p, u) < 410))
  if (!u) {
    notify('Brak celu w zasięgu')
    return
  }
  p.reload = 3
  audio('launch')
  shots.push({ x: p.x, y: p.y, u, t: 2 })
}
$('rocket').onclick = launch
function enemies(dt, live) {
  for (let u of live) {
    if (u.impact > 0) u.impact -= dt
    if (u.h <= 0 || (u.r && !u.boss)) continue
    if (u.kind) patrol(u, dt)
    if (protectedBoss(u) || dist(p, u) > (u.boss ? 460 : 365)) continue
    u.fire -= dt
    if (u.boss && u.fire <= 0.85 && u.aim === undefined) {
      u.aim = angle(u, p)
      audio('lock')
    }
    if (u.fire > 0) continue
    let a = u.aim ?? angle(u, p)
    u.aim = undefined
    u.fire = u.boss ? 1.85 : (u.kind === 'troop' ? 2.4 : 1.55) / (0.9 + 0.1 * region)
    for (let offset of u.boss ? [-0.36, -0.18, 0, 0.18, 0.36] : [0]) {
      const v = u.boss ? 255 : 195
      shots.push({
        x: u.x,
        y: u.y,
        vx: Math.cos(a + offset) * v,
        vy: Math.sin(a + offset) * v,
        t: 2.5,
        d: u.boss ? 24 : (u.kind === 'troop' ? 3 : 8) * (1 + (region - 1) * 0.65),
      })
    }
  }
}
function projectiles(dt, live) {
  for (let b of shots) {
    b.t -= dt
    if (b.u) {
      let a = angle(b, b.u)
      fx.push({ x: b.x, y: b.y, t: 0.38, vx: 0, vy: -15, smoke: true })
      b.x += dt * 590 * Math.cos(a)
      b.y += dt * 590 * Math.sin(a)
      b.a = a
      burst(b.x, b.y, 1)
      if (dist(b, b.u) < 21) {
        b.t = 0
        blast(b.x, b.y, 1)
        audio('boom')
        for (let u of live) if (dist(b, u) < 111) hit(u, 85 + 45 * (fleet.rocket - 1))
      }
    } else {
      b.x += dt * b.vx
      b.y += dt * b.vy
      if (dist(p, b) < 22) {
        b.t = 0
        p.h -= b.d
        damage += b.d
        flash = 0.22
        shake = 5
        burst(p.x, p.y, 8)
      }
    }
  }
  shots = shots.filter((b) => b.t > 0)
}
function update(dt) {
  time += dt
  ttl -= dt
  for (let coin of loot) coin.t += dt
  loot = loot.filter((coin) => coin.t < 0.84)
  flash -= dt
  chainTime -= dt
  shake *= Math.exp(-dt * 9)
  for (let f of fx) {
    f.x += dt * f.vx
    f.y += dt * f.vy
    f.t -= dt
    if (f.s) {
      f.vx *= 0.956
      f.vy *= 0.956
    }
  }
  fx = fx.filter((f) => f.t > 0)
  if (finish) {
    finish.t += dt
    if (finish.win) {
      p.x += (home.x - p.x) * dt * 6
      p.y += (home.y - p.y) * dt * 6
    }
    altitude = 1 - ease(finish.t)
    p.rotor += dt * 24 * altitude
    if (finish.t >= 1.05) report()
    return
  }
  missionTime += dt
  altitude = ease(time / 1.1)
  p.rotor += dt * 24 * altitude
  p.reload -= dt
  p.fire -= dt
  p.gun -= dt
  let live = units.filter((u) => u.h > 0),
    goal = nearest(goals()) || home,
    target = nearest(live.filter((u) => !protectedBoss(u))),
    range = target ? dist(p, target) : Infinity
  let x = (keys.KeyD || keys.ArrowRight || 0) - (keys.KeyA || keys.ArrowLeft || 0) + (stick?.a || 0) / 48,
    y = (keys.KeyS || keys.ArrowDown || 0) - (keys.KeyW || keys.ArrowUp || 0) + (stick?.b || 0) / 48
  if (x || y) pilot(false)
  if (auto) {
    let a = angle(p, goal),
      distance = dist(p, goal),
      rescue = goal.progress !== undefined
    if (goal !== home && !rescue && distance < 215) a += distance < 170 ? 2 : 1.3
    let v = rescue || goal === home ? clamp(distance / 100) : 1
    x = Math.cos(a) * v
    y = Math.sin(a) * v
    if (range < 350) launch()
  }
  let l = Math.max(1, Math.hypot(x, y)),
    speed = (245 * altitude) / l
  p.vx += (x * speed - p.vx) * dt * 6
  p.vy += (y * speed - p.vy) * dt * 6
  p.x = Math.max(150, Math.min(2450, p.x + p.vx * dt))
  p.y = Math.max(155, Math.min(2045, p.y + p.vy * dt))
  let a = range < 300 ? angle(p, target) + pi / 2 : x || y ? Math.atan2(y, x) + pi / 2 : p.a
  let turn = Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a))
  p.bank += (Math.sin(turn) - p.bank) * dt * 9
  p.a += turn * dt * 12
  if (range < 300 && p.fire <= 0) {
    p.fire = 0.145
    p.gun = 0.08
    p.aim = target
    if (time > (p.sound || 0)) {
      audio('gun')
      p.sound = time + 0.38
    }
    hit(target, 9 + 4 * (fleet.gun - 1))
  }
  enemies(dt, live)
  projectiles(dt, live)
  if (p.h <= 0) {
    end(false)
    return
  }
  for (let r of rescues)
    if (r.progress < 1 && dist(p, r) < 90) {
      r.progress = clamp(r.progress + dt / 1.6)
      if (r.progress === 1) {
        fx.push({ x: r.x - 54, y: r.y + 24, t: 0.68, vx: 0, vy: 0, winch: true })
        cash(28, r.x, r.y)
        audio('lock')
        notify(goals().length ? 'Pilot na pokładzie' : 'Załoga uratowana! Wróć na H')
      }
    }
  let atBase = dist(p, home) < 75
  repairing = atBase && p.h < p.max
  if (atBase) {
    p.h = Math.min(p.max, p.h + dt * 35)
    if (goal === home) end(true)
  }
}
