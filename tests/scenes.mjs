import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const browser = await chromium.launch({ args: ['--enable-gpu'] })
const url = process.env.SITE || 'http://127.0.0.1:4196/'
const issues = []
const sizes = [
  [1440, 900],
  [390, 844],
  [1920, 1080],
  [1280, 720],
  [768, 1024],
  [375, 812],
]
async function check([width, height]) {
  const touch = width < 981
  const p = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  const path = 'screenshots/' + width + 'x' + height
  await fs.mkdir(path, { recursive: true })
  p.on('pageerror', (e) => issues.push([width, e.stack]))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) issues.push([width, m.text().slice(0, 220)])
  })
  p.on('response', (r) => {
    if (r.status() >= 400) issues.push([width, r.url(), r.status()])
  })
  p.setDefaultTimeout(14000)
  const wait = (t) => p.waitForTimeout(t)
  const shot = async (name) => {
    await p.screenshot({ path: path + '/' + name + '.jpg', quality: 89, timeout: 18000 })
  }
  const result = { width, height, sections: {}, files: path }
  try {
    await p.goto(url)
    await p.evaluate(() => document.fonts.ready)
    await p.locator('html.world-ready').waitFor({state:'attached'})
    await wait(1650)
    const setup = await p.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      pinned: document.querySelectorAll('.pinned').length,
      lenis: document.documentElement.classList.contains('lenis'),
      name: document.querySelector('.handwriting').innerText,
      words: document.querySelectorAll('.word').length,
    }))
    Object.assign(result, setup)
    assert.equal(setup.overflow, 0)
    assert.equal(setup.name, 'Lê Hoài Anh')
    assert.equal(setup.lenis, !touch)
    assert.equal(await p.locator('nav:not(#route),#menu,#more,#progress').count(), 0)
    if (setup.pinned !== (touch ? 0 : 2)) issues.push([width, 'unexpected pins', setup.pinned])
    assert.equal(await p.locator('#village:visible').count(),1)
    assert.equal(await p.locator('#route a').count(),8)
    await shot('home')
    async function move(id, f = 0) {
      await p.evaluate(
        ([id, f]) => {
          const e = document.getElementById(id)
          window.scrollTo(
            0,
            e.getBoundingClientRect().top + scrollY + Math.max(0, e.offsetHeight - innerHeight) * f,
          )
        },
        [id, f],
      )
    }
    for (const id of [
      'countdown',
      'christmas-magic',
      'symbols',
      'warmth',
      'memories',
      'wish',
      'gift',
      'finale',
    ]) {
      await move(id)
      await wait(id === 'memories' ? 1470 : 1080)
      // Synchronize with the last word, including cold GPU paints.
      await p.waitForFunction(id=>[...document.getElementById(id).querySelectorAll('.word')].every(e=>+getComputedStyle(e).opacity>=.99),id,{timeout:3800})
      const info = await p.evaluate((id) => {
        const el = document.getElementById(id)
        const r = el.getBoundingClientRect()
        return {
          offset: Math.round(r.top),
          height: r.height,
          overflow: document.documentElement.scrollWidth - innerWidth,
          words: [...el.querySelectorAll('.word')].filter((e) => getComputedStyle(e).opacity < 0.9).length,
        }
      }, id)
      result.sections[id] = info
      if (Math.abs(info.offset) > 2 || info.overflow || info.words) issues.push([width, id, info])
      await shot(id)
      if (['christmas-magic', 'symbols'].includes(id)) {
        if (width === 1440 || width === 390) {
          await move(id, 0.55)
          await wait(1100)
          await shot(id + '-middle')
        }
        await move(id, 0.996)
        await wait(1150)
        await shot(id + '-end')
        if (id === 'symbols' && !touch) {
          result.lastSymbol = await p.locator('.strip article:last-child').boundingBox()
          if (result.lastSymbol.x + result.lastSymbol.width > width)
            issues.push([width, 'last symbol outside'])
        }
      }
      if (id === 'memories') {
        assert.equal(await p.locator('.print:visible').count(), 16)
        await move(id, 0.52)
        await wait(1400)
        await shot(id + '-middle')
        await move(id, 1)
        await wait(1500)
        await p.waitForFunction(()=>[...document.querySelectorAll('.print img')].every(i=>i.naturalWidth>0&&getComputedStyle(i.closest('figure')).opacity==='1'),null,{timeout:4000})
        result.photos = await p.evaluate(
          () =>
            [...document.querySelectorAll('.print img')].filter(
              (i) => i.naturalWidth > 0 && getComputedStyle(i.closest('figure')).opacity === '1',
            ).length,
        )
        assert.equal(result.photos, 16)
        await shot(id + '-end')
        if (width === 1440 || width === 390)
          await p.locator('#memories').screenshot({ path: path + '/album-all.jpg', quality: 90, style:'header,.skip,#snow{visibility:hidden!important}' })
      }
      if (id === 'wish' && (width === 390 || width === 1440)) {
        await p.locator('#star').click()
        await p.waitForSelector('#wish-dialog[open]')
        await shot('wish-panel')
        await p.keyboard.press('Escape')
        await wait(200)
      }
      if (id === 'gift') {
        await p.locator('#unwrap').click()
        await wait(1450)
        await shot('opening')
        await p.waitForSelector('#letter[open]')
        await wait(750)
        await shot('letter')
        await p.locator('#letter').evaluate((el) => (el.scrollTop = el.scrollHeight))
        await wait(150)
        await shot('signature')
        await p.keyboard.press('Escape')
        await wait(250)
        if (await p.locator('dialog[open]').count()) issues.push([width, 'letter still open'])
      }
      if (id === 'finale') {
        await move(id, 1)
        await wait(630)
        await shot('footer')
        if (width === 1440 || width === 390)
          await p.screenshot({ path: path + '/full.jpg', fullPage: true, quality: 84 })
      }
    }
    result.broken = await p.evaluate(() =>
      [...document.querySelectorAll('img[src]')]
        .filter((e) => e.complete && !e.naturalWidth)
        .map((e) => e.src),
    )
    assert.deepEqual(result.broken, [])
    console.log('checked', width, JSON.stringify(issues.filter((i) => i[0] === width)).slice(0, 550))
  } catch (e) {
    issues.push([width, String(e)])
    console.error('failed', width, e.message)
    await shot('problem').catch(() => {})
  } finally {
    await p.close()
  }
  return result
}
const results = []
try {
  const chosen = sizes.filter(([w]) => !process.argv[2] || process.argv.includes(String(w)))
  for (let i = 0; i < chosen.length; i += 2)
    results.push(...(await Promise.all(chosen.slice(i, i + 2).map(check))))
  await fs.writeFile('reports/scenes.json', JSON.stringify({ results, issues }, null, 2))
  if (issues.length) {
    console.log(issues.slice(0, 8))
    process.exitCode = 1
  }
} finally {
  await browser.close()
}
