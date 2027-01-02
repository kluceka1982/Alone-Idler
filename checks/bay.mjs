import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { atBay } from './bayFixture.mjs'
import { nextCalm } from '../src/game/bay.js'
import { DAY } from '../src/game/calendar.js'
import { SERVICE_SHIFT } from '../src/game/supplies.js'
import { firstWindow, nextStep, stepStart } from '../src/game/chapters.js'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[1280,800],[320,568]]) {
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message); console.error(e.message)})
    page.setDefaultTimeout(7500)
    const seed={...atBay(),motion:true,buoys:SERVICE_SHIFT,provisions:SERVICE_SHIFT}
    await page.addInitScript(data=>{
      const key='licht-ueber-der-see:v1'
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
      window.watch=()=>JSON.parse(localStorage.getItem(key))
      window.now=watch().savedAt
      Date.now=()=>window.now
    },seed)
    const saved=()=>page.evaluate(()=>watch())
    const jump=async elapsed=>{
      await page.evaluate(t=>window.now=t,elapsed-seed.elapsed)
      await page.waitForFunction(t=>watch().elapsed===t,elapsed)
    }
    const shot=async label=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
      if(process.env.PREVIEW_DIR) await page.screenshot({path:join(process.env.PREVIEW_DIR,'alone-sites-'+width+'-'+label+'.png')})
    }
    const action=key=>page.click('.lead [data-action="'+key+'"]')
    await page.goto(server.resolvedUrls.local[0])
    await navigate(page,'#journal')
    assert.ok(await page.isVisible('[data-page=diary].marked'),'The stay can start as soon as the boathouse opens')
    await action('voyage')
    assert.ok(await page.isVisible('#bucht'))
    await page.waitForSelector('[data-page=diary]:not(.marked)',{state:'attached'})
    await shot('stay')
    await jump(seed.elapsed+60000)
    assert.equal((await saved()).journal.boatMark,seed.elapsed+60000)
    await navigate(page,'#journal')
    for(const key of ['notches','boatPrint','boatChart','depart','islandView','homecoming']) {
      const s=await saved(), step=nextStep(s)
      assert.equal(step.key,key)
      let end=firstWindow(s,step)??stepStart(s,step)
      if(key==='notches') end+=DAY*.55
      while(end-(await saved()).elapsed>SERVICE_SHIFT) await jump((await saved()).elapsed+SERVICE_SHIFT)
      await jump(Math.max(end,s.elapsed+16000))
      if(key==='boatChart') {
        await action('move')
        await page.click('#compare-boat summary')
        assert.ok(await page.isVisible('#compare-boat svg'))
        await action('retry')
        assert.equal((await saved()).journal.boatChart,undefined)
      }
      if(step.activity) {
        await action('voyage')
        await shot(key)
        await navigate(page,'#journal')
      } else await action(key)
      assert.ok((await saved()).journal[key],key)
    }
    await page.click('#timeline')
    assert.match(await page.textContent('#jump-6'),/Abgeschlossen.*Das Boot ohne Namen/)
    await page.click('[data-page=archive]')
    await page.click('#record-homecoming summary')
    assert.ok(await page.isVisible('#record-homecoming svg'))
    await page.reload()
    await page.waitForSelector('#bucht')
    assert.ok((await saved()).journal.homecoming)
    await shot('return')
    const now=(await saved()).elapsed
    if(nextCalm(now)!==now) await jump(nextCalm(now))
    await page.click('#bucht')
    await page.click('[data-boat-fish]')
    assert.equal((await saved()).boatFishing,true)
    await shot('fish')
    await page.click('#bucht')
    await page.click('[data-boat-fish]')
    assert.equal((await saved()).task,null)
    assert.deepEqual(errors,[])
    await page.close()
    console.log('OK',width,height,'Kapitel VII, Küstenzeichnung, Rückkehr und Angeln im Boot')
  }
} finally {
  await browser?.close()
  await server.close()
}
