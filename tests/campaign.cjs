// Run with Playwright available and a static server serving dist/.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
  try {
    const errors = []
    const tab = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    tab.setDefaultTimeout(4000)
    tab.on('pageerror', (err) => errors.push(err.message))
    tab.on('response', (response) => {
      if (response.status() >= 400 && !response.url().endsWith('favicon.ico')) errors.push(response.url())
    })
    await tab.goto(process.env.GAME_URL || 'http://127.0.0.1:8127/')
    const tap = (selector) => tab.tap(selector)
    const state = () =>
      tab.evaluate(() => ({ mode, region, fleet: { ...fleet }, savedStars, win: finish?.win }))
    const finishAuto = async () => {
      await tap('#auto')
      return tab.evaluate(() => {
        if (!auto) throw new Error('Autopilot did not engage')
        for (let i = 0; i < 60 * 90 && mode === 'flight'; i++) update(1 / 60)
        return [mode, finish?.win, Math.ceil(missionTime), kills, score]
      })
    }
    await tap('#sound')
    await tap('#missions')
    assert.equal(await tab.locator('.mission:disabled').count(), 2)
    await tap('[data-id="1"]')
    await tab.keyboard.down('w')
    await tab.waitForFunction(() => p.y < 1650)
    await tab.keyboard.up('w')
    await tap('#pause')
    let t = await tab.evaluate(() => time)
    await tab.waitForTimeout(100)
    assert.equal(t, await tab.evaluate(() => time))
    await tap('#ok')
    await tab.evaluate(() => {
      p.h = 1
      shots.push({ x: p.x, y: p.y, vx: 0, vy: 0, t: 1, d: 8 })
      for (let i = 0; i < 80 && mode === 'flight'; i++) update(1 / 60)
    })
    assert.equal((await state()).win, false)
    await tap('#ok')
    for (let i = 1; i <= 3; i++) {
      const result = await finishAuto()
      console.log('Mission', i, result)
      assert.deepEqual(result.slice(0, 2), ['end', true])
      assert.equal((await state()).fleet.region, Math.min(3, i + 1))
      if (i < 3) {
        await tap('#extra')
        const stock = (await state()).fleet.parts
        for (let k of ['gun', 'armor', 'rocket']) await tap('[data-k="' + k + '"]')
        assert.equal((await state()).fleet.parts, stock - 120 * i)
        await tap('.leave')
      }
      await tap('#ok')
    }
    assert.equal((await state()).mode, 'map')
    await tab.reload()
    assert.equal((await state()).fleet.gun, 3)
    assert.ok((await state()).savedStars.slice(1).every((n) => n > 0))
    assert.equal(await tab.evaluate(() => muted), true)
    await tab.emulateMedia({ reducedMotion: 'reduce' })
    await tab.setViewportSize({ width: 844, height: 390 })
    await tap('#play')
    await tap('[data-id="1"]')
    assert.equal((await finishAuto())[1], true)
    assert.equal((await state()).fleet.region, 3)
    await tab.setViewportSize({ width: 1280, height: 720 })
    await tap('#back')
    await tap('#missions')
    await tap('[data-id="3"]')
    assert.equal(
      await tab.evaluate(() => {
        let hp = boss.h
        hit(boss, 99999)
        return boss.h === hp
      }),
      true,
    )
    await tab.evaluate(() => {
      start(2)
      let r = rescues[0]
      p.x = r.x
      p.y = r.y
      for (let i = 0; i < 30; i++) update(1 / 60)
      let q = r.progress
      p.x = home.x
      p.y = home.y
      update(1 / 60)
      if (q <= 0 || q !== r.progress) throw new Error('Rescue progress lost')
    })
    assert.deepEqual(errors, [])
    console.log('PASS')
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
