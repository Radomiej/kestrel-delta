// Run like campaign.cjs. Use keyboard events to complete Delta without enabling AUTO.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
  try {
    const errors = []
    const t = await b.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true })
    t.setDefaultTimeout(5000)
    t.on('pageerror', (e) => errors.push(e.message))
    await t.goto(process.env.GAME_URL || 'http://127.0.0.1:8127/')
    const tap = (s) => t.tap(s)
    const read = () =>
      t.evaluate(() => ({
        parts: fleet.parts,
        mark: mark(),
        paint: paintId,
        demo: ownedDemo,
        record: manualTimes[1],
        gun: fleet.gun,
      }))
    await tap('#home')
    assert.equal(await t.isDisabled('[data-k="gun"]'), true)
    assert.ok(
      await t.evaluate(
        () =>
          document.querySelector('#model').getBoundingClientRect().right <=
          document.querySelector('.blueprint b').getBoundingClientRect().left,
      ),
    )
    await tap('#paint')
    await tap('[data-paint="ace"]')
    assert.equal(await t.isDisabled('#confirmPaint'), true)
    await tap('[data-paint="ember"]')
    await tap('#garage')
    assert.equal((await read()).demo, false)
    await tap('#paint')
    await tap('[data-paint="ember"]')
    const before = await read()
    await tap('#confirmPaint')
    assert.deepEqual(await read(), { ...before, demo: true, paint: 'ember' })
    assert.equal(await t.isDisabled('#confirmPaint'), true)
    await t.reload()
    assert.equal((await read()).paint, 'ember')
    await tap('#sound')
    await tap('#play')
    const result = await t.evaluate(() => {
      function key(code, down) {
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      }
      for (let i = 0; i < 60 * 90 && mode === 'flight'; i++) {
        if (i % 5 === 0) {
          const goal = nearest(goals()) || home
          const dx = goal.x - p.x,
            dy = goal.y - p.y
          const a = angle(p, goal) + (goal !== home && Math.hypot(dx, dy) < 175 ? 1.8 : 0)
          key('KeyW', Math.sin(a) < -0.3)
          key('KeyS', Math.sin(a) > 0.3)
          key('KeyA', Math.cos(a) < -0.3)
          key('KeyD', Math.cos(a) > 0.3)
          if (p.reload <= 0 && units.some((u) => u.h > 0 && dist(p, u) < 350)) {
            key('Space', true)
            key('Space', false)
          }
        }
        update(1 / 60)
      }
      return { win: finish?.win, assisted: !!p.assisted, score, record: manualTimes[1], time: missionTime }
    })
    assert.equal(result.win, true)
    assert.equal(result.assisted, false)
    assert.equal(result.record, result.time)
    assert.equal((await read()).parts, before.parts + result.score + 100)
    await tap('#extra')
    await tap('[data-k="gun"]')
    assert.equal((await read()).mark, 2)
    await tap('#paint')
    await tap('[data-paint="tide"]')
    assert.equal(await t.isDisabled('#confirmPaint'), false)
    await tap('#confirmPaint')
    await t.reload()
    assert.equal((await read()).paint, 'tide')
    assert.equal((await read()).record, result.record)
    await t.setViewportSize({ width: 844, height: 390 })
    await tap('#missions')
    await tap('[data-id="1"]')
    await tap('#auto')
    const repeat = await t.evaluate(() => {
      let old = fleet.parts
      for (let i = 0; i < 60 * 90 && mode === 'flight'; i++) update(1 / 60)
      return [finish.win, p.assisted, manualTimes[1], fleet.parts - old - score]
    })
    assert.deepEqual(repeat, [true, true, result.record, 40])
    assert.deepEqual(errors, [])
    console.log('PASS', result, repeat)
  } finally {
    await b.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
