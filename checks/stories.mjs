import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { advance } from '../src/game/rules.js'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const hour=process.argv.includes('--hour')
const server=await createServer({cacheDir:hour?'node_modules/.vite-stories':'node_modules/.vite',
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false},plugins:[{
    name:'stories',
    transform(code,id) {
      if(id.endsWith('/src/main.js')) return code+'\nwindow.watch={state,leisure,view,tick}'
      if(id.endsWith('/src/scene.js')) return code
        .replace('baskingSeal(sea,','const seal=baskingSeal(sea,')
        .replace('accompany(pose,cat,current)',
          'accompany(pose,cat,current); window.story={frame:current,seal,pose,cat,number:(window.story?.number??0)+1}')
      if(id.endsWith('/src/art/bedroom.js')) return code.replace('const visitor=mothAt(', 'const visitor=window.moth=mothAt(')
    },
  }]})
await server.listen()
let browser
const errors=[]
async function open(width,height) {
  const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
  await page.addInitScript(enterGameOnLoad)
  page.on('pageerror',err=>{errors.push(err.message); console.error(err)})
  await page.addInitScript(({game,hour})=>{
    if(!hour) {
      window.now=0
      Date.now=()=>window.now
    }
    game.savedAt=Date.now()
    localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(game))
  },{game:{...newGame(0),elapsed:990000,motion:true,autoSleep:hour,autoLeisure:hour,oil:1,
    diorama:{camera:'follow',introduced:true}},hour})
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.story && window.watch)
  return page
}

// Start with a known encounter, then leave both characters and the camera
// to their ordinary routines. Never override the clock in this mode.
async function realWatch() {
  const page=await open(960,600)
  await page.click('#settings')
  await page.click('#diorama-tab')
  await page.click('#start-diorama')
  const baseline=await page.evaluate(()=>{
    const {state,leisure}=watch
    if(!leisure.start('benchPipe',false)) throw Error('Pipe unavailable')
    leisure.cat.restore({visit:{place:'bench',from:'study',since:state.elapsed,until:state.elapsed+205000}})
    return state
  })
  const started=performance.now()
  let previous=0,last='',sample
  const rooms=new Set(),places=new Set(),activities=new Set()
  console.log('Started',new Date().toISOString(),baseline.elapsed)
  do {
    await page.waitForTimeout(5000)
    sample=await page.evaluate(()=>{
      const {state,leisure,view}=watch
      const {cat,number,frame,pose}=story
      const save=JSON.parse(localStorage.getItem('licht-ueber-der-see:v1'))
      return {state,number,room:view.room,key:leisure.scene?.key??pose.task??'idle',
        place:cat.place??'travel',action:cat.action,elapsed:frame.elapsed,saved:save.elapsed,
        hidden:document.hidden,active:!!document.querySelector('.watching')}
    })
    const {number,room,key,place,action,elapsed,saved}=sample
    assert.deepEqual(errors,[])
    assert.ok(!sample.hidden && sample.active && number>previous && elapsed-saved<15000,JSON.stringify(sample))
    previous=number
    const event=[room,key,place,action].join(' ')
    if(last!==event) console.log(Math.round((performance.now()-started)/1000),event)
    last=event
    rooms.add(room)
    places.add(place)
    activities.add(key)
    if(key==='bench' && place==='bench' && action==='sleep') activities.add('together')
  } while(performance.now()-started<3600000)
  assert.ok(Math.abs(sample.elapsed-baseline.elapsed-(performance.now()-started))<5000)
  const expected=structuredClone(baseline)
  advance(expected,sample.state.savedAt)
  for(const key of ['wood','fish','coins','light','oil','slept','campfire','energy']) {
    assert.equal(sample.state[key],expected[key],key)
  }
  assert.ok(activities.has('together') && activities.size>=4 && places.size>=3 && rooms.size>=2)
  console.log('OK real hour',new Date().toISOString(),sample.number,'frames',Array.from(rooms),Array.from(activities),Array.from(places))
}

// Recreate each visit at a known instant. The rain sequence below runs
// continuously from the pier until both characters are at the window.
async function checkStories() {
  for(const [w,h] of [[1440,900],[320,568],[844,390]]) {
    const page=await open(w,h)
    await page.addStyleTag({content:'#toast {visibility:hidden}'})
    const sample=async(name,options)=>{
      const prev=await page.evaluate(opts=>{
        const {state,leisure,view,tick}=watch
        if(opts.start!=null) {
          leisure.stop()
          Object.assign(state,{elapsed:opts.start*1000,campfire:opts.fire?60000:0,
            motion:!opts.still,plot:opts.plot??0,store:opts.plot?2:0})
          tick()
          if(opts.key && !leisure.start(opts.key)) throw Error(opts.key)
          leisure.cat.restore({visit:{place:opts.cat,since:state.elapsed,until:state.elapsed+300000}},leisure.scene)
        }
        if(opts.room || opts.start!=null) view.frameRoom(opts.room??'coast')
        window.now+=opts.ms
        tick()
        return story.number
      },options)
      await page.waitForFunction(prev=>story.number>prev && story.frame.elapsed===watch.state.elapsed,prev)
      assert.deepEqual(errors,[])
      if(name && process.argv.includes('--preview')) {
        await page.waitForTimeout(150)
        await page.screenshot({path:join(process.env.PREVIEW_DIR??tmpdir(),'story-'+w+'-'+name+'.png')})
      }
      return page.evaluate(()=>({cat:story.cat,pose:story.pose,key:watch.leisure.scene?.key,seal:story.seal,moth:window.moth,
        cover:story.frame.snowCover,heat:story.frame.seasonal.heat,crickets:story.frame.seasonal.crickets}))
    }
    const pipe=await sample('pipe',{start:990,cat:'bench',key:'benchPipe',ms:116000})
    assert.ok(pipe.pose.ember<1)
    assert.equal(pipe.cat.action,'sleep')
    assert.equal(pipe.cat.makeRoom,8)
    assert.equal((await sample(null,{ms:4000})).key,'bench')
    const camp=await sample('camp',{start:990,cat:'camp',fire:true,ms:4100})
    assert.ok(camp.pose.stretch===1 && camp.cat.action==='sleep')
    const snow=await sample('snow',{start:20980,cat:'door',ms:7200})
    assert.ok(snow.cover && snow.cat.track && snow.pose.rise===1)
    assert.equal((await sample(null,{ms:10000})).pose.rise,undefined)
    const calm=await sample('still',{start:20980,cat:'door',still:true,ms:6000})
    assert.equal(calm.pose.rise,1)
    assert.deepEqual((await sample(null,{ms:18000})).pose,calm.pose)
    const gull=await sample('gull',{start:990,cat:'pier',ms:6800})
    assert.equal(gull.cat.action,'stalk')
    assert.ok((await sample(null,{ms:2800})).cat.gull.flight>0)
    const meadow=await sample('stone',{start:990,cat:'meadow',ms:23000})
    assert.equal(meadow.cat.roll,1)
    const bees=await sample('bees',{start:11053,plot:1,key:'blossoms',cat:'study',ms:6000})
    assert.ok(bees.heat>.5)
    const evening=await sample('seal',{start:7178,cat:'study',ms:6000})
    assert.ok(evening.crickets>.5 && evening.seal)
    const book=await sample('moth',{start:7178,cat:'study',room:'bedroom',key:'book',ms:6000})
    assert.equal(book.moth.look,1)
    const knee=await sample('knee',{start:990,cat:'knee',room:'bedroom',key:'book',ms:20000})
    assert.ok(knee.cat.place==='knee' && !knee.moth)
    await sample(null,{start:40,cat:'pier',key:'jetty',ms:22000})
    await sample(null,{ms:3000})
    const home=await sample('steps',{ms:18400})
    assert.ok(home.cat.waiting && home.pose.homeward)
    const inside=await sample(null,{ms:1700})
    assert.ok(inside.pose.indoor && inside.cat.waiting)
    await sample(null,{ms:2000})
    const window=await sample('window',{ms:12500,room:'study'})
    assert.equal(window.key,'shelter')
    assert.ok(window.cat.window)
    await page.close()
    console.log('OK',w,h,'shared gestures, seasonal encounters, walk home, still pose')
  }
}

try {
  browser=await chromium.launch({channel:'chrome'})
  if(hour) await realWatch()
  else await checkStories()
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  await server.close()
}
