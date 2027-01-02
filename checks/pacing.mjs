import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { DAY } from '../src/game/calendar.js'
import { firstWindow, nextStep } from '../src/game/chapters.js'
import { OFFLINE_LIMIT } from '../src/game/rules.js'

// Continue the ordinary watch after the second cup. Only the wall clock
// advances here. All observations and room changes go through the diary.
const at=(day,h)=>(day-1)*DAY+(h-19.5)*60000
const start=at(9,13)
const seed={...newGame(start),elapsed:start,plot:2,store:5,motion:false,autoSleep:false,
  levels:{axe:2,pier:1,lens:1},
  journal:{wood:5000,light:11000,fish:19000,catch0:19000,pier:600000,catch2:at(6,19),
    map:at(3,19),three:at(4,19),tide:at(5,22),glass:at(6,21),shore:at(7,19),
    cat:at(8,7),return:at(9,7),cup:start,inside:true}}
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1280,800],[320,568]]) {
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(10000)
    await page.addInitScript(data=>{
      const key='licht-ueber-der-see:v1'
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
      window.saved=()=>JSON.parse(localStorage.getItem(key))
      window.now=saved().savedAt
      Date.now=()=>window.now
    },seed)
    await page.goto(server.resolvedUrls.local[0])
    await navigate(page,'#journal')
    let state=await page.evaluate(()=>saved())
    while (nextStep(state)) {
      const step=nextStep(state)
      const first=firstWindow(state,step)
      assert.ok(first>state.elapsed)
      assert.match(await page.textContent('.lead'),/Frühestens ab Tag/)
      assert.equal(await page.locator('.lead [data-action]').count(),0)
      const end=first+(step.window ? DAY*0.45 : 0)
      const jumps=Math.ceil((end-state.elapsed)/OFFLINE_LIMIT)
      for (let i=1;i<=jumps;i++) {
        const to=state.elapsed+Math.round((end-state.elapsed)*i/jumps)
        await page.evaluate(t=>window.now=t,to)
        await page.waitForFunction(t=>saved().elapsed===t,to)
      }
      assert.equal((await page.evaluate(()=>saved())).journal[step.key],undefined)
      assert.ok(await page.isVisible('[data-page=diary].marked'))
      if (step.window) assert.match(await page.textContent('.lead'),/jetzt nachholen/)
      if (await page.isVisible('[data-action=move]')) await page.click('[data-action=move]')
      await page.click('[data-action='+step.key+']')
      state=await page.evaluate(()=>saved())
      assert.equal(state.journal[step.key],end)
      if (step.window) assert.equal(state.journal[step.key+'Trace'],first)
      assert.ok(await page.evaluate(()=>document.querySelector('#logbook').scrollWidth<=document.querySelector('#logbook').clientWidth))
    }
    await page.reload()
    await navigate(page,'#journal')
    assert.match(await page.textContent('.lead'),/Küstenskizzen/)
    assert.equal((await page.evaluate(()=>saved())).journal.coast,state.elapsed)
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'regular watch through chapter VI, missed tides and nights, reload')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
