import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

// Give each invitation an immediate yes, without changing the weather or
// accelerating the journey. Delays and refusals are covered in the unit tests.
const server=await createServer({server:{host:'127.0.0.1',port:0},plugins:[{
  name:'cat-check',
  transform(code,id) {
    if(id.endsWith('/game/leisure.js')) return code.replace('createCatLife(state)','createCatLife(state,()=>.8)')
    if(id.endsWith('/src/scene.js')) return code.replace('const roomCat=','window.cat=cat; const roomCat=window.visiblePet=')
  },
}]})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[844,390],[320,568],[1440,900]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    page.setDefaultTimeout(7500)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    await page.addInitScript(state=>{
      window.now=0
      Date.now=()=>window.now
      Object.assign(state,JSON.parse(sessionStorage.getItem('scenario')||'{}'))
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(state))
    },{...newGame(0),elapsed:990000,autoSleep:false,autoLeisure:false,motion:true})
    const press=async selector=>{
      if(selector==='#wool') {
        await page.waitForFunction(()=>document.querySelector('#wool').style.left)
        const [ball,tools]=await Promise.all(['#wool','#bed-tools'].map(id=>page.locator(id).boundingBox()))
        assert.ok(ball.y+ball.height/2<tools.y || ball.x+ball.width/2<tools.x,JSON.stringify({width,ball,tools}))
      }
      return mobile?page.tap(selector):page.click(selector)
    }
    async function reset(scenario) {
      await page.evaluate(s=>sessionStorage.setItem('scenario',JSON.stringify(s)),scenario)
      await page.reload()
      await page.waitForFunction(()=>window.cat)
    }
    const jump=async ms=>{
      await page.evaluate(ms=>window.now+=ms,ms)
      await page.waitForTimeout(320)
    }
    async function spot(place,visible=true) {
      await page.waitForFunction(([place,visible])=>window.cat.place===place && !!window.visiblePet===visible,[place,visible]).catch(async error=>{
        console.error('Expected',place,visible,'got',await page.evaluate(()=>[window.cat,!!window.visiblePet]))
        throw error
      })
      assert.deepEqual(errors,[])
    }
    async function shot(key) {
      if(!process.argv.includes('--preview')) return
      await page.addStyleTag({content:'#toast {visibility:hidden}'})
      await page.mouse.move(0,0)
      await page.waitForTimeout(250)
      await page.screenshot({path:join(process.env.PREVIEW_DIR??tmpdir(),'cat-'+width+'-'+key+'.png')})
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>window.cat)
    await press('#steg')
    await press('[data-jetty]')
    await navigate(page,'#tasks',press)
    await press('[data-duty=leisure]')
    await shot('menu')
    await press('[data-invite=pier]')
    await jump(10500)
    await spot('pier')
    assert.equal(await page.textContent('#work'),'Fischen')
    await shot('pier')
    await navigate(page,'#enter',press)
    await spot('pier',false)
    await press('#to-bedroom')
    await spot('pier',false)
    await press('#wool')
    await press('#to-study')
    await press('#exit')
    await spot('pier')
    await reset({bedroom:true,manualLeisure:'book'})
    await press('#wool')
    await jump(width===844?12500:9400)
    await spot('yarn')
    await shot('yarn')
    await jump(3200)
    await shot('return')
    await jump(14000)
    assert.ok(await page.evaluate(()=>window.cat.basket))
    await shot('basket')
    await jump(16500)
    await jump(3000)
    await spot('knee')
    await shot('knee')
    await reset({journal:{map:1,inside:true},manualLeisure:'write'})
    await press('#tisch')
    await press('[data-invite=chair]')
    await jump(5600)
    await spot('paper')
    await shot('paper')
    await reset({manualLeisure:'benchPipe'})
    await press('#bank')
    await press('[data-invite=meadow]')
    await jump(width===844?9500:8400)
    await spot('meadow')
    await shot('meadow')
    await reset({manualLeisure:'benchPipe'})
    await press('#bank')
    await press('[data-invite=bench]')
    await jump(11000)
    await spot('bench')
    await shot('bench')
    await reset({journal:{map:1,three:2,tide:150000,glass:155000,shore:160000,inside:true},manualLeisure:'watch'})
    await press('#to-bedroom')
    await press('#wool')
    await jump(20000)
    await spot('clue',false)
    await press('#to-study')
    await spot('clue')
    await press('#cat-clue')
    assert.ok(await page.isVisible('[data-action=cat]'))
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'cat, fishing, room changes, yarn, letter, butterfly and clue')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
