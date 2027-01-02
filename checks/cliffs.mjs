import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { atCliffs, clearNight } from './cliffFixture.mjs'
import { firstWindow, nextStep } from '../src/game/chapters.js'
import { OFFLINE_LIMIT } from '../src/game/rules.js'
import { firstWeather } from '../src/game/cliffs.js'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[1280,800],[320,568]]) {
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message); if(errors.length<3) console.error(e.message)})
    page.setDefaultTimeout(9000)
    const seed=atCliffs()
    seed.elapsed=clearNight(seed.elapsed,'tern')
    seed.motion=width>500
    seed.oil=24
    await page.addInitScript(data=>{
      const key='licht-ueber-der-see:v1'
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
      window.watch=()=>JSON.parse(localStorage.getItem(key))
      window.now=watch().savedAt
      Date.now=()=>window.now
    },seed)
    const saved=()=>page.evaluate(()=>watch())
    const jump=async end=>{
      let now=(await saved()).elapsed
      while(now<end) {
        now=Math.min(end,now+OFFLINE_LIMIT)
        await page.evaluate(t=>window.now=t,now-seed.elapsed)
        await page.waitForFunction(t=>watch().elapsed===t,now)
      }
    }
    const shot=async label=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
      if(process.env.PREVIEW_DIR) await page.screenshot({path:join(process.env.PREVIEW_DIR,'cliffs-'+width+'-'+label+'.png')})
    }
    const act=key=>page.click('.lead [data-action="'+key+'"]')
    await page.goto(server.resolvedUrls.local[0])
    if(width>500) {
      await page.click('#sound')
      await page.waitForFunction(()=>watch().sound)
    }
    await page.click('#waldweg')
    await page.click('[data-cliffs]')
    await page.click('#hoehe')
    await page.click('[data-break=telescope]')
    await jump(seed.elapsed+14000)
    assert.ok((await saved()).journal.tern)
    if(process.env.PREVIEW_DIR) await page.waitForSelector('#toast',{state:'hidden'})
    await shot('stars')
    await page.click('#from-cliffs')
    await page.click('#to-cliffs')
    await page.click('#hoehe')
    await page.click('[data-break=listenBell]')
    await navigate(page,'#journal')
    for(const key of ['reply','soundings','bearing','course','mistShip']) {
      const s=await saved(), step=nextStep(s)
      assert.equal(step.key,key)
      const first=firstWindow(s,step)
      const end=key==='reply'?firstWeather(first+600000,'clear'):first
      await jump(Math.max(end,s.elapsed+20000))
      if(key==='reply') assert.match(await page.textContent('.lead'),/Nachholen|nachholen/)
      if(key==='course') {
        await act('move')
        await act('retry')
        assert.match(await page.textContent('#attempt'),/Kerbe/)
      }
      if(key==='mistShip') await act('go-cliffs')
      await act(key)
      assert.ok((await saved()).journal[key],key)
    }
    await shot('ship')
    await page.reload()
    await page.waitForSelector('#hoehe')
    await navigate(page,'#journal')
    await page.click('#timeline')
    assert.match(await page.textContent('#jump-7'),/Abgeschlossen.*Ein Licht im Nebel/)
    await page.click('[data-page=archive]')
    await page.click('#record-tern summary')
    assert.ok(await page.isVisible('#record-tern svg'))
    await page.click('[data-page=album]')
    await page.click('#mist-ship summary')
    assert.ok(await page.isVisible('#mist-ship svg'))
    await page.click('#mist-ship [data-action=remember-ship]')
    await shot('memory')
    assert.ok(await page.isVisible('#hoehe'))
    assert.deepEqual(errors,[])
    await page.close()
    console.log('OK',width,'Sternwarte, Glocke, Kapitel VIII, verpasster Nebel, Sammelbuch und Rückkehr')
  }
} finally {
  await browser?.close()
  await server.close()
}
