import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { glyph } from '../src/art/icons.js'
import { DAY } from '../src/game/calendar.js'
import { newGame } from '../src/game/state.js'
import { trialWatch } from '../src/game/watch.js'

// Begin just after the cup, with the construction projects already complete.
const save = trialWatch(newGame(150000))
Object.assign(save,{plot:2,store:5,task:'fish',motion:false,oil:29})
save.levels.pier=1
Object.assign(save.journal,{glass:150000,shore:150000,cat:150000,return:150000,cup:150000})
const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1440,900],[320,568]]) {
    const mobile=width<500
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    page.setDefaultTimeout(12000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(data=>{
      const key='licht-ueber-der-see:v1'
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
      const now=Number(sessionStorage.getItem('now')??158000)
      Date.now=()=>now
    },save)
    const click=selector=>mobile?page.tap(selector):page.click(selector)
    const action=key=>click('[data-action="'+key+'"]')
    const shot=async label=>{
      if (process.argv.includes('--screenshots')) {
        await page.screenshot({path:join(tmpdir(),'alone-'+width+'-'+label+'.png')})
      }
    }
    const current=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
    async function jump(day,hour) {
      const now=(day-1)*DAY+(hour-19.5)*60000
      await page.evaluate(now=>sessionStorage.setItem('now',String(now)),now)
      await page.reload()
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
      await click('#journal')
      assert.equal((await current()).elapsed,now)
    }
    async function take(key, change=false) {
      if (await page.isVisible('[data-action=move]')) await action('move')
      await page.waitForSelector('[data-action="'+key+'"]')
      const frame=change && await page.evaluate(()=>document.querySelector('#scene').toDataURL())
      await action(key)
      if (change) await page.waitForFunction(prev=>document.querySelector('#scene').toDataURL()!==prev,frame)
      const s=await current()
      assert.equal(s.journal[key],s.elapsed)
      assert.equal(s.task,'fish')
      assert.equal(s.motion,false)
      assert.ok(await page.evaluate(()=>document.querySelector('#logbook').scrollWidth<=document.querySelector('#logbook').clientWidth))
    }
    await page.goto(server.resolvedUrls.local[0])
    await click('#journal')
    await action('book')
    assert.equal(await page.locator('.species').count(),8)
    await shot('buch')
    await click('[data-page=diary]')
    await take('bottle',true)
    assert.match(await page.textContent('.lead'),/Tag 2 · 07:00/)
    await jump(2,mobile?19:7)
    if (mobile) {
      assert.match(await page.textContent('.lead'),/jetzt nachholen/)
      assert.ok(await page.isVisible('#journal.marked'))
      assert.match(await page.textContent('#toast'),/Neue Spur im Tagebuch/)
    }
    await take('shell')
    await take('herb')
    if (mobile) await jump(3,6)
    else await jump(2,21)
    await take('dream')
    await action('retry')
    assert.ok(await page.textContent('#attempt'))
    await take('copies',true)
    await jump(3,10)
    await take('steps',true)
    await take('rubbing')
    assert.match(await page.textContent('.lead'),/zwei verschiedenen Jahreszeiten/)
    await jump(6,1)
    await take('scope',true)
    if (mobile) {
      await jump(6,19)
      assert.equal(await page.getAttribute('#clock path','d'),glyph('sun').match(/path d="([^"]+)"/)[1])
      assert.match(await page.textContent('.lead'),/jetzt nachholen/)
    }
    await take('ladder')
    await jump(8,0)
    await take('keel')
    await take('echo')
    await jump(8,mobile?19:10)
    await action('move')
    await shot('tor')
    await action('retry')
    assert.ok(await page.textContent('#attempt'))
    await take('ruins',true)
    await take('coast',true)
    await click('[data-page=archive]')
    if (mobile) {
      await click('[data-kind=Muscheln]')
      const shell=await page.textContent('#records article small')
      assert.match(shell,/Niedrigwasser/)
      assert.match(shell,/Spur · Tag 2 · 07:00/)
      assert.match(shell,/Nachgeholt · Tag 2 · 19:00/)
    }
    await click('[data-kind=Sternbilder]')
    assert.equal(await page.locator('#records article').count(),2)
    await click('#records summary >> nth=0')
    assert.ok(await page.isVisible('details[open] svg'))
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
    await shot('stube')
    await click('#map')
    assert.ok(await page.isVisible('svg[aria-label="Eine zweite Küste im Westen."]'))
    await page.keyboard.press('Escape')
    await click('#exit')
    await page.waitForTimeout(150)
    await shot('kueste')
    await jump(16,18)
    assert.equal(await page.getAttribute('#clock path','d'),glyph('moon').match(/path d="([^"]+)"/)[1])
    const fits=async()=>assert.ok(await page.locator('#logbook,#records,.specimens button,.season-tabs button')
      .evaluateAll(nodes=>nodes.every(el=>el.clientWidth>=el.scrollWidth)))
    async function spring() {
      await action('album')
      await action('season-0')
      assert.equal(await page.locator('.specimens button').count(),8)
      await fits()
    }
    async function gather(slot,key) {
      await action('slot-'+slot)
      if (await page.isVisible('[data-action=relocate]')) await action('relocate')
      if (slot===7) {
        await action('dream-1')
        assert.ok(await page.textContent('#dream-answer'))
        assert.equal((await current()).journal[key],undefined)
        await shot('brief')
        await action('dream-0')
      } else await action('gather')
      assert.equal((await current()).journal[key],(await current()).elapsed)
      assert.ok(await page.isVisible('#specimen article'))
      await fits()
    }
    await spring()
    await shot('sammelbuch')
    await gather(2,'beach0')
    await action('slot-3')
    assert.ok(await page.isHidden('[data-action=gather]'))
    await action('surveys')
    await action('relocate')
    await action('draw-1')
    assert.equal((await current()).surveys.length,1)
    assert.ok(await page.isHidden('[data-action^=draw-]'))
    await fits()
    await shot('skizze')
    await jump(36,18)
    await spring()
    await gather(3,'rare0')
    await gather(5,'post0')
    await gather(6,'sky0')
    await shot('sterne')
    await action('surveys')
    await action('draw-0')
    assert.equal((await current()).surveys.length,2)
    await jump(56,18)
    await spring()
    await gather(7,'sleep0')
    assert.match(await page.textContent('.album-note'),/vollständig/)
    await shot('traum')
    await click('[data-page=archive]')
    await click('[data-kind=Muscheln]')
    await page.selectOption('#place','Watt')
    await page.selectOption('#condition','Vollmond')
    assert.match(await page.textContent('#records article'),/Goldene Kammmuschel/)
    await page.selectOption('#condition','Ebbe')
    assert.equal(await page.locator('#records article').count(),1)
    assert.match(await page.textContent('#records article'),/Baltische Plattmuschel/)
    await fits()
    await shot('fundorte')
    await page.selectOption('#condition','')
    await page.selectOption('#place','')
    await click('[data-kind=Skizzen]')
    await page.selectOption('#sheet','0')
    assert.ok(await page.isVisible('svg[aria-label="Das Licht am Kap"]'))
    await page.reload()
    await click('#journal')
    await spring()
    assert.equal(await page.locator('.specimens .kept').count(),8)
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'chapters II–VI, calendar, collections, annual sketches, archive, reload')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
