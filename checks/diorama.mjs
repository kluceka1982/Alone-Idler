import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

// Drive the production tick with a controlled clock, including long jumps.
// Rendering and actual input run in Chrome.
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false},plugins:[{
  name:'long-watch',
  transform(code,id) {
    if(id.endsWith('/src/main.js')) return code+'\nwindow.watch={state,view,leisure,tick}'
    if(id.endsWith('/src/scene.js')) return code
      .replace('const pose = keeperPose(', 'const pose = window.keeper = keeperPose(')
      .replace('const current = frame.step(', 'const current = window.frame = frame.step(')
  },
}]})
await server.listen()
let browser

async function compareWatches(browser) {
  const runs=[]
  for(const autoLeisure of [true,false]) {
    const page=await browser.newPage({locale:'de-DE'})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.addInitScript(game=>{
      window.now=0
      Date.now=()=>window.now
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(game))
    },{...newGame(0),elapsed:640000,autoLeisure,bedroom:true,motion:true,oil:1,
      journal:{map:1,inside:true},diorama:{camera:'follow',introduced:true}})
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>window.frame && watch.view.room==='bedroom')
    await page.click('#settings')
    await page.click('#diorama-tab')
    await page.click('#start-diorama')
    const advanceTo=ms=>page.evaluate(end=>{
      while(window.now<end) {
        window.now+=5000
        watch.tick()
      }
    },ms)
    await advanceTo(330000)
    await page.waitForFunction(()=>frame.elapsed===970000 && frame.wonder?.key==='migration')
    assert.equal(await page.evaluate(()=>watch.view.room),autoLeisure?'bedroom':'coast')
    await advanceTo(3600000)
    const saved=await page.evaluate(()=>{
      window.dispatchEvent(new Event('pagehide'))
      const {autoLeisure,...game}=JSON.parse(localStorage.getItem('licht-ueber-der-see:v1'))
      return game
    })
    assert.ok(saved.journal.migration && saved.journal.rainbow && saved.slept)
    runs.push(saved)
    await page.close()
    assert.deepEqual(errors,[])
  }
  assert.deepEqual(runs[0],runs[1])
  console.log('OK matching saves after one hour following different rooms, including migration and rainbow')
}

async function checkStorm(browser) {
  const page=await browser.newPage({locale:'de-DE'})
  await page.addInitScript(enterGameOnLoad)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(game=>{
    window.now=0
    Date.now=()=>window.now
    localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(game))
  },{...newGame(0),elapsed:3340000,autoSleep:false,autoLeisure:false,motion:true})
  const sample=async seconds=>{
    await page.evaluate(t=>{window.now=t*1000; watch.tick()},seconds)
    await page.waitForFunction(t=>frame.elapsed===3340000+t*1000,seconds)
    return page.evaluate(()=>window.keeper)
  }
  for(const [place,key] of [['bank','bench'],['steg','jetty']]) {
    await page.goto(server.resolvedUrls.local[0])
    await page.click('#'+place)
    await page.click('[data-break='+key+']')
    const seated=await sample(18)
    assert.ok((await sample(24)).handY<seated.handY)
    assert.ok((await sample(37)).x>seated.x)
    assert.equal((await sample(38)).indoor.room,'study')
    await sample(60)
    await page.click('#bank')
    assert.equal(await page.textContent('[data-break=bench] small'),'Nach dem Sturm')
    await page.keyboard.press('Escape')
    await navigate(page,'#enter')
    assert.equal((await sample(140)).indoor.place,'fenster')
    assert.equal((await sample(195)).indoor.place,'fenster')
    assert.equal((await sample(201)).indoor,undefined)
  }
  await page.close()
  assert.deepEqual(errors,[])
  console.log('OK bench and pier, weather gesture, walk home, shelter and clearing')
}

try {
  browser=await chromium.launch({channel:'chrome'})
  await compareWatches(browser)
  await checkStorm(browser)
  for(const [width,height] of [[1280,800],[320,568],[844,390]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    page.setDefaultTimeout(7500)
    const errors=[]
    page.on('pageerror',error=>{errors.push(error.message); console.error(error)})
    await page.addInitScript(game=>{
      window.now=JSON.parse(localStorage.getItem('licht-ueber-der-see:v1'))?.savedAt??0
      Date.now=()=>window.now
      if(!localStorage.getItem('licht-ueber-der-see:v1')) localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(game))
    },{...newGame(0),elapsed:990000,motion:true,autoSleep:false,light:98,
      journal:{map:1,three:2,tide:150000,glass:155000,shore:160000,cat:161000,inside:false}})
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    const menu=async()=>{await press('#settings');await press('#diorama-tab')}
    const advance=ms=>page.evaluate(delta=>{window.now+=delta;window.watch.tick()},ms)
    const room=()=>page.evaluate(()=>window.watch.view.room)
    const shot=async label=>{
      if(!process.argv.includes('--preview')) return
      await page.screenshot({path:join(process.env.PREVIEW_DIR??tmpdir(),'watch-'+width+'-'+label+'.png')})
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>window.watch && document.querySelector('#bank').style.left)
    await advance(181000)
    assert.equal(await page.isVisible('#leave-diorama'),false)
    await menu()
    assert.equal(await page.inputValue('#watch-camera'),'stay')
    assert.equal(await page.inputValue('#watch-delay'),'3')
    assert.equal(await page.inputValue('#watch-tempo'),'calm')
    assert.equal(await page.inputValue('#watch-weather'),'strong')
    await shot('menu')
    assert.ok(await page.locator('#guide').evaluate(el=>el.scrollWidth<=el.clientWidth))
    await page.selectOption('#watch-delay','1')
    await page.selectOption('#watch-tempo','lively')
    await page.selectOption('#watch-weather','natural')
    await press('#watch-auto')
    await press('#start-diorama')
    assert.ok(await page.isVisible('#diorama-hint'))
    await advance(600000)
    assert.equal(await room(),'coast')
    assert.equal(await page.evaluate(()=>watch.leisure.current),null)
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#panel')).opacity==='0')
    await shot('start')
    await page.keyboard.press('ArrowRight')
    assert.equal(await room(),'study')
    assert.ok(await page.isVisible('.last-room'))
    await page.keyboard.press('Escape')
    assert.equal(await room(),'study')
    assert.equal(await page.isVisible('#leave-diorama'),false)
    await press('#exit')
    await menu()
    await page.selectOption('#watch-camera','rare')
    await press('#start-diorama')
    assert.equal(await page.isVisible('#diorama-hint'),false)
    await advance(479999)
    assert.equal(await room(),'coast')
    await advance(1)
    assert.equal(await room(),'study')
    assert.equal(await page.evaluate(()=>watch.state.journal.return),undefined)
    assert.ok(await page.isVisible('#beacon-warning'))
    await page.waitForFunction(()=>!document.querySelector('.last-room'))
    await shot('warning')
    await page.keyboard.press('ArrowRight')
    assert.equal(await room(),'bedroom')
    await advance(479999)
    assert.equal(await room(),'bedroom')
    await advance(1)
    assert.equal(await room(),'coast')
    const tasks=await page.locator('#tasks').boundingBox()
    const point=[tasks.x+tasks.width/2,tasks.y+tasks.height/2]
    if(mobile) await page.touchscreen.tap(...point)
    else await page.mouse.click(...point)
    assert.equal(await page.isVisible('#cards'),false)
    assert.equal(await page.isVisible('#leave-diorama'),false)
    await advance(600000)
    assert.equal(await room(),'coast')
    await page.reload()
    await page.waitForFunction(()=>window.watch && document.querySelector('#bank').style.left)
    await menu()
    assert.equal(await page.inputValue('#watch-camera'),'rare')
    assert.equal(await page.isChecked('#watch-auto'),false)
    await page.selectOption('#watch-camera','follow')
    await page.keyboard.press('Escape')
    await navigate(page,'#tasks',press)
    await press('[data-duty=leisure]')
    await press('[data-break=write]')
    await menu()
    const full=!mobile && await page.isVisible('#fullscreen-diorama')
    await press(full?'#fullscreen-diorama':'#start-diorama')
    if(full) await page.waitForFunction(()=>document.fullscreenElement)
    await advance(299999)
    assert.equal(await room(),'coast')
    await advance(1)
    assert.equal(await room(),'study')
    await press('#leave-diorama')
    assert.equal(await page.evaluate(()=>watch.leisure.current.key),'write')
    if(full) await page.waitForFunction(()=>!document.fullscreenElement)
    await press('#tisch')
    await press('[data-stop]')
    await menu()
    await page.selectOption('#watch-camera','rare')
    await press('#watch-auto')
    await press('#start-diorama')
    const history=await page.evaluate(()=>{
      const {view,tick,state}=window.watch
      const changes=[{room:view.room,at:0}]
      const activities=new Set()
      for(let ms=5000;ms<=3600000;ms+=5000) {
        window.now+=5000
        tick()
        if(watch.leisure.current) activities.add(watch.leisure.current.key)
        if(view.room!==changes.at(-1).room) changes.push({room:view.room,at:ms})
      }
      return {changes,task:state.task,activities:[...activities]}
    })
    assert.equal(history.task,null)
    assert.ok(history.activities.length>=3)
    assert.equal(history.changes.length,8)
    await page.keyboard.press('Escape')
    await press('#settings')
    await press('#motion')
    await press('#diorama-tab')
    await press('#start-diorama')
    const here=await room()
    await page.evaluate(()=>{
      window.now+=30*60000
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.equal(await room(),here)
    await page.keyboard.press('ArrowLeft')
    assert.notEqual(await room(),here)
    assert.equal(await page.locator('.last-room').count(),0)
    await page.keyboard.press('Escape')
    await page.close()
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'input, settings, camera, warning and 60 simulated minutes',full?'with fullscreen':'')
  }
} finally {
  await browser?.close()
  await server.close()
}
