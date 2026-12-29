// The pivot of each loop is its spawn point. Its long axis follows the local road.
function patrol(u, dt) {
  if (u.h <= 0) return
  u.ox ??= u.x
  u.oy ??= u.y
  const tank = u.kind === 'tank',
    side = Math.floor(u.ox + u.oy) & 1 ? 1 : -1
  const t = (u.patrolTime = (u.patrolTime || 0) + dt * (tank ? 0.58 : 0.93))
  const length = tank ? 59 : 33,
    turn = tank ? 22 : 14
  const dx = length * Math.sin(t),
    dy = side * turn * (1 - Math.cos(t))
  u.x = u.ox + dx
  u.y = u.oy + dy
  u.heading = Math.atan2(side * turn * Math.sin(t), length * Math.cos(t))
  u.stride =
    (u.stride || 0) + dt * Math.hypot(turn * Math.sin(t), length * Math.cos(t)) * (tank ? 0.58 : 0.93)
}

function drawArmor(u) {
  const { x, y, h, max, heading = 0, stride = 0 } = u
  if (h <= 0) return
  const tank = u.kind === 'tank',
    aim = Math.atan2(p.y - y, p.x - x)
  if (tank) {
    local(x - 4, y + 6, heading, () => rect(-24, -17, 48, 34, '#0e242869'))
    local(x, y, heading, () => {
      for (const s of [-1, 1]) {
        const ty = s * 14 - 4
        rect(-24, ty, 48, 8, '#16242b')
        for (let i = 0; i < 9; i++) rect(-23 + i * 5 + 4 - (stride % 5), ty + 1, 2.5, 6, '#57605c')
        rect(-19, ty + 2, 37, 4, '#814b38')
        rect(10, ty + 2, 5, 4, '#ffb25b')
      }
      poly('#55382e', -23, -11, 19, -11, 25, -6, 25, 6, 19, 11, -23, 11)
      poly('#b96743', -21, -10, 17, -10, 22, -6, 22, 6, 17, 10, -21, 10)
      poly('#e5a56d', 17, -10, 22, -6, 22, 6, 17, 10)
      for (let i = -19; i < -12; i += 3) rect(i, -8, 2, 16, '#3e4140')
      rect(-23, -8, 3, 5, '#ff573b')
      rect(-23, 3, 3, 5, '#ff573b')
    })
    local(x, y - 2, aim, () => {
      rect(6, -3, 31, 6, '#16242a')
      rect(9, -2, 26, 2, '#89908a')
      rect(32, -4, 7, 8, '#293841')
      rect(33, -4, 5, 2, '#ffae5d')
      oval(-1, 2, 14, '#282e30')
      poly('#903627', -13, -8, 3, -12, 13, -6, 13, 6, 3, 12, -13, 8)
      poly('#e56037', -12, -8, 2, -11, 10, -6, 10, 5, 2, 8, -12, 5)
      poly('#ffac61', -12, -8, 2, -11, 10, -6, 1, -7, -12, -4)
      oval(-4, -2, 5, '#593e32')
      oval(-4, -3, 4, '#955239')
      rect(4, -4, 3, 7, '#ffd9a1')
    })
  } else {
    const step = Math.sin(stride * 0.39)
    oval(x - 4, y + 5, 12, '#10252973', 7)
    local(x, y + 3, heading, () => {
      rect(-4 + 4 * step, -6, 8, 5, '#1b2c2d')
      rect(-4 - 4 * step, 1, 8, 5, '#1b2c2d')
    })
    local(x, y - 2 + Math.abs(step), aim, () => {
      rect(-8, -7, 14, 14, '#393c35')
      for (let s of [-1, 1]) {
        oval(0, 7 * s, 4, '#ab4328')
        oval(1, 6 * s, 3, '#ec7844')
      }
      rect(3, 3, 18, 3, '#182731')
      rect(8, 2, 6, 2, '#60665a')
      oval(5, 0, 4, '#cb9161')
      oval(0, 0, 7, '#402d2a')
      oval(0, -1, 6, '#c4492a')
      oval(-1, -3, 4, '#f99354', 2)
      rect(3, -4, 3, 8, '#283434')
    })
  }
  const w = tank ? 42 : 24,
    v = y - (tank ? 36 : 21)
  gauge(x, v, w, h / max, false)
}
