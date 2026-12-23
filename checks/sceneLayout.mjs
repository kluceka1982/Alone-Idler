import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { afterMist } from './yearsFixture.mjs'
import { projects } from '../src/game/construction.js'
import { pieces } from '../src/game/recipes.js'
import { HOUR } from '../src/game/supplies.js'

function furnished() {
  const s=afterMist()
  Object.assign(s,{elapsed:300*HOUR+930000,wall:[0,1,2,3,4],wood:80000,fish:21000,coins:140000,
    motion:false,task:null,progress:0,manualLeisure:null,autoSleep:false,light:90,savedAt:0})
  s.journal.inside=false
  s.journal.wood=0
  s.levels={pier:5,lens:5,axe:5}
  for(const key of Object.keys(projects)) s.built[key]??=8*HOUR
  for(const [i,key] of pieces.entries()) s.workshop.pieces[key]={shown:true,at:(90+i*3)*HOUR}
  return s
}

// Measure the elements which would receive a tap, including opaque panels
// and child icons. A geometric intersection alone is not a failed action.
async function targets(page,ids) {
  const samples=await page.evaluate(keys=>keys.map(id=>{
    const button=document.getElementById(id)
    const {x,y,width,height}=button.getBoundingClientRect()
    const hit=(u,v)=>button.contains(document.elementFromPoint(x+u*width,y+v*height))
    let count=0
    for(let i=0;i<20;i++) for(let j=0;j<20;j++) if(hit((i+.5)/20,(j+.5)/20)) count++
    return {id,count,center:hit(.5,.5)}
  }),ids)
  for(const {id,count,center} of samples) {
    assert.ok(center,page.viewportSize().width+' '+id+' center covered')
    if(['to-cliffs','ofen','platte','bench','katzenkorb'].includes(id))
      assert.ok(count>=360,id+' only '+count+'/400')
  }
  return samples
}

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[480,320],[360,480],[412,480],[568,320],[320,568],[844,390],[390,844],[1280,800]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    page.setDefaultTimeout(10000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(s=>{
      Date.now=()=>0
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(s))
    },furnished())
    const press=id=>mobile?page.tap('#'+id):page.click('#'+id)
    async function menu(id,activity) {
      await press(id)
      await page.waitForSelector('#cards [data-break="'+activity+'"]')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#cards',{state:'hidden'})
    }
    const samples=[]
    async function check(room,ids) {
      await page.mouse.move(0,0)
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
      await page.evaluate(()=>document.fonts.ready)
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
      samples.push(...await targets(page,ids))
      if(process.env.PREVIEW_DIR) {
        // The four wall drawings are decoded asynchronously after changing pages.
        if(room==='chartroom') await page.waitForTimeout(350)
        await page.screenshot({path:join(process.env.PREVIEW_DIR,room+'-'+width+'.png')})
      }
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('#to-cliffs')
    await check('coast',['to-cliffs','waldweg','kiefern','door','haustuer','laube','steg','to-bay'])
    if(width===480 || width===320 || !mobile) {
      await menu('laube','covered')
      await menu('waldweg','walk')
      await menu('kiefern','hammock')
    }
    await press('to-cliffs')
    await check('cliffs',['hoehe','from-cliffs'])
    assert.equal(await page.isVisible('#to-cliffs'),false,'coast marker visible in the sky')
    await press('from-cliffs')
    await press('to-bay')
    await check('bay',['bucht','from-bay'])
    assert.equal(await page.isVisible('#to-bay'),false,'coast marker visible in the bay')
    await press('from-bay')
    await press('door')
    await page.waitForFunction(()=>document.getElementById('ofen').style.left)
    await check('study',['ofen','platte','bench','schoner','staffelei','tisch','fenster','scope','desk','exit','to-chartroom','to-bedroom'])
    if(width===480 || width===320 || !mobile) {
      for(const [id,key] of [['ofen','warm'],['schoner','rigging'],['platte','record'],['staffelei','paint'],['fenster','watch']]) await menu(id,key)
      await press('bench')
      await page.waitForSelector('#workshop[open]')
      await page.keyboard.press('Escape')
      await press('glass')
      await page.waitForSelector('#logbook[open]')
      await page.keyboard.press('Escape')
    }
    await press('to-chartroom')
    await press('wall-next')
    await page.waitForFunction(()=>document.getElementById('chart-table').style.left)
    await check('chartroom',['chart-table','wall-papers','wall-books','wall-next','from-chartroom'])
    await press('chart-table')
    await page.waitForSelector('#logbook[open]')
    await page.keyboard.press('Escape')
    await press('from-chartroom')
    await press('to-bedroom')
    await page.waitForFunction(()=>document.getElementById('katzenkorb').style.left)
    await check('bedroom',['katzenkorb','schaukelstuhl','wool','lichtkreis','sessel','sleep','decorate','to-study'])
    if(width===320) {
      await page.setViewportSize({width:568,height:320})
      await check('rotated',['katzenkorb','schaukelstuhl','to-study'])
      await page.setViewportSize({width,height})
    }
    await press('to-study')
    await press('exit')
    await press('plus')
    await page.locator('#scene').press('ArrowRight')
    await page.locator('#scene').press('ArrowUp')
    await targets(page,['to-cliffs','waldweg','kiefern','laube'])
    await press('zoom')
    await targets(page,['to-cliffs','to-bay'])
    assert.deepEqual(errors,[])
    console.log(width+' × '+height, samples.filter(t=>['to-cliffs','ofen','platte','bench','katzenkorb'].includes(t.id)).map(t=>t.id+' '+t.count+'/400').join(', '))
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
