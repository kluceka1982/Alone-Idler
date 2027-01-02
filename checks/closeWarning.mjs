import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { atCliffs } from './cliffFixture.mjs'

const server = await preview({ preview:{host:'127.0.0.1', port:0} })
let browser
try {
  browser = await chromium.launch({ channel:'chrome' })
  const context = await browser.newContext({ locale:'de-DE', reducedMotion:'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const prompts = []
  page.on('dialog', async dialog => {
    prompts.push(dialog.type())
    await dialog.dismiss()
  })
  const start = 1800000000000
  await page.addInitScript(now => {
    Date.now = () => now
    window.advanceMinutes = n => { now += n * 60000 }
  }, start)
  const savePanel = async () => {
    await page.click('#settings')
    await page.click('#save-tab')
  }
  const stay = async () => {
    await page.close({ runBeforeUnload:true })
    await page.waitForSelector('#export-reminder[open]')
    assert.deepEqual(prompts.splice(0), ['beforeunload'])
  }
  const shouldWarn = () => page.evaluate(() =>
    !window.dispatchEvent(new Event('beforeunload', {cancelable:true})))
  await page.goto(server.resolvedUrls.local[0])
  await page.click('#loading-start')
  await page.click('#prologue-skip')
  await page.click('#new-game')
  await page.click('#storage-question [value=no]')
  await page.click('#prologue-skip')
  await savePanel()
  assert.equal(await page.inputValue('#close-warning'), 'off')
  assert.equal(await shouldWarn(), false)
  await page.reload()
  await page.click('#loading-start')
  await page.click('#prologue-skip')
  await page.click('#continue-game')
  await savePanel()
  assert.equal(await page.inputValue('#close-warning'), 'off')
  assert.equal(await shouldWarn(), false)
  await page.selectOption('#close-warning','always')
  await page.keyboard.press('Escape')
  await stay()
  assert.match(await page.textContent('#reminder-age'), /noch nicht exportiert/)
  await page.click('#export-reminder button:last-child')
  await stay()
  const download = page.waitForEvent('download')
  await page.click('#remind-export')
  const buffer = await readFile(await (await download).path())
  assert.equal(JSON.parse(buffer).progress.closeWarning, 'always')
  assert.equal(await shouldWarn(), false)
  await page.evaluate(() => window.advanceMinutes(5))
  await savePanel()
  assert.match(await page.textContent('#last-export'), /vor 5 Minuten/)
  for (const [level, advance] of [['15',10], ['30',15], ['60',30]]) {
    await page.selectOption('#close-warning', level)
    assert.equal(await shouldWarn(), false)
    await page.evaluate(n => window.advanceMinutes(n), advance)
    await stay()
    await page.keyboard.press('Escape')
  }
  await page.click('#preferences-tab')
  await page.selectOption('#language','en')
  await page.waitForSelector('html[lang=en] #settings img[data-icon=menu-gear]')
  await savePanel()
  assert.equal(await page.inputValue('#close-warning'), '60')
  await page.evaluate(() => window.advanceMinutes(134))
  await page.setViewportSize({width:320,height:568})
  await stay()
  assert.match(await page.textContent('#reminder-age'), /2 hours and 14 minutes ago/)
  assert.ok(await page.locator('#export-reminder').evaluate(el => el.scrollWidth <= el.clientWidth))
  await page.keyboard.press('Escape')
  await page.click('#reset-save')
  await page.click('#replace-save')
  await page.click('#prologue-skip')
  await page.waitForSelector('#settings img[data-icon=menu-gear]')
  await savePanel()
  assert.match(await page.textContent('#last-export'), /haven’t exported/)
  await page.setInputFiles('#save-file',{name:'watch.json',mimeType:'application/json',buffer})
  await page.click('#replace-save')
  await page.waitForSelector('html[lang=de] #settings img[data-icon=menu-gear]')
  await savePanel()
  assert.equal(await page.inputValue('#close-warning'), 'always')
  await page.keyboard.press('Escape')
  await page.route('**/version.json*', route => route.fulfill({ json:{version:'99.0.0'} }), { times:1 })
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await page.click('#update-later')
  assert.ok(await page.isHidden('#update'))
  await page.click('#settings.marked')
  assert.ok(await page.isVisible('#preferences #update-now'))
  await Promise.all([page.waitForEvent('load'), page.click('#update-now')])
  await page.waitForSelector('#settings img[data-icon=menu-gear]')
  await savePanel()
  await page.click('#return-start')
  await page.waitForSelector('#continue-game:enabled')
  // An old local watch may have displayed the default without ever saving a choice.
  const prior = await page.evaluate(() => {
    const key = 'licht-ueber-der-see:v1'
    const state = JSON.parse(localStorage.getItem(key))
    delete state.closeWarning
    Object.assign(state, { gameVersion:'0.40.146', wood:19, paused:true })
    localStorage.setItem(key,JSON.stringify(state))
    return state
  })
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
  await page.reload()
  await page.click('#loading-start')
  await page.click('#prologue-skip')
  await page.click('#continue-game')
  await page.waitForSelector('#storage-question[open]')
  await page.keyboard.press('Escape')
  assert.deepEqual(await saved(), prior)
  await page.click('#continue-game')
  await page.click('#storage-question [value=no]')
  await page.waitForSelector('#pause-dialog[open]')
  assert.equal((await saved()).wood, 19)
  assert.equal((await saved()).closeWarning, 'off')
  await page.reload()
  await page.click('#loading-start')
  await page.click('#prologue-skip')
  await page.click('#continue-game')
  await page.click('#continue-watch')
  await savePanel()
  assert.equal(await page.inputValue('#close-warning'), 'off')
  await page.selectOption('#close-warning','15')
  await page.click('#return-start')
  await page.click('#continue-game')
  await savePanel()
  assert.equal(await page.inputValue('#close-warning'), '15')
  await page.selectOption('#close-warning','off')
  assert.deepEqual(prompts, [])
  assert.deepEqual(errors, [])
  console.log('OK native prompts, export reminder, intervals, language, reset, import, update and return to start')

  // Firefox can abort a canvas draw while closing a tab. Pixi then still
  // reports a running ticker, but never schedules the next frame.
  const seed = atCliffs()
  seed.savedAt = start
  seed.journal.light = 6000
  seed.closeWarning = 'always'
  seed.motion = true
  await page.addInitScript(state => {
    localStorage.setItem('licht-ueber-der-see:v1', JSON.stringify(state))
    window.draws = 0
    const canvas = CanvasRenderingContext2D.prototype
    const draw = canvas.drawImage
    canvas.drawImage = function (...args) {
      if (this.canvas.id === 'scene') {
        if (window.interruptDraw) {
          window.interruptDraw = false
          throw new Error('Interrupted canvas draw')
        }
        window.draws++
      }
      return draw.apply(this, args)
    }
  }, seed)
  await page.goto(server.resolvedUrls.local[0] + '?update=1')
  const expectRendering = async () => {
    const draws = await page.evaluate(() => window.draws)
    await page.waitForFunction(count => window.draws > count, draws)
  }
  for (const room of ['lantern', 'cliffs']) {
    await page.click('#to-' + room)
    await expectRendering()
    const interruption = page.waitForEvent('pageerror')
    await page.evaluate(() => { window.interruptDraw = true })
    assert.equal((await interruption).message, 'Interrupted canvas draw')
    assert.deepEqual(errors.splice(0), ['Interrupted canvas draw'])
    await stay()
    await page.click('#export-reminder button:last-child')
    await expectRendering()
    await page.click('#from-' + room)
  }
  await page.click('#pause')
  await stay()
  await page.click('#export-reminder button:last-child')
  assert.ok(await page.isVisible('#pause-dialog[open]'))
  assert.equal((await saved()).paused, true)
  await page.click('#continue-watch')
  await expectRendering()
  assert.deepEqual(errors, [])
  console.log('OK rendering resumes after staying in the lantern room and on the cliffs')
} finally {
  await browser?.close()
  await server.close()
}
