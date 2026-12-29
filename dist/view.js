const mint = '#63ffd2',
  sea = ['', '#107b93', '#0f8b8b', '#245777']
function decorateMap(level) {
  for (let [x, y] of [[home.x, home.y], ...bases]) {
    local(x, y, 0, () => {
      for (let side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          rect(125 * side - 3, -82 + j * 46, 6, 26, '#d7cba0')
          rect(125 * side - 3, -82 + j * 46, 6, 7, '#3d4c48')
        }
        for (let j = 0; j < 4; j++) rect(-96 + j * 55, side * 82, 25, 2, '#efe8c39c')
      }
      for (let j = 0; j < 4; j++) {
        rect(-108 + j * 13, -83, 9, 26, '#596460')
        rect(-108 + j * 13, -80, 9, 2, '#d4d7b6')
      }
      for (let j = 0; j < 3; j++) {
        block(65 + j * 12, -20, 11, 11, 8, '#ce914f')
        rect(68 + j * 12, -26, 2, 9, '#805d38')
      }
      if (level === 3 && x !== home.x)
        for (let side of [-1, 1]) {
          for (let i = -2; i <= 2; i++) block(145 * side - 7, i * 37, 16, 34, 14, '#819298')
          for (let i of [-1, 1]) block(145 * side - 14, i * 106, 28, 30, 27, '#445868')
        }
    })
  }
  for (let i = 0; i < 800; i++) {
    let x = rand() * 2600,
      y = rand() * 2200
    if ([...bases, [home.x, home.y]].some(([a, b]) => Math.hypot(a - x, b - y) < 410)) continue
    rect(x, y, rand() * 24 + 3, 1.5, '#c7ffff4d')
  }
}
function fortress(u) {
  let { x, y } = u,
    shield = protectedBoss(u)
  local(x, y, 0, () => {
    oval(-8, 10, 75, '#1b243975', 53)
    for (let s of [-1, 1]) {
      rect(s * 48 - 14, -52, 28, 108, '#1c2430')
      for (let i = -5; i <= 5; i++) rect(s * 48 - 12, i * 9, 24, 5, '#46525a')
      rect(s * 44 - 10, -38, 20, 76, '#ad3f22')
      rect(s * 44 - 8, -34, 16, 21, '#e77836')
      for (let j = 0; j < 3; j++) rect(s * 44 - 6, 9 + j * 7, 12, 4, '#291e1a')
    }
    block(-35, -29, 70, 78, 13, '#6d3525')
    local(0, 0, u.aim ?? angle(u, p), () => {
      for (let i of [-17, 0, 17]) {
        rect(4, i - 5, 67, 10, '#1a2631')
        rect(14, i - 4, 52, 3, '#778695')
        rect(60, i - 7, 17, 14, '#212a2d')
        rect(73, i - 7, 3, 14, '#ffb341')
      }
      poly('#481f21', -34, -31, 23, -31, 36, -12, 32, 28, -32, 31)
      poly('#ce502b', -31, -31, 18, -31, 31, -10, 28, 22, -31, 25)
      rect(-24, -18, 28, 30, '#802c23')
      for (let i = 0; i < 4; i++) rect(-21, -14 + i * 6, 20, 3, '#ff9839')
      oval(16, -3, 8, '#441d14')
      oval(16, -3, 5, '#ffe686')
    })
    if (shield) {
      oval(0, 0, 92, '#43d8ff4c')
      ring(0, 0, 92, '#98eeff', 4)
      label('OSŁONA', 0, -110, 16, 'white')
    } else {
      gauge(0, -83, 140, u.h / u.max, false)
      if (u.aim !== undefined)
        for (let offset of [-0.36, -0.18, 0, 0.18, 0.36])
          local(0, 0, u.aim + offset, () => {
            rect(72, -2, 395, 4, '#ff281976')
            rect(72, -1, 395, 2, '#ffe3bd')
          })
    }
  })
}
function beacon(r) {
  if (r.progress === 1) return
  local(r.x, r.y, 0, () => {
    let pulse = (1 + Math.sin(time * 4)) * 0.5
    oval(0, 0, 90, '#0eba8642')
    ring(0, 0, 90, mint, 3)
    ring(0, 0, 70 + pulse * 16, '#a1ffe280', 2)
    for (let i = 0; i < 5; i++) {
      let q = (time * 0.67 + i * 0.2) % 1
      c.globalAlpha = (1 - q) * 0.86
      oval(-34 - q * 35, -q * 100, 10 + q * 25, mint)
    }
    c.globalAlpha = 1
    local(-54, 24, 0, () => {
      oval(0, 3, 15, '#2d4439')
      rect(-10, -8, 20, 20, '#f28a2e')
      local(6, -6, -1.4 + pulse * 0.69, () => rect(0, -3, 21, 6, '#ffd168'))
      oval(0, -10, 10, '#fffada')
      rect(-7, -12, 14, 7, '#1e404e')
    })
    c.strokeStyle = mint
    c.lineWidth = 7
    c.beginPath()
    c.arc(0, 0, 80, -pi / 2, -pi / 2 + tau * r.progress)
    c.stroke()
    plate(-47, -125, 94, 25)
    label(r.progress ? 'Odbiór ' + Math.floor(100 * r.progress) + '%' : 'RATUNEK', 0, -112, 13, mint)
    if (dist(p, r) < 90) {
      c.strokeStyle = '#ffedb7'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(-54, 24)
      c.lineTo(p.x - r.x, p.y - r.y)
      c.stroke()
    }
  })
}
function drawEffects() {
  for (let f of fx) {
    if (f.smoke) {
      let q = clamp(f.t / 0.38)
      c.globalAlpha = q * q * 0.72
      oval(f.x, f.y, 4 + 10 * (1 - q), '#f8f2d5')
    } else if (f.winch) {
      let q = ease(1 - f.t / 0.68)
      local(f.x + (p.x - f.x) * q, f.y + (p.y - f.y) * q, -0.3, () => {
        c.scale(1 + q * 0.4, 1 + q * 0.4)
        rect(-9, -7, 18, 18, '#ff912a')
        oval(0, -6, 9, 'white')
        rect(-6, -9, 12, 6, '#153f56')
      })
    } else if (f.msg) {
      c.globalAlpha = clamp(f.t * 3)
      plate(f.x - 23, f.y - 14, 46, 26, '#071a29cc')
      label(f.msg, f.x, f.y, 18, yellow)
    } else if (f.k) {
      let q = 1 - f.t / 0.65,
        r = ease(q) * 65 * f.k
      c.globalAlpha = (1 - q) ** 2
      ring(f.x, f.y, r * 1.6, '#ffebb0', 6)
      let halo = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, Math.max(0.1, r))
      halo.addColorStop(0, '#ffffe2')
      halo.addColorStop(0.38, '#ffb72c')
      halo.addColorStop(1, '#ff460000')
      oval(f.x, f.y, r, halo)
    } else {
      c.globalAlpha = clamp(f.t * 5)
      oval(f.x, f.y, f.s * clamp(f.t * 6), f.t > 0.4 ? '#fff690' : f.t > 0.21 ? '#ff7a0a' : '#414041')
    }
    c.globalAlpha = 1
  }
}
function world(goal) {
  const hw = Math.ceil(W / (2 * Z)) + 12,
    hh = Math.ceil(H / (2 * Z)) + 12
  const left = Math.max(0, Math.floor(p.x) - hw),
    top = Math.max(0, Math.floor(p.y) - hh)
  const width = Math.min(map.width - left, 2 * hw),
    height = Math.min(map.height - top, 2 * hh)
  c.drawImage(map, left, top, width, height, left, top, width, height)
  for (let [x, y] of [[home.x, home.y], ...bases]) {
    for (let j = 0; j < 4; j++) {
      let a = (j * pi) / 2,
        dx = 111 * Math.cos(a) - 76 * Math.sin(a),
        dy = 76 * Math.cos(a) + 111 * Math.sin(a)
      let glow = (1 + Math.sin(time * 5 + j)) * 0.5
      oval(x + dx, y + dy, 4 + glow * 6, '#ffe7a539')
      oval(x + dx, y + dy, 2.7, '#ffea9c')
    }
  }
  for (let i = 0; i < 430; i++) {
    let x = (i * 383) % 2600,
      y = (i * 127) % 2200
    if (Math.abs(x - p.x) > W / Z / 2 + 80 || Math.abs(y - p.y) > H / Z / 2 + 80) continue
    let a = (Math.sin(time * 2 + i) + 1) * 0.14
    rect(x + Math.sin(time + i) * 6, y, 10, 2, 'rgba(255,255,255,' + a + ')')
  }
  if (goal === home || repairing) {
    ring(home.x, home.y, 64 + 6 * Math.sin(time * 4), mint, 4)
    plate(home.x - 52, home.y - 112, 104, 25)
    label(repairing ? 'NAPRAWA' : 'LĄDOWISKO', home.x, home.y - 99, 14, mint)
  }
  for (let r of rescues) beacon(r)
  for (let u of units) {
    if (Math.abs(p.x - u.x) > W / Z / 2 + 170 || Math.abs(p.y - u.y) > H / Z / 2 + 170) continue
    enemy(u)
    if (u.impact > 0 && u.h > 0) oval(u.x, u.y, 25, '#ffe49055')
    if (u.h <= 0 && u.r)
      for (let i = 0; i < 7; i++) {
        let q = (time * 0.48 + i / 7) % 1
        c.globalAlpha = (1 - q) * 0.67
        oval(u.x + q * 47, u.y - 110 * q, 12 + q * 25, '#242638')
        c.globalAlpha = 1
      }
  }
  if (goal.r)
    local(goal.x, goal.y, time * 0.55, () => {
      c.lineWidth = 3
      c.strokeStyle = yellow
      for (let j = 0; j < 4; j++) {
        c.rotate(pi / 2)
        c.beginPath()
        c.arc(0, 0, goal.boss ? 85 : 55, 0, 0.66)
        c.stroke()
      }
    })
  for (let b of shots)
    local(b.x, b.y, b.a ?? Math.atan2(b.vy, b.vx), () => {
      if (b.u) {
        poly('#ff9b27', -45, 0, -6, -5, -6, 5)
        rect(-10, -4, 18, 8, '#f7f5de')
        rect(4, -4, 5, 8, '#ea4724')
      } else {
        poly('#ff4a1db3', -23, 0, 0, -6, 0, 6)
        oval(0, 0, 9, '#9b1214')
        oval(0, 0, 7, '#ff5626')
        oval(0, 0, 4, '#fffada')
      }
    })
  if (p.gun > 0 && !finish)
    local(p.x, p.y, angle(p, p.aim), () => {
      let d = dist(p, p.aim)
      rect(0, -3, d, 6, '#ff96217a')
      rect(0, -1, d, 2, '#fff5b0')
      oval(46, 0, 7, '#fff4ae')
    })
  if (!finish || finish.win) {
    for (let i = 0; i < 2; i++) {
      let q = (time * 1.6 + i * 0.5) % 1
      c.globalAlpha = altitude * (1 - q) * 0.32
      ring(p.x, p.y + 23, 45 + 50 * ease(q), '#fff', 2)
    }
    c.globalAlpha = 1
    heli(p.x, p.y, p.a)
    if (!finish) {
      gauge(p.x, p.y + 83, 88, p.h / p.max, true)
      label(Math.ceil(p.h), p.x, p.y + 88, 11, '#081f2f')
    }
  }
  drawEffects()
}
const radar = document.createElement('canvas')
radar.width = radar.height = 250
let radarLevel = 0
function minimap(list) {
  if (radarLevel !== region) {
    radar.getContext('2d').drawImage(map, 100, 0, 2400, 2200, 0, 0, 250, 250)
    radarLevel = region
  }
  let R = W < 600 ? 44 : H < 500 ? 45 : 62
  local(W - R - 15, 68 + R, 0, () => {
    oval(0, 0, R + 4, '#102632')
    ring(0, 0, R + 2, yellow)
    c.save()
    c.beginPath()
    c.arc(0, 0, R, 0, tau)
    c.clip()
    c.drawImage(radar, -R, -R, 2 * R, 2 * R)
    let xx = (x) => ((x - 1300) * R) / 1200,
      yy = (y) => ((y - 1100) * R) / 1100
    for (let u of units) if (u.h > 0) oval(xx(u.x), yy(u.y), 1.9, '#a5211a')
    for (let u of list) {
      oval(xx(u.x), yy(u.y), 5, '#132f3d')
      oval(xx(u.x), yy(u.y), 3.7, region === 2 ? mint : yellow)
    }
    label('H', xx(home.x), yy(home.y), 12, 'white')
    c.restore()
    let m = Math.max(1, Math.hypot(xx(p.x), yy(p.y)) / (R - 5))
    local(xx(p.x) / m, yy(p.y) / m, p.a, () => {
      oval(0, 0, 8, '#0e2038aa')
      poly('#fff', 0, -8, -6, 6, 0, 4, 6, 6)
    })
  })
}
function flyLoot() {
  for (let coin of loot) {
    if (coin.t < 0) continue
    let q = clamp(coin.t / 0.84),
      w = 1 - Math.cos((q * pi) / 2)
    let x = (W / 2 + (coin.x - p.x) * Z + coin.dx * ease(q * 3)) * (1 - w) + (Math.min(W - 115, 223) - 50) * w
    let y = (H / 2 + (coin.y - p.y) * Z) * (1 - w) + 34 * w - Math.sin(q * pi) * 65
    local(x, y, q * 4, () => {
      poly('#ffbe20', -6, 0, -3, -5, 3, -5, 6, 0, 3, 5, -3, 5)
      oval(0, 0, 2.6, '#644316')
      rect(-3, -5, 6, 1.5, 'white')
    })
  }
}
let prevGoal = '',
  goalAt = 0,
  prevChain = 0,
  chainAt = 0,
  prevParts = 0,
  partsAt = 0
function pop(at) {
  if (reduced.matches) return 1
  const q = clamp((time - at) / 0.42)
  return 1 + 0.34 * Math.sin(q * pi) * (1 - q)
}
function hud(list, goal) {
  const title = objective(list)
  if (prevGoal !== title) {
    prevGoal = title
    goalAt = time
  }
  if (prevChain !== chain) {
    prevChain = chain
    chainAt = time
  }
  if (prevParts !== fleet.parts) {
    prevParts = fleet.parts
    partsAt = time
  }

  let a = angle(p, goal),
    d = Math.min(145, H * 0.25, W * 0.31) + (reduced.matches ? 0 : 4 * Math.sin(time * 5))
  if (dist(p, goal) * Z > d + 40)
    local(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d, a, () => {
      poly('#17272a', 19, 0, -10, -14, -6, 0, -10, 14)
      poly(goal === home || region === 2 ? mint : yellow, 14, 0, -6, -10, -2, 0, -6, 10)
    })
  let card = Math.min(W - 115, 223)
  plate(12, 12, card, 62)
  let current = goal === home ? 'pad' : goal.boss ? 'target' : flightIcon[region]
  let color = goal === home || region === 2 ? mint : yellow
  glyph(current, 37, 43, 26 * pop(goalAt), color)
  label(regionNames[region].toUpperCase(), 60, 31, 12, color, 'left')
  glyph('parts', card - 50, 31, 15 * pop(partsAt), yellow)
  label(fleet.parts, card - 38, 31, 13, yellow, 'left')
  label(title, 60, 55, Math.min(15, (card - 50) / 10.5), 'white', 'left')
  for (let i = 0; i < 3; i++) {
    let step = region === 3 ? units.filter((u) => u.r && u.h <= 0).length : 3 - list.length
    rect(16 + (i * (card - 6)) / 3, 71, (card - 10) / 3, 3, i < step ? mint : '#355566')
  }
  minimap(list)
  flyLoot()
  if (H > 480) {
    let seconds = Math.ceil(missionTime),
      remain = missions[region].limit - seconds
    plate(12, 82, 102, 29)
    glyph('clock', 29, 96, 16, yellow)
    label(
      '    ' + seconds + ' / ' + missions[region].limit + ' s',
      63,
      97,
      13,
      remain < 0 ? '#99acb4' : yellow,
    )
  }
  if (chain > 1 && chainTime > 0) {
    let y = H > 480 ? 118 : 82
    plate(12, y, 84, 32)
    glyph('fire', 32, y + 15, 19 * pop(chainAt), '#ff9627')
    label('×' + chain, 66, y + 15, 16 * pop(chainAt), yellow)
    rect(16, y + 28, (76 * chainTime) / 2.8, 3, yellow)
  }
  if (stick || matchMedia('(pointer:coarse)').matches) {
    let { x, y, a, b } = stick || { x: W * 0.24, y: H - 110, a: 0, b: 0 },
      l = Math.max(1, Math.hypot(a, b) / 48)
    oval(x, y, 54, '#ffffff30')
    ring(x, y, 54, '#ffffff99')
    oval(x + a / l, y + b / l, 23, '#ffffffaa')
  }
  let y = H - (W < 600 ? 22 : 31)
  let picking = rescues.find((r) => r.progress < 1 && dist(p, r) < 90)
  const info = picking
    ? 'Zawiśnij · ' + Math.floor(100 * picking.progress) + '%'
    : repairing
      ? 'Naprawa'
      : ttl > 0
        ? tip
        : ''
  if (info) {
    let w = Math.min(W - 12, Math.max(145, info.length * 8.6 + 48))
    plate(W / 2 - w / 2, y - 17, w, 34)
    glyph(picking ? 'rescue' : repairing ? 'wrench' : current, W / 2 - w / 2 + 20, y, 17, color)
    label(info, W / 2 + 12, y, W < 360 ? 12 : 14, yellow)
  } else {
    plate(W / 2 - 110, y - 17, 220, 34)
    label(badge(), W / 2 - 78, y, 13, yellow)
    for (let [i, k] of ['gun', 'armor', 'rocket'].entries()) {
      glyph(k, W / 2 - 35 + i * 51, y, 19, '#9bdeed')
      label(fleet[k], W / 2 - 15 + i * 51, y, 15)
    }
  }
  if (time < 2.6 && !reduced.matches && H > 440) {
    let q = ease(time / 0.55),
      out = clamp((time - 2.1) / 0.5) ** 2
    let top = Math.max(130, H * 0.26) + 16 * (1 - q) - out * 15
    c.globalAlpha = q * (1 - out)
    let width = Math.min(W - 24, 370)
    plate((W - width) / 2, top, width, 70)
    label('MISJA  0' + region + '   /   ' + regionNames[region].toUpperCase(), W / 2, top + 19, 13, yellow)
    label(missions[region].name.toUpperCase(), W / 2, top + 45, 23)
    c.globalAlpha = 1
  }
  let ammo = p.reload > 0 ? p.reload.toFixed(1) + ' s' : '✓'
  if ($('ammo').textContent !== ammo) {
    $('ammo').textContent = ammo
    $('rocket').classList.toggle('ready', p.reload <= 0)
    $('rocket').style.setProperty('--charge', clamp(1 - p.reload / 3) * 100 + '%')
  }
}
function draw() {
  let list = goals(),
    goal = nearest(list) || home
  rect(0, 0, W, H, sea[region])
  let movement = reduced.matches ? 0 : 1,
    offset = movement * shake
  let zoom = Z * (1 + movement * 0.24 * (1 - altitude))
  c.save()
  c.translate(W / 2 + offset * Math.sin(time * 71), H / 2 + offset * Math.sin(time * 97))
  c.scale(zoom, zoom)
  c.translate(-p.x, -p.y)
  world(goal)
  c.restore()
  if (!finish && (p.h < 0.3 * p.max || flash > 0)) {
    let color = flash > 0 ? 0.49 : reduced.matches ? 0.22 : 0.22 + 0.12 * Math.sin(time * 5)
    let edge = c.createRadialGradient(
      W / 2,
      H / 2,
      Math.min(W, H) * 0.23,
      W / 2,
      H / 2,
      Math.hypot(W, H) * 0.52,
    )
    edge.addColorStop(0, '#ff360000')
    edge.addColorStop(1, 'rgba(252,41,20,' + color + ')')
    rect(0, 0, W, H, edge)
  }
  if (!finish) hud(list, goal)
}
let last = performance.now(),
  accumulator = 0
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (mode === 'flight') {
    accumulator += dt
    while (accumulator >= 1 / 60 && mode === 'flight') {
      update(1 / 60)
      accumulator -= 1 / 60
    }
    draw()
  } else accumulator = 0
  requestAnimationFrame(frame)
}
// Warm one map while the menu or results are open. Never change active mission coordinates.
let preparedLevel = 0
function prepareTerrain(level) {
  if (preparedLevel === level) return
  bases.splice(0, 3, ...missions[level].sites)
  terrain(level)
  radar.getContext('2d').drawImage(map, 100, 0, 2400, 2200, 0, 0, 250, 250)
  radarLevel = preparedLevel = level
}
function warmUp(level) {
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120))
  idle(() => {
    if (mode === 'end' || mode === 'menu') prepareTerrain(level)
  })
}
warmUp(fleet.region)
sync()
refreshMenu()
requestAnimationFrame(frame)
