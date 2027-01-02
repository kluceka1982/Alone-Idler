import { navigate } from './watchNavigation.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { chapters } from '../src/game/chapters.js'
import { DAY } from '../src/game/calendar.js'
import { enterGameOnLoad } from './enterGame.mjs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Put four seasons of unclaimed finds on the same shore. Check the real
// touch targets including the camera transform, inventory and toolbar.
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false},
  plugins:[{name:'discovery-fixture',transform(code,id) {
    if(id.endsWith('/src/main.js')) return code+'\nwindow.watch={state,view,ui}'
    if(id.endsWith('/src/art/discoveries.js')) return code.replace('if(!spots.size) return',
      'window.glints=[...spots.keys()]; if(!spots.size) return')
  }}]})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  const keys=chapters.flatMap(c=>c.steps.map(s=>s.key))
  for(const [width,height] of [[320,568],[568,320],[844,390],[1440,900]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    page.setDefaultTimeout(6000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(enterGameOnLoad)
    await page.addInitScript(()=>{Date.now=()=>100000})
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>window.watch && document.querySelector('#door').style.left)
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    async function cleared(key) {
      await page.waitForFunction(k=>window.glints && !glints.includes(k) &&
        !document.querySelector('[data-discovery="'+k+'"]'),key)
    }
    async function setUp(key,room) {
      await page.evaluate(({key,room,keys,elapsed})=>{
        const {state,view,ui}=watch
        const journal={map:0,three:0,tide:0,glass:0,shore:0,cat:0,return:0,cup:0,cleared:true,
          fish:0,catch0:0,catch2:0,pier:0,beach1:0,beach3:0}
        for(const k of keys.slice(0,keys.indexOf(key))) journal[k]=0
        Object.assign(state,{plot:2,store:5,elapsed,motion:false,autoSleep:false,journal})
        Object.assign(state.built,{landing:0,boathouse:0,rowboat:0,hive:0,fogBell:0,observatory:0})
        if(room==='chartroom') state.built.chartroom=0
        state.levels.pier=1
        view.frameRoom(room)
        ui.update()
      },{key,room,keys,elapsed:1300*DAY})
      await page.waitForSelector('[data-discovery='+key+']')
    }
    await setUp('keel','coast')
    if(process.argv.includes('--screenshots')) await page.screenshot({path:join(tmpdir(),'alone-finds-'+width+'.png')})
    const hits=await page.locator('#world [data-discovery]').evaluateAll(nodes=>nodes.map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect()
      const top=document.elementFromPoint(x+width/2,y+height/2)
      return [el.dataset.discovery,top?.dataset.discovery??top?.id,x,y]
    }))
    assert.equal(hits.length,15)
    assert.deepEqual(hits.filter(([key,actual])=>key!==actual),[],width+'px '+JSON.stringify(hits))
    // Both books must clear the old spot, even with other seasons waiting.
    const old=[await page.locator('[data-discovery=keel]').boundingBox()]
    assert.ok(await page.evaluate(()=>['keel','post0','sky0','beach0'].every(k=>glints.includes(k))))
    await navigate(page,'#journal',press)
    await press('[data-page=diary]')
    await press('[data-action=keel]')
    await cleared('keel')
    await press('[data-page=album]')
    await press('[data-action=season-0]')
    for(const [slot,key] of [[5,'post0'],[6,'sky0'],[2,'beach0']]) {
      old.push(await page.locator('[data-discovery='+key+']').boundingBox())
      await press('[data-action=slot-'+slot+']')
      await press('[data-action=gather]')
      await cleared(key)
    }
    await page.keyboard.press('Escape')
    assert.deepEqual(await page.evaluate(boxes=>boxes.map(({x,y,width,height})=>
      document.elementFromPoint(x+width/2,y+height/2)?.dataset.discovery??null),old),old.map(()=>null))
    await press('[data-discovery=bee0]')
    await press('[data-action=find-bee3]')
    await press('[data-action=gather]')
    assert.ok(await page.evaluate(()=>watch.state.journal.bee3Trace!==undefined))
    await page.keyboard.press('Escape')
    await press('[data-discovery=bee0]')
    assert.equal(await page.locator('[data-action=find-bee3]').count(),0)
    await press('[data-action=gather]')
    await cleared('bee0')
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-discovery=bee1]')
    for(const key of ['sky1','post2','rare3']) {
      await press('[data-discovery='+key+']')
      await page.waitForFunction(k=>watch.state.journal[k]!==undefined,key)
      await cleared(key)
    }
    for(const [key,room] of [['scope','study'],['dream','study'],['notches','bay'],['boatPrint','bay'],
        ['copies','study'],['reply','cliffs'],['starChart','cliffs'],['twoPlaces','chartroom']]) {
      await setUp(key,room)
      await press('[data-discovery='+key+']')
      await press('[data-action='+key+']')
      assert.ok(await page.evaluate(k=>watch.state.journal[k]!==undefined,key))
      await cleared(key)
      await page.keyboard.press('Escape')
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'simultaneous finds, late collection, study, bay, cliffs and chartroom')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
