import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const preview=process.argv.includes('--preview')
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1440,900],[320,568],[844,390]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',error=>{errors.push(error.message);console.error(error)})
    page.setDefaultTimeout(7500)
    await page.addInitScript(state=>{
      window.islandNow=0
      Date.now=()=>window.islandNow
      if(sessionStorage.getItem('nap')) {
        state.elapsed=1345000
        state.journal={map:1,inside:true}
        state.manualLeisure='write'
        state.motion=false
      }
      if(sessionStorage.getItem('clue')) {
        state.journal={map:1,three:2,tide:150000,glass:160000,shore:170000,inside:true}
        state.manualLeisure='write'
        state.motion=false
      }
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(state))
    },{...newGame(0),elapsed:990000,autoSleep:false,motion:true})
    await page.goto(server.resolvedUrls.local[0])
    if(preview) await page.addStyleTag({content:'#toast { visibility:hidden }'})
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    async function choose(place,key) {
      await page.waitForFunction(id=>document.getElementById(id).style.left,place)
      await press('#'+place)
      const cards=page.locator('#cards')
      assert.ok(await cards.evaluate(el=>{
        const {left,right,top,bottom}=el.getBoundingClientRect()
        return left>=0 && right<=innerWidth+1 && top>=0 && bottom<=innerHeight+1 && el.scrollWidth<=el.clientWidth
      }),place+' at '+width)
      await press('[data-break='+key+']')
      assert.ok(await cards.isHidden())
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).manualLeisure),key)
      assert.deepEqual(errors,[])
    }
    async function shot(key) {
      if(!preview) return
      await page.mouse.move(0,0)
      await page.waitForTimeout(300)
      await page.screenshot({path:join(process.env.PREVIEW_DIR??tmpdir(),'keeper-'+width+'-'+key+'.png')})
    }
    const jump=async ms=>{
      await page.evaluate(ms=>window.islandNow+=ms,ms)
      await page.waitForTimeout(250)
    }
    // Sample the canvas itself so a changed button or toast cannot pass for
    // a change in posture. Hold both the clock and motion still.
    async function still() {
      await page.waitForTimeout(300)
      return page.locator('#scene').evaluate(canvas=>{
        const copy=document.createElement('canvas')
        copy.width=320
        copy.height=240
        copy.getContext('2d').drawImage(canvas,0,0,320,240)
        return copy.toDataURL()
      })
    }
    await navigate(page,'#tasks',press)
    await press('[data-duty=leisure]')
    await press('[data-break=write]')
    assert.ok(await page.isHidden('#entry'))
    await press('#current')
    await press('[data-study]')
    await page.waitForFunction(()=>document.querySelector('#tisch').style.left)
    await shot('write')
    await choose('tisch','deskTea')
    await jump(5000)
    await shot('tea')
    await choose('tisch','letters')
    await shot('letters')
    await choose('tisch','chart')
    await shot('chart')
    await choose('fenster','watch')
    await shot('watch')
    await press('#current')
    await press('[data-break=book]')
    assert.ok(await page.isHidden('#bedroom'))
    await press('#current')
    await press('[data-bedroom]')
    await page.waitForFunction(()=>document.querySelector('#sessel').style.left)
    await shot('book')
    await jump(4700)
    await shot('page')
    await jump(16300)
    await shot('pet')
    await choose('sessel','doze')
    await shot('doze')
    await choose('sessel','sky')
    await shot('sky')
    await choose('sessel','book')
    await jump(329000)
    assert.match(await page.textContent('#work'),/im Sessel/)
    await shot('book-evening')
    await press('#settings')
    await page.selectOption('#art-preview','1')
    await press('#motion')
    await page.keyboard.press('Escape')
    const reading=await still()
    assert.ok(reading===await still(),'reading pose must freeze')
    await shot('book1')
    await choose('sessel','sky')
    const looking=await still()
    assert.ok(looking!==reading,'looking up must replace the reading pose')
    assert.ok(looking===await still(),'sky pose must freeze')
    await shot('sky1')
    await choose('sessel','doze')
    const dozing=await still()
    assert.ok(reading!==dozing && looking!==dozing,'dozing needs its own pose')
    await press('#to-study')
    await choose('tisch','write')
    await shot('write1')
    // Start a separate visit with the cat already curled up upstairs.
    await page.evaluate(()=>sessionStorage.setItem('nap','yes'))
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#tisch').style.left)
    await press('#settings')
    await page.selectOption('#art-preview','1')
    await page.keyboard.press('Escape')
    const desk=await still()
    await choose('fenster','watch')
    const horizon=await still()
    assert.ok(horizon!==desk,'watching the horizon must replace the writing pose')
    assert.ok(horizon===await still(),'the window pose must freeze without motion')
    await shot('watch1')
    await press('#to-bedroom')
    await choose('sessel','book')
    assert.match(await page.textContent('#work'),/Bettrand/)
    await shot('bed')
    const bedside=await still()
    await choose('sessel','sky')
    assert.match(await page.textContent('#work'),/Bettrand/)
    assert.ok(bedside!==await still(),'looking up at the bedside must replace the reading pose')
    await shot('bed-sky')
    await press('#settings')
    await page.selectOption('#art-preview','4')
    await press('#motion')
    await page.keyboard.press('Escape')
    await press('#to-study')
    await choose('tisch','write')
    await shot('write-evening')
    await jump(215000)
    await shot('write-night')
    await press('#to-bedroom')
    await choose('sessel','book')
    await shot('book-night')
    await press('#sleep')
    await page.waitForSelector('html.asleep')
    await shot('sleep')
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).manualLeisure),undefined)
    await page.evaluate(()=>{
      sessionStorage.removeItem('nap')
      sessionStorage.setItem('clue','yes')
    })
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#cat-clue').style.left)
    const writing=await still()
    await choose('fenster','watch')
    assert.ok(writing!==await still(),'window and desk poses look identical')
    await press('#cat-clue')
    assert.ok(await page.isVisible('[data-action=cat]'))
    assert.deepEqual(errors,[])
    await page.close()
    console.log('OK',width,height)
  }
} finally {
  await browser?.close()
  await server.close()
}
