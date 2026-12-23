import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { furniture, bedroomPieces, outdoor } from '../src/game/workshop.js'

const record=process.argv.includes('--baseline')
const figureSamples=process.argv.includes('--figures') || process.argv.includes('--samples-4x')
const terrainSamples=figureSamples || process.argv.includes('--terrain')
const roomSamples=figureSamples || process.argv.includes('--rooms')
const samplePrefix='/figures-4x-'
const quick=process.argv.includes('--quick')
const dir='checks/graphics'
// Only frames changed since the historical PNGs and the 4× comparison.
const dioramaFile=dir+'/diorama-hashes.json'
const dioramaHashes=record?{}:JSON.parse(await readFile(dioramaFile))
// Keep the original room images available for the historical comparison.
const bedroomFile=dir+'/bedroom-hashes.json'
const bedroomHashes=record?{}:JSON.parse(await readFile(bedroomFile))
async function checkImage(path,bytes,update=false) {
  const file=path.slice(dir.length+1)
  if(update || (roomSamples && file.includes('-bedroom-'))) delete dioramaHashes[file]
  if(dioramaHashes[file]) {
    assert.equal(createHash('sha256').update(bytes).digest('hex'),dioramaHashes[file],file)
    return
  }
  if(file.includes('-bedroom-')) {
    const hash=createHash('sha256').update(bytes).digest('hex')
    if(roomSamples) bedroomHashes[file]=hash
    else assert.equal(hash,bedroomHashes[file],file)
  } else if(update) await writeFile(path,bytes)
  else assert.ok(bytes.equals(await readFile(path)),file)
}

const finalCheck=process.argv.includes('--final')
const homeCheck=process.argv.includes('--home')
const sizes=[['desktop',1440,900],['mobile',390,844]]
if(finalCheck) sizes.push(['landscape',844,390])
const rooms=['coast','study','bedroom']
const scenes=[
  ['rain',90000],['night',270000],['fog',630000],['summer',11100000],
  ['snow',26550000],['lightning',3746840],['autumn',16755000],
  ['dark',270000,0,0,false,0],['foundation',990000,0,0,true],
  ['garden',990000,1],['construction',990000,1,1,true],['finished',990000,2],
]
// Append extra transitions without changing the animation times of the
// original 52 reference images or updating the historical baseline.
const transitions=[['storm',3400000],['drips',220000],['frost',20590000],['drizzle',11220000]]
const seed={...newGame(0),autoSleep:false,motion:true,light:100,task:'fish',progress:3400,
  levels:{axe:1,pier:1,lens:2}}
const server=await createServer({
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false},
  plugins:[{
    name:'graphics-check',
    transform(code,id) {
      if(id.endsWith('/src/main.js')) return code+'\nwindow.sample={state,view,ui}'
      if(id.endsWith('/src/scene.js')) return code
        .replace('const app = new Application()', 'const app = window.stageApp = new Application()')
        .replace('app.init({ canvas','app.init({ autoStart:false, canvas')
        .replace('const current = frame.step(', 'const current = window.frame = frame.step(')
        .replace('world.x = current.x', 'window.sceneWorld = world; world.x = current.x')
        .replace('const sight=updateWeather(', 'const sight=window.sight=updateWeather(')
        .replace('seasonalShore(front,', 'if(!window.historicalShore) seasonalShore(front,')
        .replace('animate(sea,world,mirror,current)', 'window.mirror=mirror; animate(sea,world,mirror,current)')
        .replace('const pose = keeperPose(', 'const pose = window.pose = keeperPose(')
        .replace('const cat = stepCat(', 'const cat = window.petPose = stepCat(')
    },
  }],
})
await server.listen()
let browser

async function setup(page,scale) {
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.stageApp?.stage?.children.length && window.sample)
  assert.equal(await page.inputValue('#art-preview'),'4')
  if(scale!==4) {
    await page.click('#settings')
    await page.selectOption('#art-preview',String(scale))
    await page.keyboard.press('Escape')
  }
  await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const {ticker}=stageApp
    ticker.maxFPS=0
    ticker.speed=0
    ticker.update(performance.now())
    window.visit=room=>{
      if(sample.view.bedroom && room!=='bedroom') document.querySelector('#to-study').click()
      if(sample.view.inside!==(room!=='coast')) document.querySelector('#enter').click()
      if(!sample.view.bedroom && room==='bedroom') document.querySelector('#to-bedroom').click()
    }
  })
}

async function capture(page,scene,room) {
  return page.evaluate(({scene,room})=>{
    const [,elapsed,plot=2,pier=1,building=false,light=100]=scene
    const {state}=sample
    visit(room)
    Object.assign(state,{elapsed,plot,store:plot*2+(building?2:0),jobs:building?{[plot?'greenhouse':'garden']:elapsed+10000}:{},light})
    state.levels.pier=pier
    const {ticker,canvas}=stageApp
    ticker.speed=room==='coast'?5:0
    ticker.update(ticker.lastTime+100)
    const {time,driftTime,shift,rain,snow,clouds,fog,wind,flash,snowCover,sky,date}=frame
    const meta={elapsed,plot,pier,building,light,time,driftTime,shift,rain,snow,clouds,fog,wind,
      flash,snowCover,daylight:sky.daylight,day:date.day,hours:date.hours}
    const controls=['door','arch','map','glass','cat-clue','cup','scope','desk','bench']
      .map(id=>document.getElementById(id).style.cssText)
    const pane=room==='coast'?null:stageApp.stage.children.find(group=>group.label===(room==='study'?'room':'bedroom'))
      .children.find(s=>s.visible)
    if(pane && pane.scale.x!==(stageApp.renderer.resolution===4 ? .25 : 1)) throw Error('Wrong glass scale')
    const glass=pane?.texture.source.resource.toDataURL()
    return {meta,png:canvas.toDataURL().split(',')[1],glass,controls,width:canvas.width,height:canvas.height,
      state:JSON.stringify(state),frame:JSON.stringify(frame),pose:JSON.stringify(window.pose),cat:JSON.stringify(window.petPose)}
  },{scene,room})
}

// Isolate the petals and puddle rings added after the original rain PNGs.
async function checkHistoricalShore(page,file) {
  const png=await page.evaluate(()=>{
    const {ticker,canvas}=stageApp
    ticker.speed=0
    window.historicalShore=true
    ticker.update(ticker.lastTime+100)
    window.historicalShore=false
    return canvas.toDataURL().split(',')[1]
  })
  await checkImage(dir+'/bare-'+file,Buffer.from(png,'base64'))
}

// Three fishing phases, two axe positions, lamp, catch, camp and channel.
async function figures(page) {
  return page.evaluate(async()=>{
    const {ticker,canvas,stage}=stageApp
    const {state}=sample
    const {archX}=await import('/src/art/anchors.js')
    const sheet=document.createElement('canvas')
    const scale=stageApp.renderer.resolution
    const w=80,h=68
    sheet.width=3*w*scale
    sheet.height=3*h*scale
    const ctx=sheet.getContext('2d')
    const poses=[]
    ticker.speed=0
    visit('coast')
    Object.assign(state,{elapsed:990000,motion:true,light:84,store:5,plot:2,campfire:0})
    function shot(task,progress,x,y) {
      Object.assign(state,{task,progress})
      ticker.update(ticker.lastTime+100)
      const cutters=stage.children.find(g=>g.label==='woodcutter').children.filter(s=>s.visible)
      if(cutters.length!==(task==='wood'?1:0) || cutters.some(s=>s.scale.x!==1/scale ||
        s.x!==frame.x+pose.x-12 || s.y!==frame.y+pose.y-32)) throw Error('Wrong clearing pose')
      const i=poses.length
      const sw=task===null && state.buoys?110:w,sh=sw*h/w
      const u=Math.min(canvas.width/scale-sw,Math.max(0,sw>w?archX(canvas.width/scale)-39:frame.x+pose.x-x))
      const v=Math.min(canvas.height/scale-sh,Math.max(0,sw>w?frame.y:frame.y+pose.y-y))
      ctx.drawImage(canvas,scale*u,scale*v,sw*scale,sh*scale,i%3*w*scale,Math.floor(i/3)*h*scale,w*scale,h*scale)
      poses.push({pose,cat:window.petPose,frame,state:JSON.stringify(state)})
    }
    shot('fish',560,55,50)
    shot('fish',3900,60,37)
    shot('fish',7320,53,48)
    shot('wood',820,40,47)
    shot('wood',1340,40,47)
    shot('light',1900,47,37)
    const feeding=Object.getOwnPropertyDescriptor(sample.view,'feeding')
    Object.defineProperty(sample.view,'feeding',{value:{time:1.41,index:0},configurable:true})
    shot(null,0,66,61)
    Object.defineProperty(sample.view,'feeding',feeding)
    state.campfire=60000
    state.motion=false
    shot(null,0,54,45)
    state.buoys=state.provisions=60000
    state.campfire=0
    shot(null,0,0,0)
    return {poses,png:sheet.toDataURL().split(',')[1]}
  })
}

// The menus include browser-rendered text. Test geometry and live values,
// and keep screenshots for visual comparison without hashing font rendering.
async function verifyInterface(page,name) {
  await setup(page,4)
  await page.evaluate(()=>{
    Object.assign(sample.state,{wood:121500,fish:60750,coins:242999,store:5,plot:2,elapsed:90000,progress:3400})
    stageApp.ticker.update(stageApp.ticker.lastTime+100)
    sample.ui.update()
  })
  await page.evaluate(async keys=>{
    const {furnishingIcon}=await import('/src/art/furnishings.js')
    const {stylePreview}=await import('/src/art/icons.js')
    const rack=document.createElement('div')
    rack.hidden=true
    rack.innerHTML=keys.map(furnishingIcon).join('')
    document.body.append(rack)
    for(const scale of [4,1,4]) {
      stylePreview(String(scale))
      const icons=[...document.querySelectorAll('img[data-piece-icon]')]
      await Promise.all(icons.map(img=>img.decode()))
      if(icons.length<keys.length || icons.some(img=>img.naturalWidth!==36*scale || img.naturalHeight!==32*scale)) {
        throw Error('Wrong furnishing resolution')
      }
    }
    rack.remove()
  },['bench',...furniture,...outdoor,...bedroomPieces])
  await page.mouse.move(1,1)
  for(const id of ['coast','tasks','upgrades','settings','journal']) {
    if(id!=='coast') await page.click('#'+id)
    await page.evaluate(async()=>{
      const visible=selector=>[...document.querySelectorAll(selector)].filter(n=>n.offsetWidth)
      const icons=visible('img[data-icon]')
      await Promise.all(icons.map(img=>img.decode()))
      if(!icons.length || icons.some(img=>![80,128].includes(img.naturalWidth))) throw Error('Missing 4× icon')
      for(const node of visible('.wallet span, .toolbar, #cards, .card, dialog[open], dialog[open] p')) {
        if(node.scrollWidth>node.clientWidth+1) throw Error('Clipped text: '+node.textContent.slice(0,40))
      }
      if(document.querySelector('#coins b').textContent!=='242.999') throw Error('Missing stock digits')
    })
    if(figureSamples) await page.screenshot({path:dir+samplePrefix+name+'-ui-'+id+'.png',scale:'css',animations:'disabled'})
    await page.keyboard.press('Escape')
  }
}

async function verifyFigures(page,name) {
  await setup(page,1)
  const original=await figures(page)
  await setup(page,4)
  const fine=await figures(page)
  assert.deepEqual(fine.poses,original.poses)
  assert.equal(fine.poses[4].pose.impact,true)
  assert.equal(fine.poses[6].pose.task,'feed')
  assert.equal(fine.poses[7].cat.place,'camp')
  const file=dir+samplePrefix+name+'-actors.png'
  const bytes=Buffer.from(fine.png,'base64')
  await checkImage(file,bytes,figureSamples)
  await verifyInterface(page,name)
  console.log('OK',name,'keeper, axe impact, gull, cat and shipping')
}

async function verifyWonders(page) {
  await setup(page,4)
  await page.evaluate(async()=>{
    const {drawWonder}=await import('/src/art/wonders.js')
    const {weatherSurface}=await import('/src/art/pixels.js')
    const {drawCamp}=await import('/src/art/campfire.js')
    const {driftwood,driftLeaves,seasonalLight}=await import('/src/art/seasons.js')
    const {strand,west}=await import('/src/art/discoveries.js')
    const {drawSignals}=await import('/src/art/motion.js')
    const {ticker}=stageApp
    const {state}=sample
    const choice=document.querySelector('#art-preview')
    const tick=()=>ticker.update(ticker.lastTime+100)
    const {w,h,horizon}=sceneWorld
    const samplePixels=weatherSurface(w,h)
    function checkFine(name,canvas) {
      const {width,height}=canvas
      const data=new Uint32Array(canvas.getContext('2d').getImageData(0,0,width,height).data.buffer)
      let edges=0
      for(let i=1;i<data.length;i++) {
        const horizontal=i%4 && data[i]!==data[i-1]
        const vertical=Math.floor(i/width)%4 && data[i]!==data[i-width]
        if((horizontal || vertical) && ++edges>=20) return
      }
      throw Error('Missing quarter-pixel edges on '+name)
    }
    function checkArt(name,draw) {
      samplePixels.ctx.clearRect(0,0,w,h)
      draw(samplePixels,sceneWorld,frame)
      checkFine(name,samplePixels.canvas)
    }
    const dates={migration:976,rainbow:2096,mistSea:5049,redSky:7179,heatLightning:7937,
      plankton:8765,halo:8926,meteors:11929,whale:14172,aurora:26252}
    for(const [key,seconds] of Object.entries(dates)) {
      state.elapsed=seconds*1000
      tick()
      if(frame.wonder?.key!==key || state.journal?.[key]!==state.elapsed) throw Error('Missed '+key)
      if(mirror.width!==4*sceneWorld.layout.width) throw Error('Reduced island reflection')
      if(window.sight) {
        const sky=window.sight.texture.source.resource
        if(sky.width!==4*w || sky.height!==4*horizon || window.sight.scale.x!==.25) throw Error('Wrong sky size')
        checkFine(key,sky)
      } else checkArt(key,drawWonder)
      choice.value='1'
      tick()
      if(mirror.width!==sceneWorld.layout.width || window.sight && window.sight.scale.x!==1) throw Error('Wrong base resolution')
      choice.value='4'
      tick()
      if(window.sight && window.sight.scale.x!==.25) throw Error('Sky did not switch back')
    }
    for(const seconds of [90,990,16755]) {
      state.elapsed=seconds*1000
      state.campfire=60000
      tick()
      if(seconds===16755) checkArt('driftwood',driftwood)
      else checkArt(frame.fire?'fire':'wet stones',drawCamp)
    }
    checkArt('autumn leaves',(p,w,f)=>driftLeaves(p,w,f,true))
    checkArt('green lights',(p,w)=>drawSignals(p,w,{x:40,rows:[7,16,25]},3,1))
    checkArt('summer light',(p,w,f)=>seasonalLight(p,w,{...f,seasonal:{heat:1}}))
    checkArt('constellation',(p,w)=>west(p,w,{date:{night:true,phase:1}},{journal:{scope:0,ladder:0}}))
    checkArt('western gate',(p,w,f)=>west(p,w,f,{journal:{echo:0,ruins:0}}))
    checkArt('steps and shells',(p,w,f)=>strand(p,w,f,{journal:{copies:0,bottle:0,steps:0}}))
    checkArt('bottle',(p,w,f)=>strand(p,w,{...f,date:{tide:0}},
      {trial:true,elapsed:0,levels:{pier:1},journal:{cup:0,pier:0,fish:0,catch0:0}}))
  })
  console.log('OK',page.viewportSize(),'ten 4× sightings, reflection, camp and driftwood')
}

async function verifyWeather(page) {
  await page.evaluate(()=>{
    const {ticker,stage,canvas}=stageApp
    const choice=document.querySelector('#art-preview')
    const group=name=>stage.children.find(g=>g.label===name)
    const tiles=()=>group('weather').children.filter(s=>s.visible && s.width===canvas.width/2)
    const tick=()=>ticker.update(ticker.lastTime+100)
    ticker.speed=0
    visit('coast')
    tick()
    const banks=tiles()
    if(banks.length!==8) throw Error('Expected six cloud and two fog layers')
    for(const tile of banks) {
      const source=tile.texture.source.resource
      const {width,height}=source
      if(width!==canvas.width*2 || tile.scale.x!==.25) throw Error('Wrong weather resolution')
      const data=new Uint32Array(source.getContext('2d').getImageData(0,0,width,height).data.buffer)
      let edges=0
      for(let y=0;y<height;y++) for(let x=0;x<width/2;x++) {
        const i=y*width+x
        if(data[i]!==data[i+width/2]) throw Error('Seam in 4× sky')
        if(x%4 && data[i]!==data[i-1]) edges++
      }
      if(edges<100) throw Error('Missing fine cloud or mist edges')
    }
    for(const name of ['water','foreground']) {
      const active=group(name).children.filter(s=>s.visible)
      if(active.length!==1 || active[0].scale.x!==.25) throw Error('Missing 4× '+name)
    }
    const before=JSON.stringify(frame)
    const pixels=canvas.toDataURL()
    choice.value='1'
    tick()
    choice.value='4'
    tick()
    if(JSON.stringify(frame)!==before || canvas.toDataURL()!==pixels ||
       banks.some((tile,i)=>tiles()[i]!==tile)) throw Error('Weather changed across switch')
  })
  console.log('OK',page.viewportSize(),'4× cloud and fog tiles, sea, foreground and frozen weather')
}

async function verifySwitch(page) {
  return page.evaluate(()=>{
    const {ticker,canvas,stage}=stageApp
    const plane=name=>stage.children.find(p=>p.label===name)
    const choice=document.querySelector('#art-preview')
    ticker.speed=0
    sample.state.motion=false
    sample.state.elapsed=90000
    const tick=()=>ticker.update(ticker.lastTime+100)
    let sleeping
    for(const room of ['coast','study','bedroom']) {
      visit(room)
      tick()
      const clouds=plane('weather').children[0]
      const group=plane({coast:'house',study:'room',bedroom:'bedroom'}[room])
      const frames=new Map()
      let count
      for(const scale of [4,1,4,1,4]) {
        choice.value=String(scale)
        tick()
        const details=group.children.filter(sprite=>sprite.scale.x<=.5 && sprite.visible)
        // Each room includes animated stove light. The bedroom has a separate evening wash.
        const expected=scale===1?0:{coast:2,study:5,bedroom:6}[room]
        if(scale===4) {
          for(const plane of stage.children.filter(g=>g.visible)) {
            for(const sprite of plane.children.filter(s=>s.visible)) {
              const {width,height}=sprite.texture.source.resource
              if(plane.label==='nearBeam' || plane.label==='farBeam') {
                if(width!==1280 || height!==512) throw Error('Coarse beacon ray')
              } else if(plane.label==='halo') {
                if(width!==300 || height!==300) throw Error('Coarse beacon halo')
              } else if(sprite.scale.y>.28 || (sprite.scale.x>.28 && width!==4)) {
                throw Error('Coarse '+plane.label+' texture '+[width,height])
              }
            }
          }
        }
        for(const name of (room==='coast'?['gallery','landing']:[group.label])) {
          const lights=plane(name).children.filter(s=>s.visible && s.label==='reflections')
          if(lights.length!==(scale===4?1:0)) throw Error('Wrong lighting layer in '+name)
        }
        if(plane('weather').children[0]!==clouds || details.length!==expected ||
          stageApp.renderer.resolution!==scale) throw Error('Scene reset on switch')
        if(scale>1 && !frames.has(scale)) {
          const {x,y,width,height}=details[room==='coast'?0:1]
          const data=canvas.getContext('2d').getImageData(scale*x,scale*y,scale*width,scale*height)
          const pixels=new Uint32Array(data.data.buffer)
          let fine=0
          for(let i=0;i<pixels.length;i+=scale) if(pixels[i]!==pixels[i+1]) fine++
          if(fine<200) throw Error('Missing fine edges in '+room+' at '+scale)
        }
        const image=canvas.toDataURL()
        if(frames.has(scale) && frames.get(scale)!==image) throw Error('Changed frozen frame in '+room)
        frames.set(scale,image)
        if(frames.size===2) count??=group.children.length
        if(count && group.children.length!==count) throw Error('Sprite count changed')
      }
      if(room==='bedroom') {
        sample.state.sleepSince=sample.state.elapsed
        tick()
        sleeping=canvas.toDataURL()
        if(sleeping===frames.get(4)) throw Error('Missing sleeping pose')
        sample.state.sleepSince=null
        tick()
        if(canvas.toDataURL()!==frames.get(4)) throw Error('Quilt did not return after waking')
      }
    }
    sample.state.motion=true
    return sleeping.split(',')[1]
  })
}

async function verifyRooms(page,name) {
  const images=await page.evaluate(({furniture,bedroomPieces})=>{
    const {ticker,canvas,stage}=stageApp
    const {state}=sample
    const choice=document.querySelector('#art-preview')
    const previous=choice.value,saved=structuredClone(state)
    const images={}
    ticker.speed=0
    choice.value='4'
    Object.assign(state,{elapsed:90000,motion:false,light:100,sleepSince:null})
    const tick=()=>ticker.update(ticker.lastTime+100)
    const pieces=Object.fromEntries([...furniture,...bedroomPieces].map(key=>[key,{shown:true,at:0}]))
    state.workshop={built:0,pieces,bound:[1,2],plans:[],years:{},active:null}
    state.journal={...state.journal,return:1,cup:1,shell:1,herb:1,scope:1}
    for(const [room,keys] of [['study',furniture],['bedroom',bedroomPieces]]) {
      visit(room)
      tick()
      const plane=stage.children.find(g=>g.label===(room==='study'?'room':'bedroom'))
      const glass=plane.children.find(s=>s.visible)
      function transmission(scale) {
        choice.value=String(scale)
        tick()
        const wall=plane.children.find(s=>s.visible && s.width===canvas.width/scale && s.scale.x===1/scale)
        if(!wall || wall.texture.source.resource.height!==canvas.height) throw Error('Missing wall in '+room)
        const opening=wall.texture.source.resource.getContext('2d')
          .getImageData(scale*glass.x,scale*glass.y,scale*glass.width,scale*glass.height)
        // Candle and garland glows tint the glass. Compare with the original
        // opening under the same lighting, drapes and furniture.
        let light=0
        for(let i=3;i<opening.data.length;i+=4) light+=255-opening.data[i]
        return light/(255*opening.width*opening.height)
      }
      const original=transmission(1),fine=transmission(4)
      const count=plane.children.length
      if(!original || fine<original-.02) throw Error('Window covered in '+room+' ('+original+' → '+fine+')')
      images[room+'Light']=[original,fine]
      const full=canvas.toDataURL()
      const reflections=()=>plane.children.find(s=>s.label==='reflections').texture.source.resource.toDataURL()
      const lit=reflections()
      // The reference pictures predate the new pieces. Check those exact
      // rooms as well as toggling every piece in the fully furnished house.
      const additions=room==='study'?['gramophone','easel','feeder']:['rocker','basket']
      for(const key of additions) pieces[key].shown=false
      tick()
      images[room]=canvas.toDataURL().split(',')[1]
      for(const key of additions) pieces[key].shown=true
      tick()
      if(canvas.toDataURL()!==full) throw Error('Could not restore the furnished '+room)
      for(const key of keys) pieces[key].shown=false
      tick()
      if(canvas.toDataURL()===full) throw Error('Empty '+room+' matches furnished room')
      for(const key of keys) pieces[key].shown=true
      tick()
      for(const key of keys) {
        pieces[key].shown=false
        tick()
        if(canvas.toDataURL()===full) throw Error('Cannot hide '+key)
        if((key==='lamp' || key==='nightstand') && reflections()===lit) throw Error('Stale light for '+key)
        pieces[key].shown=true
        tick()
        if(canvas.toDataURL()!==full || count!==plane.children.length || plane.children.find(s=>s.visible)!==glass) {
          throw Error('Room changed after restoring '+key)
        }
      }
      if(room==='study') {
        state.journal.cleared=true
        tick()
        if(canvas.toDataURL()===full) throw Error('Second cup did not clear')
        delete state.journal.cleared
        tick()
        if(canvas.toDataURL()!==full) throw Error('Second cup did not return')
      }
    }
    Object.assign(state,saved)
    choice.value=previous
    tick()
    return images
  },{furniture,bedroomPieces})
  for(const [room,png] of Object.entries(images)) {
    if(Array.isArray(png)) {
      console.log(name,room,png.map(v=>v.toFixed(3)))
      continue
    }
    if(homeCheck) continue
    const file=dir+samplePrefix+name+'-'+room+'-furnished.png'
    const bytes=Buffer.from(png,'base64')
    await checkImage(file,bytes,roomSamples)
  }
  console.log('OK',name,'both windows, all indoor furnishings and second cup')
}

async function verifyBuildings(page) {
  await page.evaluate(()=>{
    const {ticker,stage}=stageApp
    const plane=name=>stage.children.find(p=>p.label===name)
    const {state}=sample
    visit('coast')
    const saved=structuredClone(state)
    const choice=document.querySelector('#art-preview')
    const previous=choice.value
    const tick=()=>ticker.update(ticker.lastTime+100)
    const visible=name=>plane(name).children.filter(s=>s.visible && s.label!=='reflections')
    const railLit=()=>{
      const facade=plane('gallery').children.find(s=>s.visible && s.label==='reflections')
      const ctx=facade.texture.source.resource.getContext('2d')
      const x=4*(frame.lampX-facade.x),y=4*(frame.lampY-facade.y)
      return ctx.getImageData(x-112,y+20,224,40).data.some((v,i)=>i%4===3 && v>0)
    }
    const walls=()=>visible('house')[0].texture.source.resource.toDataURL()
    choice.value='4'
    ticker.speed=0
    Object.assign(state,{elapsed:990000,motion:false,light:100})
    const stages=new Set()
    for(const [plot,building] of [[0,false],[0,true],[1,false],[1,true],[2,false]]) {
      Object.assign(state,{plot,jobs:building?{[plot?'greenhouse':'garden']:state.elapsed+10000}:{}})
      tick()
      stages.add(walls())
    }
    if(stages.size!==5) throw Error('Missing 4× garden stage')
    state.elapsed=26820000
    choice.value='1'
    tick()
    choice.value='4'
    tick()
    const snow=walls()
    if(frame.snowCover<.9) throw Error('Expected deep snow')
    state.elapsed=20590000
    tick()
    if(walls()===snow) throw Error('Snow did not thaw')
    state.elapsed=26820000
    tick()
    if(walls()!==snow) throw Error('Snow did not return')
    Object.assign(state,{elapsed:270000,motion:true})
    let dry,unlit
    for(const light of [0,1,50,100,0]) {
      state.light=light
      tick()
      const gallery=visible('gallery')
      if(gallery.length!==1 || gallery[0].scale.x!==.25) throw Error('Gallery scale')
      const chamber=gallery[0]
      const glass=chamber.texture.source.resource
      const x=4*(frame.lampX-chamber.x),y=4*(frame.lampY-chamber.y)
      const [red,green]=glass.getContext('2d').getImageData(x,y,1,1).data
      if((red>240 && green>190)!==!!light) throw Error('Beacon glass brightness')
      if(!light) {
        unlit??=glass.toDataURL()
        if(glass.toDataURL()!==unlit) throw Error('Residual glow')
      }
      dry??=walls()
      if(walls()!==dry || dry===snow) throw Error('Beacon changed facade or left snow')
      if((visible('halo')[0].alpha>0)!==!!light) throw Error('Beacon halo')
      if(!light && railLit()) throw Error('Residual light on gallery')
    }
    Object.assign(state,{light:50,elapsed:630000})
    ticker.speed=35
    // Eight 3.5-second steps make one full turn.
    for(let lens=0;lens<=5;lens++) {
      state.levels.lens=lens
      const sides=new Set()
      for(let i=0;i<8;i++) {
        tick()
        const {light,lampX,lampY}=frame
        if(!frame.fog || railLit()!==(light.dz>0)) throw Error('Gallery reflection in fog')
        const side=light.dz>0?'nearBeam':'farBeam'
        const [beam]=visible(side)
        if(!beam || beam.x!==lampX+light.startX || beam.y!==lampY+light.startY ||
           Math.abs(beam.height-light.diameter)>.001) throw Error('Beam moved off the lens')
        sides.add(side)
      }
      if(sides.size!==2) throw Error('Incomplete rotation')
    }
    Object.assign(state,saved)
    choice.value=previous
    ticker.speed=0
    tick()
  })
}

async function verifyTerrain(page) {
  await page.evaluate(async()=>{
    const {coastLayout}=await import('/src/art/anchors.js')
    const {moorings4}=await import('/src/art/jetty4.js')
    const {quarterGrid,surface}=await import('/src/art/pixels.js')
    const {ticker,stage,canvas}=stageApp
    const {state}=sample
    const saved=structuredClone(state)
    const choice=document.querySelector('#art-preview')
    const previous=choice.value
    const tick=()=>ticker.update(ticker.lastTime+100)
    const sprite=name=>{
      const visible=stage.children.find(g=>g.label===name).children.filter(s=>s.visible && s.label!=='reflections')
      if(visible.length!==1 || visible[0].scale.x!==.25) throw Error('Expected one detailed '+name)
      return visible[0]
    }
    const pixels=s=>s.texture.source.resource
    const solid=(s,x,y)=>pixels(s).getContext('2d').getImageData(
      (frame.x+x-s.x)*4,(frame.y+y-s.y)*4,1,1).data[3]===255
    choice.value='4'
    ticker.speed=0
    Object.assign(state,{elapsed:990000,motion:false,light:100,task:'fish'})
    for(const pier of [0,1]) {
      state.levels.pier=pier
      tick()
      const w=canvas.width/4,h=canvas.height/4
      const {end,lampPost,waterline}=coastLayout(w,h,Math.round(h*.56),pier)
      const landing=sprite('landing')
      if(pose.x!==end+18 || pose.y!==85 || !solid(landing,pose.x,pose.y) ||
        !solid(landing,end+1,waterline-2) || !solid(landing,lampPost+1,60) ||
        solid(landing,end-10,waterline-6)) throw Error('Pier, lantern or bottle clearance')
      const crop=pixels(landing).getContext('2d').getImageData(
        (frame.x+end-landing.x)*4,(frame.y+72-landing.y)*4,256,80)
      const data=new Uint32Array(crop.data.buffer)
      let edges=0
      for(let i=0;i<data.length;i+=4) if(data[i]!==data[i+1]) edges++
      if(edges<150) throw Error('No quarter-pixel grain on the pier')
      // Check the whole near edge across the traps, coil and barrels.
      const edge=surface(60*4,16*4)
      edge.ctx.translate(94*4,-70*4)
      moorings4(quarterGrid(edge),{end})
      const posts=edge.ctx.getImageData(0,0,60*4,16*4).data
      const painted=pixels(landing).getContext('2d').getImageData(
        (frame.x-94-landing.x)*4,(frame.y+70-landing.y)*4,60*4,16*4).data
      for(let i=0;i<posts.length;i++) {
        if(posts[i|3]===255 && posts[i]!==painted[i]) throw Error('Gear obscures pier rope or post')
      }
    }
    const layout=coastLayout(canvas.width/4,canvas.height/4,frame.y,1)
    state.task='wood'
    tick()
    if(pose.x!==layout.clearing.x || pose.y!==layout.clearing.y ||
       !solid(sprite('island'),pose.x+14,pose.y-5)) throw Error('Axe missed stump')
    state.task=null
    state.campfire=60000
    tick()
    if(!pose.atFire || pose.x!==layout.camp.x+25 || pose.y!==layout.camp.y ||
       !solid(sprite('landing'),layout.camp.x,layout.camp.y+3)) throw Error('Camp moved off ledge')
    state.campfire=0
    state.motion=true
    state.elapsed=630000
    tick()
    const pine=pixels(sprite('forest'))
    const quiet=pine.toDataURL()
    state.elapsed=3400000
    tick()
    if(pine!==pixels(sprite('forest')) || quiet===pine.toDataURL()) throw Error('Missing gust in pines')
    state.elapsed=630000
    tick()
    if(quiet!==pine.toDataURL()) throw Error('Pines did not settle')
    const winter=elapsed=>{
      state.elapsed=elapsed
      tick()
      return ['forest','landing'].map(name=>pixels(sprite(name)).toDataURL())
    }
    const frost=winter(20590000),snow=winter(26820000)
    choice.value='1'
    tick()
    choice.value='4'
    const thaw=winter(20590000)
    if(frost.some((image,i)=>image===snow[i] || image!==thaw[i])) throw Error('Winter terrain did not recover')
    Object.assign(state,saved)
    choice.value=previous
    tick()
  })
  console.log('OK',page.viewportSize(),'both piers, fishing, clearing, camp, wind, frost and snow')
}

// Measure the real capped ticker in steady rain, after twelve warm-up frames.
async function measure(page,room,elapsed=90000) {
  return page.evaluate(async ({room,elapsed})=>{
    visit(room)
    Object.assign(sample.state,{elapsed,plot:2,light:100})
    const {ticker}=stageApp
    ticker.speed=1
    ticker.maxFPS=24
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Ticker stalled')),20000)
      const costs=[]
      let particleStep=1
      let first,start,heap,skip=12
      function begin(){ start=performance.now() }
      function end(){
        const now=performance.now()
        if(skip>0) {
          skip--
          first=now
          heap=performance.memory.usedJSHeapSize
          return
        }
        particleStep=Math.max(particleStep,frame.particleStep)
        costs.push(now-start)
        if(costs.length<96) return
        clearTimeout(timeout)
        ticker.remove(begin)
        ticker.remove(end)
        stageApp.stop()
        const round=n=>Math.round(n*100)/100
        resolve({room,fps:round(96000/(now-first)),render95:round(costs.sort((a,b)=>a-b)[91]),
          heapBytes:[heap,performance.memory.usedJSHeapSize],particleStep})
      }
      ticker.add(begin,null,100)
      ticker.add(end,null,-100)
      stageApp.start()
    })
  },{room,elapsed})
}

async function switches(page) {
  const cdp=await page.context().newCDPSession(page)
  const samples=[]
  for(let i=0;i<5;i++) {
    await page.evaluate(rounds=>{
      const {ticker}=stageApp
      ticker.maxFPS=0
      ticker.speed=1
      for(let j=0;j<rounds;j++) for(const room of ['study','bedroom','study','coast']) {
        visit(room)
        ticker.update(ticker.lastTime+50)
      }
    },i?25:2)
    await cdp.send('HeapProfiler.collectGarbage')
    const reading=await page.evaluate(()=>{
      const sprites=stageApp.stage.children.flatMap(group=>group.children)
      const canvases=new Set(sprites.map(s=>s.texture.source.resource))
      if(window.warmed && (sprites.some(s=>!warmed.has(s)) || [...canvases].some(c=>!warmed.has(c)))) {
        throw Error('Room switch replaced a sprite or texture')
      }
      window.warmed??=new WeakSet([...sprites,...canvases])
      const bytes=[...canvases].reduce((sum,c)=>sum+4*c.width*c.height,0)
      return {sprites:sprites.length,textures:canvases.size,bytes,ticker:stageApp.ticker.count}
    })
    if(i) assert.deepEqual(reading,samples[0].reading)
    samples.push({reading,heap:(await cdp.send('Runtime.getHeapUsage')).usedSize})
  }
  await cdp.detach()
  return {...samples[0].reading,heap:samples.map(s=>s.heap)}
}

// Compare the visible pixels with a full sea and precipitation pass at
// exactly the same instant, including the edges of the window opening.
async function checkWindow(page,file,bytes) {
  const full=await page.evaluate(()=>{
    const {windowBounds}=sceneWorld
    if(!windowBounds) throw Error('Missing window bounds')
    sceneWorld.windowBounds=null
    const {ticker,canvas}=stageApp
    ticker.update(ticker.lastTime+100)
    sceneWorld.windowBounds=windowBounds
    return canvas.toDataURL().split(',')[1]
  })
  assert.ok(bytes.equals(Buffer.from(full,'base64')),'Clipped window effect: '+file)
}

async function finalProfile(page,name) {
  const frames={}
  for(const scale of [1,4]) {
    await setup(page,scale)
    for(const scene of scenes.slice(0,7)) for(const room of rooms) {
      const {png,glass,...info}=await capture(page,scene,room)
      const file=name+'-'+room+'-'+scene[0]+'.png'
      const bytes=Buffer.from(png,'base64')
      if(scale===1) frames[file]=info
      else {
        const base=frames[file]
        assert.deepEqual(info,{...base,width:base.width*4,height:base.height*4},file)
        if(room!=='coast') await checkWindow(page,file,bytes)
      }
      if(name==='landscape' && scene[0]==='rain') {
        const path=dir+'/'+(scale===4?'figures-4x-':'')+file
        await checkImage(path,bytes)
      }
    }
  }
  await setup(page,4)
  console.log(name,'400 switches',await switches(page))
  if(quick) return
  for(const [weather,elapsed] of scenes.filter(([key])=>['rain','snow','lightning'].includes(key))) {
    for(const room of rooms) {
      const result=await measure(page,room,elapsed)
      console.log(name,weather,JSON.stringify(result))
      assert.ok(result.fps>=23 && result.render95<1000/24 && result.particleStep===1)
    }
  }
}

try {
  if(record) await mkdir(dir)
  browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
  const results={chrome:browser.version(),sizes,seed,frames:{},performance:{}}
  const hashes={}
  for(const [name,width,height] of sizes) {
    const mobile=name!=='desktop'
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.addInitScript(data=>{
      Date.now=()=>0
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(data))
    },seed)
    if(homeCheck) {
      await setup(page,4)
      await verifyRooms(page,name)
      await page.close()
      assert.deepEqual(errors,[])
      continue
    }
    if(finalCheck) {
      await finalProfile(page,name)
      await page.close()
      assert.deepEqual(errors,[])
      continue
    }
    const originals=new Map()
    for(const preview of (record?[1]:[1,4])) {
      await setup(page,preview)
      for(const scene of (record?scenes:[...scenes,...transitions])) {
        for(const room of (scene.length===2?rooms:['coast'])) {
          const {png,meta,...info}=await capture(page,scene,room)
          const file=name+'-'+room+'-'+scene[0]+'.png'
          const bytes=Buffer.from(png,'base64')
          if(preview===1) {
            originals.set(file,info)
            if(transitions.includes(scene)) continue
            results.frames[file]=meta
            if(record) await writeFile(dir+'/'+file,bytes)
            else await checkImage(dir+'/'+file,bytes)
            if(!record && scene[0]==='rain' && room==='coast') await checkHistoricalShore(page,file)
          } else {
            const {glass:originalGlass,...base}=originals.get(file)
            const {glass,...state}=info
            if(originalGlass) {
              // Droplet optics and ice branches now have their own raster.
              // Check each pane separately, including the hidden parts.
              hashes['glass-'+file]=createHash('sha256').update(glass).digest('hex')
              assert.ok(glass!==originalGlass,file)
            } else assert.ok(glass===originalGlass,file)
            assert.deepEqual(state,{...base,width:base.width*preview,height:base.height*preview},file)
            if(scene[0]!=='rain') {
              hashes[file]=createHash('sha256').update(bytes).digest('hex')
            }
            if(scene[0]==='rain' || (room==='coast' && ['dark','summer','fog','snow','storm','lightning'].includes(scene[0])) ||
              (room==='study' && scene[0]==='snow')) {
              const sample=dir+samplePrefix+file
              await checkImage(sample,bytes,room==='coast'?terrainSamples:roomSamples)
            }
          }
        }
      }
    }
    if(!record) {
      await verifyWeather(page)
      const sleeping=Buffer.from(await verifySwitch(page),'base64')
      const path=dir+samplePrefix+name+'-bedroom-sleep.png'
      await checkImage(path,sleeping,roomSamples)
      await verifyBuildings(page)
      await verifyTerrain(page)
      await verifyRooms(page,name)
    }
    const stats=results.performance[name]=[]
    if(!quick) {
      // Start on a fresh canvas. The pixel checks above force hundreds of
      // synchronous readbacks that do not occur during ordinary play.
      if(!record) await setup(page,4)
      for(const room of rooms) {
        const row=await measure(page,room)
        stats.push(row)
        console.log(name,row)
        assert.ok(row.fps>=23 && row.render95<1000/24 && row.particleStep===1)
      }
    }
    if(!record) {
      await verifyFigures(page,name)
      await verifyWonders(page)
    }
    await page.close()
    assert.deepEqual(errors,[])
  }
  if(homeCheck) console.log('OK',browser.version(),'empty and furnished rooms')
  else if(finalCheck) console.log('OK',browser.version(),'final profiles')
  else if(record) await writeFile(dir+'/baseline.json',JSON.stringify(results,null,2)+'\n')
  else {
    assert.deepEqual(results.frames,JSON.parse(await readFile(dir+'/baseline.json')).frames)
    const path=dir+'/figures-4x-hashes.json'
    const expected=JSON.parse(await readFile(path))
    for(const file of Object.keys(hashes)) {
      if(file.includes('-coast-')?terrainSamples:roomSamples) {
        delete dioramaHashes['4x-'+file]
        expected[file]=hashes[file]
      } else if(dioramaHashes['4x-'+file]) expected[file]=dioramaHashes['4x-'+file]
    }
    assert.deepEqual(hashes,expected)
    if(terrainSamples || roomSamples) await writeFile(path,JSON.stringify(hashes,null,2)+'\n')
    if(roomSamples && !quick) await writeFile(dir+samplePrefix.slice(0,-1)+'.json',JSON.stringify({
      chrome:results.chrome,performance:results.performance
    },null,2)+'\n')
  }
  if(roomSamples) await writeFile(bedroomFile,JSON.stringify(bedroomHashes,null,2)+'\n')
  if(terrainSamples || roomSamples) await writeFile(dioramaFile,JSON.stringify(dioramaHashes,null,2)+'\n')
  if(!finalCheck && !homeCheck) console.log('OK',Object.keys(results.frames).length,'baseline frames',record?'':'+ 24 weather frames')
} finally {
  await browser?.close()
  await server.close()
}
