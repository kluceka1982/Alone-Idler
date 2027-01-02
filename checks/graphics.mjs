import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { furniture, bedroomPieces, outdoor, lanternPieces } from '../src/game/recipes.js'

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
const stairCheck=process.argv.includes('--stairs')
const weatherCheck=process.argv.includes('--weather')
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
// The original drift clock always ran forward. Wind now moves clouds both
// ways across the westward view. All rooms share the same displacement.
const windDrift={
  summer:1.915430519710336, snow:3.067150143193407, lightning:2.25025575856267,
  autumn:2.25025575856267, dark:2.8264552613760743, foundation:2.5845088384014323,
  garden:2.3425624154267903, construction:2.1006159924521484, finished:1.8586695694775064,
}
const seed={...newGame(0),autoSleep:false,motion:true,light:100,task:'fish',progress:3400,
  levels:{axe:1,pier:1,lens:2}}
const server=await createServer({
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false},
  plugins:[{
    name:'graphics-check',
    transform(code,id) {
      if(id.endsWith('/src/main.js')) return code+'\nwindow.sample={state,view,ui}'
      if(id.endsWith('/art/cliffs.js')) return code+'\nexport { observatory, belfry }'
      if(id.endsWith('/art/headland.js')) return code.replace('if(!beam.alpha) return','if(!beam.alpha || p.omitShaft) return')
      // Repeated pixel reads otherwise switch individual sprites to a
      // different downsampling path midway through the beam comparison.
      if(id.endsWith('/art/pixels.js')) return code.replace("canvas.getContext('2d')",
        "canvas.getContext('2d',window.comparingCliffs?{willReadFrequently:true}:undefined)")
      if(id.endsWith('/art/construction.js')) return code+'\nexport { weatherVane }'
      if(id.endsWith('/art/fresnel.js')) return code+'\nexport { clockwork, cog }'
      if(id.endsWith('/art/shore.js')) return code
        .replace('seasonalShore(front,', 'if(!window.historicalShore) seasonalShore(front,')
        .replace('shoreLights(front,world,frame)','window.checkShore?.(front,terrain); shoreLights(front,world,frame)')
        .replace('drawTerrace(front,','window.checkFixtures?.(front); drawTerrace(front,')
        .replace('pierBands(p,','window.checkPosts?.(p,moorings); pierBands(p,')
      if(id.endsWith('/src/scene.js')) return code
        .replace('pierFog(front,world,picture)','if(!window.skipPierFog) pierFog(front,world,picture)')
        .replace('const app = new Application()', 'const app = window.stageApp = new Application()')
        .replace('app.init({ canvas','app.init({ autoStart:false, canvas')
        .replace('const current = frame.step(', 'const current = window.frame = frame.step(')
        .replace('world.x = current.x', 'window.sceneWorld = world; world.x = current.x')
        .replace('updateGround(coast)', 'window.sight=weather?.sight; window.headlands=weather?.cliffs; updateGround(coast)')
        // Check the wave mask before the wet rock edges are painted back on top.
        .replace('windowTide(sea,world,weather.rocks,picture)', 'window.checkSea?.(sea,weather); windowTide(sea,world,weather.rocks,picture)')
        .replace('animate(sea,world,mirror,', 'window.mirror=mirror; animate(sea,world,mirror,')
        .replace('const pose = keeperPose(', 'const pose = window.pose = window.testPose??keeperPose(')
        .replace('const visit=leisure.cat.step(', 'const visit=window.catVisit??leisure.cat.step(')
        .replace('const cat=stepCat(', 'const cat=window.petPose=stepCat(')
        .replace('function position(current) {','function position(current) { window.testTerrain=terrain;')
    },
  }],
})
await server.listen()
let browser

async function setup(page,scale,compareCliffs=false) {
  // Use the same rasterisation for the live foreground and reference canvases
  // from the first frame, before repeated pixel reads begin.
  const raster=compareCliffs && await page.addInitScript(()=>{window.comparingCliffs=true})
  await page.goto(server.resolvedUrls.local[0])
  if(raster) await raster.dispose()
  await page.waitForFunction(()=>window.stageApp?.stage?.children.length && window.sample)
  assert.equal(await page.inputValue('#art-preview'),'4')
  if(scale!==4) {
    await page.click('#settings')
    await page.selectOption('#art-preview',String(scale))
    await page.keyboard.press('Escape')
  }
  assert.equal(await page.evaluate(()=>sample.state.artScale??4),scale)
  await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const {ticker}=stageApp
    ticker.maxFPS=0
    ticker.speed=0
    ticker.update(performance.now())
    // The chosen resolution is now saved. Everything else must match across scales.
    window.gameSnapshot=()=>{
      const {artScale=4,...game}=sample.state
      if(artScale!==stageApp.renderer.resolution) throw Error('Wrong saved resolution')
      return JSON.stringify(game)
    }
    window.visit=room=>{
      if(sample.view.bedroom && room!=='bedroom') document.querySelector('#to-study').click()
      if(sample.view.inside!==(room!=='coast')) document.querySelector('#enter').click()
      if(!sample.view.bedroom && room==='bedroom') document.querySelector('#to-bedroom').click()
    }
  })
}

async function capture(page,scene,room) {
  return page.evaluate(async({scene,room,finalCheck})=>{
    const [,elapsed,plot=2,pier=1,building=false,light=100]=scene
    const {state}=sample
    visit(room)
    // Let ResizeObserver fit the canvas after the mobile zoom controls disappear.
    // The clipped window and the full sea must use the same viewport.
    if(finalCheck) await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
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
      .children.find(s=>s.visible && s.label==='window-glass')
    if(pane && pane.scale.x!==(stageApp.renderer.resolution===4 ? .25 : 1)) throw Error('Wrong glass scale')
    const glass=pane?.texture.source.resource.toDataURL()
    return {meta,png:canvas.toDataURL().split(',')[1],glass,controls,width:canvas.width,height:canvas.height,
      state:gameSnapshot(),frame:JSON.stringify(frame),pose:JSON.stringify(window.pose),cat:JSON.stringify(window.petPose)}
  },{scene,room,finalCheck})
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
      // The shelter also uses this plane, behind the 40 × 36 axe animation.
      const cutters=stage.children.find(g=>g.label==='woodcutter').children.filter(s=>s.visible && s.width===40 && s.height===36)
      if(cutters.length!==(task==='wood'?1:0) || cutters.some(s=>s.scale.x!==1/scale ||
        s.x!==frame.x+pose.x-12 || s.y!==frame.y+pose.y-32)) throw Error('Wrong clearing pose')
      const i=poses.length
      const sw=task===null && state.buoys?110:w,sh=sw*h/w
      const u=Math.min(canvas.width/scale-sw,Math.max(0,sw>w?archX(canvas.width/scale)-39:frame.x+pose.x-x))
      const v=Math.min(canvas.height/scale-sh,Math.max(0,sw>w?frame.y:frame.y+pose.y-y))
      ctx.drawImage(canvas,scale*u,scale*v,sw*scale,sh*scale,i%3*w*scale,Math.floor(i/3)*h*scale,w*scale,h*scale)
      poses.push({pose,cat:window.petPose,frame,state:gameSnapshot()})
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
    const {furnishingIcon,icon,stylePreview}=await import('/src/art/icons.js')
    const {activityIcons}=await import('/src/art/activityIcons.js')
    const {buildingIcons}=await import('/src/art/buildingIcons.js')
    const {controlIcons}=await import('/src/art/controlIcons.js')
    const names=Object.keys({...activityIcons,...buildingIcons,...controlIcons})
    const rack=document.createElement('div')
    rack.hidden=true
    rack.innerHTML=keys.map(furnishingIcon).join('')+names.map(name=>icon(name)).join('')
    document.body.append(rack)
    for(const scale of [4,1,4]) {
      stylePreview(String(scale))
      const icons=[...rack.querySelectorAll('img')]
      if(icons.length!==keys.length+names.length) throw Error('Missing menu artwork')
      await Promise.all(icons.map(img=>img.decode()))
      const canvas=document.createElement('canvas')
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      for(const img of icons) {
        const {pieceIcon,icon}=img.dataset
        if(img.naturalWidth!==(pieceIcon?36:32)*scale || img.naturalHeight!==32*scale) {
          throw Error('Wrong resolution: '+(pieceIcon??icon))
        }
        ctx.clearRect(0,0,36,32)
        ctx.drawImage(img,0,0,36,32)
        if(!ctx.getImageData(0,0,36,32).data.some(value=>value)) throw Error('Empty icon: '+(pieceIcon??icon))
      }
    }
    rack.remove()
  },['bench',...furniture,...outdoor,...bedroomPieces,...lanternPieces])
  await page.mouse.move(1,1)
  for(const id of ['coast','tasks','upgrades','settings','journal']) {
    if(id!=='coast') await page.click('#'+id)
    await page.evaluate(async()=>{
      const visible=selector=>[...document.querySelectorAll(selector)].filter(n=>n.offsetWidth)
      const icons=visible('img[data-icon]')
      await Promise.all(icons.map(img=>img.decode()))
      if(!icons.length || icons.some(img=>img.naturalWidth!==128 || img.naturalHeight!==128)) throw Error('Missing 4× icon')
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
    const {drawSignals,signalReflection}=await import('/src/art/motion.js')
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
    // Keep the firelight out of the subsequent snow and railing checks.
    const campfire=state.campfire
    for(const seconds of [90,990,16755]) {
      state.elapsed=seconds*1000
      state.campfire=60000
      tick()
      if(seconds===16755) checkArt('driftwood',driftwood)
      else checkArt(frame.fire?'fire':'wet stones',drawCamp)
    }
    state.campfire=campfire
    checkArt('autumn leaves',(p,w,f)=>driftLeaves(p,w,f,true))
    checkArt('green lights',(p,w,f)=>{
      drawSignals(p,w,{x:40,rows:[7,16,25]},3)
      signalReflection(p,w,{x:40},f)
    })
    checkArt('summer light',(p,w,f)=>seasonalLight(p,w,{...f,seasonal:{heat:1}}))
    checkArt('constellation',(p,w)=>west(p,w,{date:{night:true,phase:1}},{journal:{scope:0,ladder:0}}))
    checkArt('western gate',(p,w,f)=>west(p,w,f,{journal:{echo:0,ruins:0}}))
    checkArt('steps and shells',(p,w,f)=>strand(p,w,f,{journal:{copies:0,bottle:0,steps:0}}))
    checkArt('bottle',(p,w,f)=>strand(p,w,{...f,date:{tide:0}},
      {trial:true,elapsed:0,levels:{pier:1},journal:{cup:0,pier:0,fish:0,catch0:0}}))
  })
  console.log('OK',page.viewportSize(),'ten 4× sightings, reflection, camp and driftwood')
}

async function verifyTowerWeather(page) {
  await page.evaluate(()=>{
    const {state,view}=sample
    const {stage,ticker}=stageApp
    const group=name=>stage.children.find(g=>g.label===name)
    const tick=()=>ticker.update(ticker.lastTime+100)
    state.journal={...state.journal,light:0}
    state.horizon??={direction:'west',pending:{},notes:[]}
    Object.assign(state,{elapsed:3400000,motion:false})
    view.frameRoom('lantern')
    tick()
    const sheets=new Set()
    const count=group('weather').children.length
    function check() {
      const visible=group('weather').children.filter(s=>s.visible)
      const clouds=visible.filter(s=>s.label==='cloud')
      if(clouds.length!==12 || clouds.some(s=>s.scale.x!==.25 || s.scale.y!==.25))
        throw Error('Expected three pairs of detailed day and dusk cloud banks')
      for(const tile of clouds) {
        const twin=clouds.find(s=>s!==tile && s.texture===tile.texture)
        if(!twin || Math.abs(twin.x-tile.x)!==tile.width || twin.y!==tile.y || twin.alpha!==tile.alpha)
          throw Error('Gap in the rolling panorama sky')
      }
      if(!group('water').children.some(s=>s.visible && s.scale.x===.25))
        throw Error('Low resolution sea behind lantern glass')
      if(group('weather').children.length!==count) throw Error('Rebuilt cached window layers')
      return clouds[0].texture
    }
    check()
    view.showPanorama(true)
    for(const direction of ['north','east','south','west']) {
      state.horizon.direction=direction
      tick()
      sheets.add(check())
    }
    if(sheets.size!==4) throw Error('Cloud bank shared by different bearings')
    view.showPanorama(false)
    tick()
    check()
    // Turn the lit lens through the panes. At each change of lunar phase
    // inspect the cached disc itself, including the transparent new moon.
    const choice=document.querySelector('#art-preview')
    for(const [elapsed,phase] of [[10530000,0],[11790000,1],[2845000,2],[21475000,3]]) {
      state.elapsed=elapsed
      for(const scale of [4,1,4]) {
        choice.value=String(scale)
        tick()
        const discs=group('sky').children.filter(s=>s.visible && s.width===68 && s.height===68)
        if(discs.length!==2 || discs.some(s=>s.alpha!==0))
          throw Error('Extra celestial disc in front of lantern glass')
        const moon=discs[0].texture.source.resource
        if(moon.width!==68*scale || frame.date.phase!==phase) throw Error('Wrong lunar phase or grid')
        const rgba=moon.getContext('2d').getImageData(0,0,moon.width,moon.height).data
        if(rgba.some(v=>v)!==(phase!==1)) throw Error('Stale moon texture at '+phase)
      }
    }
    state.motion=true
    ticker.speed=1
    for(let level=0;level<=5;level++) {
      state.levels.lens=level
      for(const power of [0,100]) {
        state.light=power
        tick()
        if(!!frame.light.power!==!!power) throw Error('Stale light on lens '+level)
      }
    }
  })
  console.log('OK',page.viewportSize(),'4× tower, four panoramas, all lunar phases and six lens levels')
}

async function verifyWeather(page) {
  await page.evaluate(async()=>{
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

    const {stormShelf}=await import('/src/art/squall.js')
    const {createWonderSky}=await import('/src/art/wonders.js')
    const {w,horizon,moonX,moonY}=sceneWorld
    const layer=p=>({texture:{source:{resource:p.canvas,update(){}}},scale:{set(){}},
      parent:{getChildIndex(){return 0},setChildIndex(){}}})
    const sky=createWonderSky(layer,w,horizon,moonX,moonY)
    for(const fine of [false,true]) {
      for(const electric of [false,true]) {
        const p=stormShelf(w,horizon,electric,fine)
        const {width,height}=p.canvas
        const data=new Uint32Array(p.ctx.getImageData(0,0,width,height).data.buffer)
        for(let i=0;i<data.length;i+=width) for(let x=0;x<width/2;x++)
          if(data[i+x]!==data[i+x+width/2]) throw Error('Seam in the moving storm clouds')
      }
      for(const motion of [false,true]) {
        const shower={motion,wonder:{key:'meteors',alpha:1,age:4.7}}
        const pane=dir=>sky(shower,fine,dir).texture.source.resource.toDataURL()
        const trails=['north','east','south','west'].map(pane)
        if(new Set(trails).size!==4 || trails[0]!==pane('north'))
          throw Error('Meteor trails duplicated or changed when returning to the same window')
      }
    }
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
        // Both sample layouts have two candles. Each flame reuses its
        // own small smoke sprite without repainting the full wall.
        const expected=scale===1?0:{coast:4,study:5,bedroom:9}[room]
        if(room==='bedroom' && scale===4) {
          const wicks=details.filter(s=>s.width===24 && s.height===44)
          if(wicks.length!==2 || wicks.some(s=>!s.texture.source.resource
            .getContext('2d').getImageData(40,132,16,40).data.some(v=>v)))
            throw Error('Missing candle flame')
        }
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

async function verifyMechanisms(page) {
  await page.evaluate(async()=>{
    const {surface,weatherSurface}=await import('/src/art/pixels.js')
    const {roomGrid}=await import('/src/art/roomArt.js')
    const {createRocker,rockerRoll}=await import('/src/art/rocker.js')
    const {drawRockingBoots,rockingMotion}=await import('/src/art/bedroomKeeper.js')
    const {post,weatherVane}=await import('/src/art/construction.js')
    const {clockwork,cog,fresnel,radius}=await import('/src/art/fresnel.js')
    const {projectBeacon}=await import('/src/art/perspective.js')
    const {lanternCamera}=await import('/src/art/lanternCamera.js')
    const {towerFigures}=await import('/src/art/lanternKeeper.js')
    for(const scale of [1,4]) {
      const make=scale===1?surface:weatherSurface
      const pixels=(p,x,y,w,h)=>p.ctx.getImageData(x*scale,y*scale,w*scale,h*scale).data
      function separate(a,b,label) {
        for(let i=3;i<a.length;i+=4) if(a[i]>190 && b[i]>190) throw Error(label+' at '+scale+'x')
      }

      // Omit the keeper so the far boot cannot hide a floating runner.
      // Ignore the translucent floor shadows when checking the bottom row.
      const drawRocker=createRocker()
      const chair=scale===1?surface(124,149):roomGrid(124,149)
      chair.ctx.translate(62*scale,126*scale)
      for(let i=-100;i<=100;i++) {
        chair.ctx.clearRect(-62*scale,-126*scale,124*scale,149*scale)
        drawRocker(chair,i/100)
        for(const x of [27,88]) {
          const strip=pixels(chair,x-9,136,18,4)
          const last=strip.findLastIndex((v,j)=>j%4===3 && v===255)
          if(Math.floor(last/(18*scale*4))!==2*scale-1) {
            throw Error('Rocker lost floor contact at '+scale+'x, side '+x+', swing '+i)
          }
        }
      }

      // Check the toe pixels separately from the opaque wood behind them.
      for(let i=0;i<=200;i++) {
        chair.ctx.clearRect(-62*scale,-126*scale,124*scale,149*scale)
        const motion=rockingMotion(i*.04)
        drawRockingBoots(chair,motion,rockerRoll(motion.swing).across(-16,-.26))
        for(const [foot,x] of [[motion.far,26],[motion.near,46]]) {
          const strip=pixels(chair,x-6,126+foot.ground-12,13,15)
          const last=strip.findLastIndex((v,j)=>j%4===3 && v===255)
          const bottom=Math.floor(last/(13*scale*4))+1-12*scale
          // Either end of the six-pixel toe pad can be lowest in flight.
          const low=foot.y-foot.ground+6*Math.max(0,Math.sin(foot.angle))
          if(bottom>0 || bottom!==Math.round(low*scale)) {
            throw Error('Boot missed toe position at '+scale+'x, side '+x+', frame '+i)
          }
        }
      }

      // The pole hides the far end of the arrow in both end-on views.
      const pole=make(32,32)
      post(pole,16,27,22)
      const shaft=pixels(pole,15,9,3,5)
      for(const elapsed of [9345000,85695000]) {
        const vane=make(32,32)
        vane.ctx.translate(0,76)
        weatherVane(vane,16,5,elapsed)
        if(pixels(vane,15,9,3,5).some((v,i)=>v!==shaft[i])) throw Error('Vane crossed spindle')
      }

      // Sample a full turn at uneven tooth phases. Test the silhouettes
      // separately so the last wheel painted cannot hide a collision.
      const wheels=Array.from({length:4},()=>make(64,32))
      const lamp=make(108,168)
      for(let i=0;i<49;i++) {
        const time=28*i/49,images=[]
        clockwork(5,2*Math.PI*i/49,(x,y,n,a)=>{
          const p=wheels[images.length]
          p.ctx.clearRect(0,0,64,32)
          cog(p.ctx,x+32,y-49,n,a)
          const data=pixels(p,0,0,64,32)
          for(const other of images) separate(data,other,'Overlapping teeth')
          images.push(data)
        })
        if(images.length!==4) throw Error('Missing clockwork')
        for(const level of [3,4,5]) {
          const light=projectBeacon(time,400,0,level)
          lamp.ctx.clearRect(0,0,108,168)
          lamp.ctx.save()
          lamp.ctx.translate(54,68)
          fresnel(lamp.ctx,{light,time,sky:{daylight:1,direct:1}},level,null)
          lamp.ctx.restore()
          const edge=radius(level)+2
          for(const x of [54-edge-4,54+edge]) {
            if(pixels(lamp,x,43,4,40).some(v=>v)) throw Error('Lens outside frame at level '+level)
          }
        }
      }

      // The west window is closest to the eyepiece in portrait.
      const view=lanternCamera({w:370,h:480,lanternHorizon:200})
      const state={task:null,elapsed:10000,levels:{lens:3},horizon:{watch:null,notch:[1,2]},
        workshop:{pieces:{scopeMount:{shown:true}}}}
      const scene={room:'lantern',action:'polish',since:0}
      const p=make(90,110)
      for(let i=0;i<24;i++) {
        let scope,keeper
        const place=(spot,paint,size=1)=>{
          if(spot===view.spots.seat || spot.depth===-Infinity) return
          p.ctx.clearRect(0,0,90,110)
          p.ctx.save()
          p.ctx.translate(spot.x-38,spot.y+45)
          p.ctx.scale(spot.zoom*size,spot.zoom*size)
          paint()
          p.ctx.restore()
          if(spot===view.spots.scope) scope=pixels(p,0,0,90,110)
          else keeper=pixels(p,0,0,90,110)
        }
        towerFigures(p,{}, {time:i*Math.PI/36,motion:true,light:{power:0}},state,scene,null,view,place,null)
        separate(keeper,scope,'Telescope in wiping path')
      }
    }
  })
}

async function verifyRooms(page,name) {
  if(name==='desktop') await verifyMechanisms(page)
  const images=await page.evaluate(async({furniture,bedroomPieces})=>{
    const {backrest}=await import('/src/art/studyKeeper.js')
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
      const glass=plane.children.find(s=>s.visible && s.label==='window-glass')
      function transmission(scale) {
        choice.value=String(scale)
        tick()
        const visible=plane.children.filter(s=>s.visible)
        const pane=visible.find(s=>s.label==='window-glass')
        if(!pane || visible.indexOf(pane)!==(room==='study'?1:0)) throw Error('Wrong layer outside '+room)
        const wall=plane.children.find(s=>s.visible && s.width===canvas.width/scale && s.scale.x===1/scale)
        if(!wall || wall.texture.source.resource.height!==canvas.height) throw Error('Missing wall in '+room)
        const ctx=wall.texture.source.resource.getContext('2d')
        if(room==='study') {
          // The empty chair must show the same opaque shawl as the occupied one.
          const {chair,desk,right}=sceneWorld.roomLayout
          const back=backrest({density:scale})
          const expected=back.getContext('2d').getImageData(0,0,back.width,back.height).data
          const actual=ctx.getImageData((chair-35)*scale,(desk-14)*scale,back.width,back.height).data
          for(let i=0;i<expected.length;i+=4) if(expected[i+3]===255 &&
            (expected[i]!==actual[i] || expected[i+1]!==actual[i+1] || expected[i+2]!==actual[i+2]))
            throw Error('Desk overlaps empty chair at '+scale+'x')

          // Compare the bottle on the finished frame, including the steam.
          const journal=state.journal
          const bottle=()=>canvas.getContext('2d').getImageData((right-28)*scale,
            (desk-25)*scale,10*scale,17*scale).data
          state.journal={...journal,bottle:1,cleared:true}
          tick()
          const alone=bottle()
          delete state.journal.cleared
          tick()
          if(bottle().some((v,i)=>v!==alone[i])) throw Error('Cup overlaps bottle at '+scale+'x')
          delete state.journal.bottle
          tick()
          if(!bottle().some((v,i)=>v!==alone[i])) throw Error('Missing bottle at '+scale+'x')
          state.journal=journal
          tick()
        }
        const opening=ctx.getImageData(scale*pane.x,scale*pane.y,scale*pane.width,scale*pane.height)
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
        if(canvas.toDataURL()!==full || count!==plane.children.length || !glass.visible) {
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

        // A gust changes the glass below the sash. Each cached resolution
        // must lose the reflection when the watch ends, even on a dry day.
        state.elapsed=990000
        window.catVisit={place:'window',since:state.elapsed-10000}
        const paneImage=scale=>{
          choice.value=String(scale)
          tick()
          return plane.children.find(s=>s.visible && s.label==='window-glass').texture.source.resource.toDataURL()
        }
        const plain={1:paneImage(1),4:paneImage(4)}
        window.testPose={indoor:{action:'watch',room:'study',since:state.elapsed-10000}}
        for(const n of [1,4]) if(paneImage(n)===plain[n]) throw Error('Missing reflection on '+n+'x glass')
        delete window.testPose
        delete window.catVisit
        for(const n of [1,4]) if(paneImage(n)!==plain[n]) throw Error('Stale reflection on '+n+'x glass')
        state.elapsed=90000
      } else {
        state.motion=true
        window.testPose={indoor:{action:'read',room:'bedroom',key:'lamplight',bedside:true,since:0}}
        window.catVisit={place:'basket',since:state.elapsed-1840}
        for(const n of [1,4]) {
          choice.value=String(n)
          tick()
          const visible=plane.children.filter(s=>s.visible)
          const actor=(w,h)=>visible.findIndex(s=>s.texture.width===w*n && s.texture.height===h*n)
          const reader=actor(120,146),basket=actor(76,62)
          if(!petPose.inBasket || reader<0 || basket<=reader) throw Error('Boots over cat at '+n+'x')
        }
        delete window.testPose
        delete window.catVisit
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
  await page.evaluate(async()=>{
    const {facadeLight}=await import('/src/art/buildings.js')
    const {quarterGrid,surface}=await import('/src/art/pixels.js')
    const {cottageWindows}=await import('/src/art/anchors.js')
    // Sample the panes alone, without the rain in front of the camera.
    // With no lamps or beam, only drops should move across dark glass.
    for(const compact of [false,true]) {
      const pixels=quarterGrid(surface(560,96))
      pixels.ctx.translate(560,48)
      const panes=(time,rain)=>{
        const {ctx}=pixels
        ctx.clearRect(-560,-48,560,96)
        const levels={sun:0,moon:0,lamp:0,film:1,flash:0}
        facadeLight(pixels,{compact},{sky:{shadowX:0},light:{power:0},rain,time},levels)
        return cottageWindows.map(([x])=>{
          const scale=compact?.78:1
          return ctx.getImageData(560+x*4*scale,16,44*scale,56).data
        })
      }
      const still=panes(0,0), first=panes(0,1), next=panes(1,1)
      for(let i=0;i<first.length;i++) {
        if(still[i].some(v=>v) || !first[i].some((v,j)=>v!==next[i][j]))
          throw Error('Rain on cottage pane '+[i,compact])
      }
    }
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
    // Sample halfway between octants. At exactly half a turn sin(π)
    // is positive but too small to light even one pixel of the rail.
    ticker.speed=10*(1.75+3.5-frame.time%3.5)
    tick()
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

async function verifyShore(page) {
  await page.evaluate(async()=>{
    const {drawKeeper}=await import('/src/art/keeper.js')
    const {drawCoastCat}=await import('/src/art/cat.js')
    const {shipping}=await import('/src/art/shipping.js')
    const {stairLamp,pierLamp}=await import('/src/art/anchors.js')
    const {drawFixtures,drawSites,post}=await import('/src/art/construction.js')
    const {drawLanding}=await import('/src/art/bay.js')
    const {drawShore,landingView}=await import('/src/art/shore.js')
    const {maskPierWater,shoreline}=await import('/src/art/motion.js')
    const {drawArbor,drawTerrace}=await import('/src/art/terrace.js')
    const {drawGarden}=await import('/src/art/garden.js')
    const {drawWonder}=await import('/src/art/wonders.js')
    const {surface,weatherSurface}=await import('/src/art/pixels.js')
    const {ticker,stage,renderer}=stageApp
    const sprite=name=>stage.children.find(g=>g.label===name).children.find(s=>s.visible)
    const choice=document.querySelector('#art-preview')
    const {state}=sample
    const saved=structuredClone(state),previous=choice.value
    visit('coast')
    // Settled snow, no falling flakes. Keep the keeper on the jetty.
    Object.assign(state,{motion:false,task:'fish'})
    for(const scale of [1,4]) {
      Object.assign(state,{built:saved.built,task:'fish',levels:{...saved.levels,pier:1}})
      window.catVisit={place:'study',since:0}
      choice.value=String(scale)
      const lamps=[stairLamp,pierLamp]
      function exposed(p,mask,name) {
        const {width,height}=mask.canvas
        const art=mask.ctx.getImageData(0,0,width,height).data
        const caps=mask.snow?.ctx.getImageData(0,0,width,height).data
        const layer=p.ctx.getImageData((frame.x+mask.x)*scale,(frame.y+mask.y)*scale,width,height).data
        for(let i=3;i<art.length;i+=4) if(art[i]===255 && !caps?.[i] && layer[i])
          throw Error(name+' obscured at '+scale+'x, time '+state.elapsed)
      }
      let shores=0,posts=0
      window.checkPosts=(p,mask)=>{
        posts++
        exposed(p,mask,'Pier post or rope')
        const {end}=sceneWorld.layout
        const spans=(sheet,offset)=>sheet.ctx.getImageData(
          (end+offset+8-mask.x)*scale,(76-mask.y)*scale,16*scale,8*scale
        ).data.some((v,i)=>i%4===3 && v)
        const steps=state.built.landing!==undefined
        if(spans(mask,0) || !spans(mask,28) || spans(mask,56)===steps)
          throw Error('Wrong pier opening at '+scale+'x')
        if(mask.snow && (spans(mask.snow,0) || steps && spans(mask.snow,56)))
          throw Error('Snow suspended in a pier opening at '+scale+'x')
      }
      window.checkShore=(p,terrain)=>{
        shores++
        exposed(p,terrain.stairs,'Stair or lamp')
        exposed(p,terrain.gear,'Pier gear')
        // The pools already lie on the boards. Only the glass and halo are still to come.
        for(const [x,y,h] of [...lamps.map(([x,y])=>[x,y-16,16]),[scale===1?4:5,21,1],[27,38,1]]) {
          const post=p.ctx.getImageData((frame.x+x)*scale,(frame.y+y)*scale,scale,h*scale).data
          if(post.some((v,i)=>i%4===3 && v)) throw Error('Obscured post at '+[x,y]+' at '+scale+'x')
        }
      }
      function lanternGlass(elapsed) {
        state.elapsed=elapsed
        ticker.update(ticker.lastTime+100)
        const landing=sprite('landing')
        const ctx=landing.texture.source.resource.getContext('2d')
        return lamps.flatMap(([x,y])=>[...ctx.getImageData(
          (frame.x+x-3-landing.x)*scale,(frame.y+y-26-landing.y)*scale,6*scale,7*scale).data])
      }
      const bare=lanternGlass(20590000),snowy=lanternGlass(26820000)
      if(bare.some((v,i)=>v!==snowy[i])) throw Error('Snow crosses lantern glass at '+scale+'x')
      if(renderer.resolution!==scale) throw Error('Wrong stair resolution')
      if(!frame.snowCover || frame.snow || pose.stairs || petPose.stairs) throw Error('Expected empty snowy stairs')
      const {land,front:jetty}=window.testTerrain
      const rail=jetty.rail
      const {width,height}=rail.canvas
      const wood=rail.ctx.getImageData(0,0,width,height).data
      const caps=rail.snow.ctx.getImageData(0,0,width,height).data
      const front=sprite('foreground').texture.source.resource.getContext('2d')
      const overlay=front.getImageData(
        (frame.x+rail.x)*scale,(frame.y+rail.y)*scale,width,height).data
      // Only the rail's own snow may cover the wood in the foreground.
      for(let i=3;i<wood.length;i+=4) {
        if(wood[i]===255 && !caps[i] && overlay[i]) throw Error('Snow obscures stair rail at '+scale+'x')
      }
      const {layout,w,h}=sceneWorld
      function checkDeposits(plane,x,y,width,height,mask) {
        const left=(x-(plane.x??-layout.originX))*scale,top=(y-(plane.y??-layout.originY))*scale
        const w=width*scale,h=height*scale
        const solid=mask?.ctx.getImageData(0,0,w,h).data
        const own=mask?.snow.ctx.getImageData(0,0,w,h).data
        for(const layer of ['snow','frost']) {
          const pixels=plane[layer].ctx.getImageData(left,top,w,h).data
          for(let i=3;i<pixels.length;i+=4) {
            if(pixels[i] && (!mask || (solid[i]===255 && !own[i])))
              throw Error(layer+' crosses '+[x,y]+' at '+scale+'x')
          }
        }
      }
      const forest=land.rail,{x,y}=layout.clearing
      checkDeposits(land,forest.x,forest.y,forest.canvas.width/scale,forest.canvas.height/scale,forest)
      // Sample the cut faces clear of the snowy upper handrail in 1x.
      checkDeposits(land,x+12,y-6,5,2)
      checkDeposits(land,x-10,y-(scale===1?7:3),4,2)
      // Stop above the snowy mooring posts in front of the barrels.
      for(const x of [-55,-42]) checkDeposits(jetty,x-5,69,10,1)
      checkDeposits(jetty,layout.lampPost+1,45,2,21)

      // Check the built fixtures before the near rail, in every season.
      state.built={...saved.built,lamps:0,rack:0,arbor:0,nets:0}
      state.levels.pier=4
      let checked=0
      window.checkFixtures=({ctx})=>{
        checked++
        const expected=(scale===4?weatherSurface:surface)(w,h)
        drawFixtures(expected,state,layout,frame)
        function checkFixture(x,y,width,height) {
          const args=[(frame.x+x)*scale,(frame.y+y)*scale,width*scale,height*scale]
          const actual=ctx.getImageData(...args).data
          const clear=expected.ctx.getImageData(...args).data
          // The night glow may round differently on GPU and CPU canvases.
          if(!clear[3] || clear.some((v,i)=>Math.abs(actual[i]-v)>3))
            throw Error('Obscured fixture at '+[x,y]+' at '+scale+'x, time '+state.elapsed)
        }
        for(const [x,y] of [[-5,28],[35,54],[9,70]]) {
          checkFixture(x-2,y-12,5,6)
          checkFixture(x,y-6,1,4)
        }
        const {rack}=layout
        const left=Math.ceil(10*rack.scale)
        checkFixture(rack.x+left,60,Math.floor(13*rack.scale)-left,7)
      }
      const times=[890000,3845000,11100000,8160000,14120000,16790000,20590000,26820000]
      const bed=(scale===4?weatherSurface:surface)(64,48)
      const box=layout.arbor.x+32
      function checkPlants(crosswind) {
        const c={...frame,wind:1,storm:1,crosswind,x:12-box,y:0}
        const {ctx}=bed
        // Inspect the moving strip alone. Even in portrait the posts must
        // be clear at the native pixel centres of the static garden.
        const width=layout.compact?.78:1
        const origin={layout,x:Math.ceil(154*width),y:16}
        for(const [stage,building] of [[1,false],[1,true],[2,false]]) {
          ctx.clearRect(0,0,64,48)
          drawGarden(bed,origin,c,stage,building)
          const columns=scale===1?[[3,6],[48,51]]:[[13,23],[193,203]]
          if(building || stage===2) {
            if(scale===1) for(const x of [2,13,26,39,50]) columns.push([x,x+2])
            else for(const x of [8,31,63,106,149,181,204]) columns.push([x-2,x+3])
          }
          const pixels=ctx.getImageData(0,21*scale,64*scale,9*scale).data
          if(!pixels.some((v,i)=>i%4===3 && v)) throw Error('Missing garden plants')
          for(let i=3;i<pixels.length;i+=4) if(pixels[i]) {
            const x=((i>>2)%(64*scale)+.5-(origin.x-154*width)*scale)/width
            if(columns.some(([a,b])=>x>=a && x<b))
              throw Error('Plant over garden frame at '+[scale,state.elapsed,stage,building,crosswind,x])
          }
        }
        // Compare the hive and both posts to the same wood without herbs.
        function terrace(built) {
          ctx.clearRect(0,0,64,48)
          drawTerrace(bed,{...state,built,jobs:{},store:0},layout,c)
          if(!built.herbs) for(const x of [24,44]) post(bed,x,41,6)
          return [[5,27,15,13],[23,35,3,7],[43,35,3,7]].flatMap(rect=>
            [...ctx.getImageData(...rect.map(v=>v*scale)).data])
        }
        const bare=terrace({hive:1}),grown=terrace({hive:1,herbs:1})
        if(bare.some((v,i)=>v!==grown[i])) throw Error('Herbs over hive or posts at '+[scale,state.elapsed,crosswind])
      }
      const water=(scale===4?weatherSurface:surface)(w,h)
      let seaChecks=0
      window.checkSea=({ctx},{rocks})=>{
        const image=rocks.texture.source.resource
        const {width,height}=image
        const solid=image.getContext('2d').getImageData(0,0,width,height).data
        const sea=ctx.getImageData(rocks.x*scale,rocks.y*scale,width,height).data
        if(!sea.some((a,i)=>i%4===3 && a)) throw Error('Empty sea')
        if(solid.some((a,i)=>i%4===3 && a===255 && sea[i])) throw Error('Wave over offshore rock')
        seaChecks++
      }
      for(const elapsed of times) {
        state.elapsed=elapsed
        ticker.update(ticker.lastTime+100)
        const {front,settle}=window.testTerrain
        for(const wind of [-1,0,1]) checkPlants(wind)
        // Include both extremes of the tide and wind blowing into the bank.
        for(const drop of [0,6]) {
          const c={...frame,time:.86,wind:1,crosswind:1,storm:1,surf:1,wet:0,date:{...frame.date,drop}}
          water.ctx.clearRect(0,0,w,h)
          shoreline(water,sceneWorld,c,front)
          if(front.bank) exposed(water,front.bank,'Inlet bank')
          function checkLedge(ctx,x,y,left,top,width,height) {
            const solid=front.ctx.getImageData((x-(front.x??-layout.originX))*scale,
              (y-(front.y??-layout.originY))*scale,width*scale,height*scale).data
            const moving=ctx.getImageData(left*scale,top*scale,width*scale,height*scale).data
            if(!moving.some((a,i)=>i%4===3 && a)) throw Error('Missing water or landing')
            if(solid.some((a,i)=>i%4===3 && a===255 && moving[i]))
              throw Error('Water or landing over ledge at '+[scale,elapsed,drop,x])
          }
          const x=layout.end-10
          checkLedge(water.ctx,x,103,c.x+x,c.y+103,-x,65)
          const boat=landingView(water,{...state,built:{...state.built,landing:0,rowboat:0}},layout,c,front)
          checkLedge(boat.canvas.getContext('2d'),boat.x,103,0,103-boat.y,boat.width,boat.y+boat.height-103)
        }
        if(frame.date.season===0 || frame.date.season===2) {
          // The verge may change beside the rails, never on their wood.
          for(const mask of [front.stairs,front.gear]) {
            const {width,height}=mask.canvas
            const solid=mask.ctx.getImageData(0,0,width,height).data
            const sample=seasonStrength=>{
              settle({seasonStrength})
              return front.ctx.getImageData((mask.x-(front.x??-layout.originX))*scale,
                (mask.y-(front.y??-layout.originY))*scale,width,height).data
            }
            const bare=sample(0),grown=sample(1)
            if(bare.some((v,i)=>solid[i|3]===255 && v!==grown[i])) throw Error('Verge hides fixed artwork at '+scale+'x')
          }
        }
      }
      delete window.checkFixtures
      delete window.checkSea
      if(seaChecks!==times.length) throw Error('Missing offshore samples')
      if(checked!==times.length) throw Error('Missing shore samples')
      state.built={...state.built,landing:0,boathouse:0}
      for(const elapsed of [3845000,11100000,16790000,26820000]) {
        let house,empty
        for(const [task,place] of [['light','study'],['fish','study'],['light','pier']]) {
          Object.assign(state,{elapsed,task})
          window.catVisit={place,since:elapsed}
          ticker.update(ticker.lastTime+100)
          if(!!petPose.onPier!==(place==='pier') || !!pose.onPier!==(task==='fish')) throw Error('Wrong pier occupancy')
          const p=sprite('foreground').texture.source.resource.getContext('2d')
          const crop=[(frame.x+layout.end+46)*scale,(frame.y+77)*scale,52*scale,28*scale]
          if(!house) {
            const expected=(scale===4?weatherSurface:surface)(w,h)
            drawLanding(expected,state,layout,frame)
            expected.ctx.translate(frame.x,frame.y)
            maskPierWater(expected,layout,testTerrain.front)
            house=expected.ctx.getImageData(...crop).data
            if(!house.some((v,i)=>i%4===3 && v===255)) throw Error('Missing boathouse')
          }
          // Water and footprints can change in the gaps beside the roof.
          const actual=p.getImageData(...crop).data
          // Allow rounding between canvases, but require identical pixels
          // on the same canvas with the keeper, the cat and neither present.
          empty??=actual
          if(house.some((v,i)=>house[i|3]===255 && (Math.abs(v-actual[i])>2 || actual[i]!==empty[i])))
            throw Error('Post crosses landing or boathouse at '+scale+'x, time '+elapsed)
        }
      }
      if(shores!==2+times.length+12 || posts!==shores) throw Error('Missing shore or pier checks')
      delete window.checkShore
      // Sample the bird on both sides of touchdown, while it crosses the glass.
      Object.assign(state,{motion:true,task:null,autoLeisure:false})
      for(const elapsed of [890000,11100000,14120000,26820000]) {
        state.elapsed=elapsed
        for(const age of [1350,9050]) {
          window.catVisit={place:'pier',since:elapsed-age}
          ticker.update(ticker.lastTime+100)
          if(!petPose.gull?.flight) throw Error('Expected a gull in flight')
          const {moorings}=testTerrain.front
          const glass=moorings.ctx.getImageData((layout.end+3-moorings.x)*scale,(68-moorings.y)*scale,1,1)
          if(!glass.data[3]) throw Error('Missing end lantern in front of gull')
        }
      }
      delete window.checkPosts
      const make=scale===4?weatherSurface:surface
      const expected=make(w,h),actual=make(w,h)
      const crop=(ctx,x,y,a,b)=>ctx.getImageData(x*scale,y*scale,a*scale,b*scale).data
      function unchanged(mask,before,after,name) {
        if(!mask.some((v,i)=>i%4===3 && v===255)) throw Error('Missing '+name)
        if(before.some((v,i)=>mask[i|3]===255 && v!==after[i]))
          throw Error(name+' obscured at '+scale+'x, time '+state.elapsed)
      }
      // Check the window and crate fronts against the same terrace without the nearer roofs.
      function terraceDetails(sheet,built) {
        sheet.ctx.clearRect(0,0,w,h)
        const s={...state,store:4,journal:{},jobs:{},built:{chartroom:0,...built}}
        drawSites(sheet,s,layout,frame)
        drawArbor(sheet,s,layout,frame)
        drawTerrace(sheet,s,layout,frame)
        const {x,y,scale:size}=layout.chartroom
        return [
          crop(sheet.ctx,frame.x+x-6*size,frame.y+y-11*size,11*size,6*size),
          crop(sheet.ctx,frame.x-57,frame.y+51,25,14),
        ]
      }
      const clearView=terraceDetails(expected,{})
      const fullView=terraceDetails(actual,{arbor:0,hive:0,nets:0,smokehouse:0,hut:0})
      for(const [i,name] of ['Chart room window','Supply crates'].entries()) {
        unchanged(clearView[i],clearView[i],fullView[i],name)
      }
      // Only open gaps between the boards should reveal passing bees.
      for(const elapsed of [990000,11059000]) {
        state.elapsed=elapsed
        window.catVisit={place:'study',since:elapsed}
        ticker.update(ticker.lastTime+100)
        const c={...frame,time:1.7}
        const area=[c.x+layout.arbor.x-18,c.y+14,38,19]
        expected.ctx.clearRect(0,0,w,h)
        drawArbor(expected,state,layout,c)
        const bench=crop(expected.ctx,...area)
        const terrace=built=>{
          actual.ctx.clearRect(0,0,w,h)
          drawShore(actual,sceneWorld,{...state,built},c,c,testTerrain.front,[],true)
          return crop(actual.ctx,...area)
        }
        unchanged(bench,terrace(state.built),terrace({...state.built,hive:0}),'Arbor')
      }
      // The wisps should move between the pilings, behind both occupants.
      Object.assign(state,{task:'fish',motion:false})
      window.catVisit={place:'pier',since:0}
      for(const elapsed of [530000,42015000,20390000,20430000]) {
        state.elapsed=elapsed
        const area=[layout.centre+layout.end,sceneWorld.horizon+55,52,43]
        const pier=skip=>{
          window.skipPierFog=skip
          ticker.update(ticker.lastTime+100)
          return crop(sprite('foreground').texture.source.resource.getContext('2d'),...area)
        }
        const bare=pier(true),mist=pier(false)
        if(!pose.onPier || !petPose.onPier || !mist.some((v,i)=>v!==bare[i])) throw Error('Missing pier mist or occupants')
        expected.ctx.clearRect(0,0,w,h)
        drawKeeper(expected,sceneWorld,frame,pose)
        drawCoastCat(expected,sceneWorld,petPose,frame.time)
        unchanged(crop(expected.ctx,...area),bare,mist,'Keeper or cat in fog')
      }
      delete window.skipPierFog
      // Place a dense band of far precipitation across the mast and a line
      // of water impacts through the gate. Both must disappear on solid art.
      Object.assign(state,{task:null,buoys:288000,journal:{ruins:0}})
      for(const elapsed of [75000,10265000,43360000,23220000]) {
        state.elapsed=elapsed
        ticker.update(ticker.lastTime+100)
        const {horizon}=sceneWorld
        const area=[0,horizon,Math.ceil(w*.32),39]
        const key=frame.snow?'flakes':'rain',original=sceneWorld[key]
        const sea=layers=>{
          sceneWorld[key]=layers
          ticker.update(ticker.lastTime+100)
          return crop(sprite('water').texture.source.resource.getContext('2d'),...area)
        }
        function band(row,offset) {
          const end=horizon+row
          const age=frame.snow?(end+offset-frame.time*16)/end:(end+offset-frame.time*100)/(end+32)
          return Array.from({length:w},(_,x)=>({x,end,speed:100,phase:age-Math.floor(age)}))
        }
        // Row 28 crosses the masonry, clear of the cutter's translucent wake.
        const far=band(14,-2),rings=band(28,10)
        const bare=sea([[],[],[]]),wet=sea([far,frame.snow?[]:rings,[]])
        sceneWorld[key]=original
        if(!wet.some((v,i)=>v!==bare[i])) throw Error('Missing far precipitation')
        expected.ctx.clearRect(0,0,w,h)
        shipping(expected,sceneWorld,frame,state)
        // Avoid antialiased edges where the rolling hull and the sail
        // are rasterised differently on the GPU and the readback canvas.
        const mask=crop(expected.ctx,...area),stride=4*area[2]*scale
        const solid=mask.slice()
        for(let i=3;i<mask.length;i+=4) {
          if(mask[i-4]!==255 || mask[i+4]!==255 || mask[i-stride]!==255 || mask[i+stride]!==255) solid[i]=0
        }
        unchanged(solid,bare,wet,'Cutter or western gate')
      }
      Object.assign(state,{motion:true,buoys:saved.buoys})
      // Natural whale and migration crossings. Compare with the lights off
      // at exactly the same instant, on the shared sea outside both windows.
      for(const elapsed of [60031737,38430320,14188499,49720634,w<360?57266593:57260442,75827329]) {
        state.elapsed=elapsed
        const sea=journal=>{
          state.journal=journal
          ticker.update(ticker.lastTime+100)
          return crop(sprite('water').texture.source.resource.getContext('2d'),0,sceneWorld.horizon-85,w,98)
        }
        const unlit=sea({}),lit=sea({map:1,three:1})
        if(!unlit.some((v,i)=>v!==lit[i])) throw Error('Missing green signals')
        expected.ctx.clearRect(0,0,w,h)
        drawWonder(expected,sceneWorld,frame)
        unchanged(crop(expected.ctx,0,sceneWorld.horizon-85,w,98),unlit,lit,frame.wonder.key)
      }
      Object.assign(state,{motion:false,journal:saved.journal,autoLeisure:saved.autoLeisure})
      delete window.catVisit
    }
    Object.assign(state,saved)
    choice.value=previous
    ticker.update(ticker.lastTime+100)
  })
  console.log('OK',page.viewportSize(),'four seasons, stairs, lamps, woodlot, pier gear, rack and boathouse at 1x and 4x')
}

async function verifyBayAndCliffs(page) {
  await page.evaluate(async()=>{
    window.comparingCliffs=true
    const {projectBeacon}=await import('/src/art/perspective.js')
    const {drawBay,bayLayout,shelteredWater}=await import('/src/art/bay.js')
    const {cape}=await import('/src/art/bayTerrain.js')
    const {archX}=await import('/src/art/anchors.js')
    const {beach,breakwater}=await import('/src/art/foreshore.js')
    const {depot}=await import('/src/art/depot.js')
    const {boatSeats,boatSide}=await import('/src/art/rowboat.js')
    const {dome}=await import('/src/art/cliffBuildings.js')
    const {drawCliffs,observatory,belfry}=await import('/src/art/cliffs.js')
    const {hutSites}=await import('/src/art/cliffTerrain.js')
    const {drawRain,drawSnow}=await import('/src/art/particles.js')
    const {surface,weatherSurface}=await import('/src/art/pixels.js')
    const {ticker,stage}=stageApp
    const {state,view}=sample, saved=structuredClone(state)
    const choice=document.querySelector('#art-preview'),previous=choice.value
    const foreground=()=>stage.children.find(g=>g.label==='foreground').children.find(s=>s.visible).texture.source.resource.getContext('2d')
    const water=new Set(['#13193370','#c2e9e9a1','#ffcd79a1','#df7a3988','#69a5ab93','#d1f1e0cf'])
    Object.assign(state,{motion:true,store:5,task:null,light:90,built:{...state.built,landing:0,boathouse:0,rowboat:0,breakwater:0,fogBell:0,observatory:0,smokehouse:0,hut:0,rack:0,chartroom:0}})
    // The mobile canvas grows when the coastal zoom controls disappear.
    // Read the horizon only after the new layout has been rendered.
    view.frameRoom('cliffs')
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    ticker.update(ticker.lastTime+100)
    for(const scale of [1,4]) {
      choice.value=String(scale)
      const {w,h,horizon}=sceneWorld
      const make=scale===4?weatherSurface:surface
      const actual=make(w,h),clear=make(w,h)
      // Compare the opaque shutters with the same panels on the building.
      // The telescope must emerge through the gap without crossing either panel.
      for(const [open,snow] of [[.05,0],[.25,0],[.6,0],[.84,0],[1,0],[.84,1],[1,1]]) {
        const building=make(120,100),panels=make(120,100)
        observatory(building,60,100,5,open,snow)
        panels.ctx.translate(60,59)
        dome(panels,open,snow)
        const pixels=p=>p.ctx.getImageData(0,0,120*scale,59*scale).data
        const a=pixels(building),b=pixels(panels)
        for(let i=0;i<b.length;i+=4) if(b[i+3]===255 &&
          Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>2)
          throw Error('Obscured dome at '+[scale,open,i])
        if(open===1 && !a.subarray(0,120*10*4*scale*scale).some(v=>v))
          throw Error('Telescope did not extend at '+scale+'x')
      }
      // The casting moves under the fixed roof. Returning from a snowy
      // construction site must restore both completed buildings exactly.
      const sample=make(190,112)
      function buildings(n,snow,angle) {
        sample.ctx.clearRect(0,0,190,112)
        belfry(sample,40,104,n,angle,snow,{x:10,y:-12},frame)
        observatory(sample,135,104,n,0,snow)
        return sample.ctx.getImageData(0,0,190*scale,112*scale).data
      }
      // Canvas readbacks can round a blended colour by one channel value.
      const changed=(a,b)=>a.some((v,i)=>Math.abs(v-b[i])>1)
      // The uncharted summit appears through the opening only once the
      // coast is mapped. The span and the sky beneath it must stay put.
      const west=archX(w),stride=4*scale*scale*4
      function horizonStrip(room) {
        view.frameRoom(room)
        ticker.update(ticker.lastTime+100)
        if(view.room!==room || window.headlands.canvas.width!==w*scale) throw Error('Wrong horizon in '+room)
        return window.headlands.ctx.getImageData((west-2)*scale,0,4*scale,34*scale).data
      }
      const journal=state.journal
      state.journal={...journal}
      delete state.journal.coast
      const before=horizonStrip('coast')
      state.journal.coast=0
      const after=horizonStrip('bay')
      if(!before[8*stride+3] || before[20*stride+3] || changed(before.slice(0,22*stride),after.slice(0,22*stride)) ||
         before[30*stride+3] || !after[30*stride+3]) throw Error('Western arch or mapped summit at '+[scale,w])
      for(const room of ['coast','study','bedroom','cliffs']) {
        if(changed(horizonStrip(room),after)) throw Error('Different arch in '+room+' at '+scale+'x')
      }
      state.journal=journal
      // Isolate the strandline and wall from the waves. A tide change
      // can uncover stones but cannot move the seat or the marker.
      function shore(drop,tide,stage=5,snow=0,time=1,motion=false) {
        const c={time,motion,date:{drop,tide,hours:[22,4,10,16][tide]},light:{power:0,exposure:1},wind:0,fog:0}
        const sea={foam:0,energy:0,surf:0,wind:0,drift:0}
        sample.ctx.clearRect(0,0,190,112)
        beach(sample,112,-8,snow,c,sea)
        const crop=(x,y,w,h)=>sample.ctx.getImageData(x*scale,y*scale,w*scale,h*scale).data
        const wash=crop(46,75,18,14)
        breakwater(sample,190,{tip:90,base:44,count:8},stage,snow,c,sea,{x:20,scale:.47,depth:36},-8)
        return {wash,seat:crop(86,21,42,26),birds:crop(138,29,44,16),pool:crop(133,48,20,7),
          foot:crop(94,53,24,7),wall:crop(80,20,110,60)}
      }
      const high=shore(0,0),low=shore(6,2)
      if(changed(high.seat,low.seat) || !changed(high.wash,low.wash) || !changed(high.foot,low.foot))
        throw Error('Tide at the beach or wall at '+scale+'x')
      if(!changed(high.birds,shore(0,1).birds) || !changed(low.pool,shore(6,3).pool))
        throw Error('Missing sandpipers or rock pool at '+scale+'x')
      // With the surface glints suppressed, only the shrimp crosses the pool.
      if(!changed(shore(6,2,5,0,2,true).pool,shore(6,2,5,0,6,true).pool) ||
        changed(low.pool,shore(6,2,5,0,6,false).pool) ||
        changed(shore(6,3,5,0,2,true).pool,shore(6,3,5,0,6,true).pool))
        throw Error('Shrimp outside low tide or wrong motion at '+scale+'x')
      let prior=low.wall
      for(let stage=4;stage>=1;stage--) {
        const next=shore(6,2,stage).wall
        if(!changed(prior,next)) throw Error('Breakwater stage '+stage+' at '+scale+'x')
        prior=next
      }
      if(!changed(low.wall,shore(6,2,5,1).wall) || changed(low.wall,shore(6,2).wall))
        throw Error('Snow or thaw at the breakwater at '+scale+'x')
      // Isolate the headland from waves, fog and the rotating light.
      // Gusts move the crowns without displacing the cliff below them.
      function headland(crosswind,snow) {
        const c={date:{season:3},wind:1,crosswind}
        const ctx=cape(sample,{w:240,h:190},138,148,c,true,snow).getContext('2d')
        const crop=(x,y,w,h)=>ctx.getImageData(x*scale,y*scale,w*scale,h*scale).data
        return {trees:crop(160,50,80,56),rocks:crop(51,130,187,40)}
      }
      const bareCape=headland(-1,0),gust=headland(1,0),winter=headland(1,1),thaw=headland(-1,0)
      if(!changed(bareCape.trees,gust.trees) || changed(bareCape.rocks,gust.rocks))
        throw Error('Bay headland in wind at '+scale+'x')
      if(!changed(gust.trees,winter.trees) || !changed(gust.rocks,winter.rocks) ||
        changed(bareCape.trees,thaw.trees) || changed(bareCape.rocks,thaw.rocks))
        throw Error('Bay headland after thaw at '+scale+'x')
      const full=buildings(5,0,0)
      const roof=()=>sample.ctx.getImageData(0,26*scale,75*scale,35*scale).data
      const fixed=roof()
      for(const angle of [-.35,.35]) {
        if(!changed(buildings(5,0,angle),full) || changed(roof(),fixed))
          throw Error('Bell swing or roof at '+scale+'x')
      }
      let previousStage=full
      for(let n=4;n>=1;n--) {
        const stage=buildings(n,0,0)
        if(!changed(stage,previousStage)) throw Error('Missing cliff stage '+n+' at '+scale+'x')
        previousStage=stage
      }
      if(!changed(buildings(5,1,0),full) || changed(buildings(5,0,0),full))
        throw Error('Cliff construction or thaw at '+scale+'x')
      // Check the cached cargo as the same storehouse fills and empties.
      function cargo(wood,fish,snow=0) {
        sample.ctx.clearRect(0,0,190,112)
        sample.ctx.save()
        sample.ctx.translate(45,42)
        depot(sample,5,snow,{wood,fish})
        sample.ctx.restore()
        return sample.ctx.getImageData(0,0,74*scale,50*scale).data
      }
      const empty=cargo(0,0),timber=cargo(1,0),catchOnly=cargo(0,1),both=cargo(1,1)
      if(!changed(timber,empty) || !changed(catchOnly,empty) || !changed(timber,catchOnly) ||
        !changed(both,timber) || !changed(both,catchOnly) || !changed(both,cargo(1,1,1)) ||
        changed(empty,cargo(0,0))) throw Error('Depot cargo or thaw at '+scale+'x')
      // The near gunwale must hide the feet but leave the forward thwart visible.
      sample.ctx.clearRect(0,0,190,112)
      boatSeats(sample,40,20)
      const seat=()=>sample.ctx.getImageData(29*scale,9*scale,scale,scale).data
      const bare=seat()
      boatSide(sample,40,20)
      if(!bare[3] || changed(bare,seat()) || !sample.ctx.getImageData(40*scale,16*scale,1,1).data[3])
        throw Error('Rowboat layers at '+scale+'x')
      const noWater={...clear,rect:(color,...args)=>{if(!water.has(color)) clear.rect(color,...args)}}
      const noBeam={...clear,omitShaft:true}
      for(const elapsed of [890000,11100000,14120000,26820000]) {
        view.frameRoom('cliffs')
        state.elapsed=elapsed
        ticker.update(ticker.lastTime+100)
        const tower=Math.round(w*.19),start=tower+2
        // Isolate occlusion from cloud tint, spray and the rotating light.
        actual.ctx.clearRect(0,0,w,h)
        const clearDay={...frame,sky:{...frame.sky,daylight:1,direct:1,moonlight:0},
          fog:0,snow:0,rain:0,flash:0,surf:0,storm:0,thunderstorm:0,light:{...frame.light,power:0,exposure:1}}
        drawCliffs(actual,sceneWorld,clearDay,state)
        // Compare the doorways and the hanging fish with the empty meadow.
        clear.ctx.clearRect(0,0,w,h)
        const built={...state.built}
        delete built.hut
        delete built.smokehouse
        delete built.rack
        delete built.chartroom
        drawCliffs(clear,sceneWorld,clearDay,{...state,built})
        const sites=hutSites(sceneWorld,Math.round(w*.33),state)
        if(sites.length!==4) throw Error('Missing cliff sites')
        for(const {key,x,y} of sites) {
          const top=key==='rack'?y-20:y-12
          const detail=p=>p.ctx.getImageData((x-8)*scale,top*scale,8*scale,11*scale).data
          if(!changed(detail(actual),detail(clear))) throw Error('Missing '+key+' at '+scale+'x')
        }
        const gold=actual.ctx.getImageData(start*scale,(horizon+28)*scale,1,1).data
        if(gold[0]!==230 || gold[1]!==166 || gold[2]!==80) throw Error('Hidden headland rail at '+[scale,elapsed])

        if(w===276) {
          // The irregular crown sways in front of the rock. Look for its
          // needles across the tip instead of sampling a single trunk pixel.
          const tip=actual.ctx.getImageData((tower-20)*scale,(horizon+31)*scale,9*scale,8*scale).data
          if(!tip.some((r,i)=>i%4===0 && r===20 && tip[i+1]===44 && tip[i+2]===45))
            throw Error('Hidden pine tip at '+[scale,elapsed])
        }

        // Changing only the water strokes must leave every opaque surface intact.
        const bay={...sceneWorld,skyInset:28}
        const {x,y,tip}=bayLayout(bay)
        // Remove only the shaft, retaining the glow. On the return sweep
        // the tower hides it. The near trees hide it in both directions.
        for(const draw of [drawBay,drawCliffs]) {
          const cliff=draw===drawCliffs
          const top=cliff?horizon-53:bayLayout(bay).capeY-133
          for(const time of cliff?[21.03,26.5,1.5]:[21.03,26.5]) {
            const light={...projectBeacon(time,w,90,3),exposure:1}
            const c={...frame,light,fog:0,lowFog:0}
            const left=light.dz>0?Math.floor(w*.7):0
            const area=[left,top,w-left,54].map(n=>n*scale)
            for(const p of [actual,noBeam]) {
              p.ctx.clearRect(0,0,w,h)
              draw(p,bay,c,state)
            }
            const a=actual.ctx.getImageData(...area).data,b=clear.ctx.getImageData(...area).data
            let visible=false
            for(let i=0;i<b.length;i+=4) {
              if(Math.abs(a[i]-b[i])<=3) continue
              if(b[i+3]===255) throw Error('Beam crosses solid scenery at '+[draw.name,scale,elapsed,time,i])
              visible=true
            }
            if(time!==21.03 && !visible) throw Error('Missing distant beam at '+[draw.name,scale,elapsed,time])
          }
        }
        // Compare the same stretch of dry shore at both tidal extremes.
        let dry
        for(const drop of [0,6]) {
          const c={...frame,date:{...frame.date,drop}}
          actual.ctx.clearRect(0,0,w,h)
          drawBay(actual,bay,c,state)
          const bank=actual.ctx.getImageData(0,(horizon+63)*scale,25*scale,44*scale).data
          if(dry && bank.some((v,i)=>v!==dry[i])) throw Error('Tide moved the bank at '+[scale,elapsed])
          dry=bank

          // A solid test wave should survive outside the wall but be faint
          // in the harbour. The boat and weather are on separate layers.
          actual.rect('#fff',0,horizon,w,h-horizon)
          shelteredWater(actual,bay,c)
          function opacity(left) {
            const data=actual.ctx.getImageData(left*scale,(y+drop+12)*scale,24*scale,18*scale).data
            let sum=0
            for(let i=3;i<data.length;i+=4) sum+=data[i]
            return sum/(data.length/4)
          }
          if(opacity(tip-48)!==255 || opacity(tip+28)>65)
            throw Error('Misplaced breakwater shelter at '+[scale,elapsed,drop])
        }
        const crop=[x-118,horizon+14,w-x+118,85].map(n=>n*scale)
        for(const [time,age,drop] of [[3.85,1000,0],[7.9,2500,6],[14.65,6000,0]]) {
          const c={...frame,time,date:{...frame.date,drop}}
          const row={key:'drift',action:'rowboat',launched:elapsed-age}
          for(const p of [actual,noWater]) {
            p.ctx.clearRect(0,0,w,h)
            drawBay(p,bay,c,state,row)
          }
          const a=actual.ctx.getImageData(...crop).data,b=clear.ctx.getImageData(...crop).data
          let changed=0
          for(let i=0;i<b.length;i++) if(Math.abs(a[i]-b[i])>2) {
            if(b[i|3]===255) throw Error('Water over solid object at '+[scale,elapsed,time,i])
            changed++
          }
          if(!changed) throw Error('Missing water strokes')
        }
      }
      // The cached headland includes the lantern room, but not the rotating beam.
      for(const light of [0,90]) {
        clear.ctx.clearRect(0,0,w,h)
        drawCliffs(clear,sceneWorld,{...frame,light:{...projectBeacon(0,w,light,3),exposure:1}},{...state,light})
        const lamp=clear.ctx.getImageData((Math.round(w*.19)-2)*scale,(horizon-30)*scale,1,1).data
        if((lamp[0]>150)!==!!light) throw Error('Stale cliff lantern at '+[scale,light])
      }
      // Only the nearest precipitation belongs on the foreground canvas.
      for(const room of ['bay','cliffs']) {
        view.frameRoom(room)
        for(const elapsed of [3745000,7985000,16705000,26550000]) {
          state.elapsed=elapsed
          ticker.update(ticker.lastTime+100)
          clear.ctx.clearRect(0,0,w,h)
          if(room==='bay') drawBay(clear,sceneWorld,frame,state)
          else drawCliffs(clear,sceneWorld,frame,state)
          const offshore={...frame,openSea:true,light:{...frame.light,power:0}}
          drawRain(clear,sceneWorld,offshore,2)
          drawSnow(clear,sceneWorld,offshore,2)
          const area=[0,0,w*scale,(horizon+10)*scale]
          const a=foreground().getImageData(...area).data,b=clear.ctx.getImageData(...area).data
          if(!(frame.rain || frame.snow) || b.some((v,i)=>i%4===3 && Math.abs(a[i]-v)>1))
            throw Error('Wrong precipitation plane at '+[room,scale,elapsed])
        }
      }
    }
    delete window.comparingCliffs
    view.frameRoom('coast')
    Object.assign(state,saved)
    choice.value=previous
    ticker.update(ticker.lastTime+100)
  })
  console.log('OK',page.viewportSize(),'bay water, cliff rail and precipitation across four seasons at 1x and 4x')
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
    if(stairCheck || homeCheck || weatherCheck) {
      await setup(page,4,stairCheck)
      if(weatherCheck) {
        await verifyWeather(page)
        await verifyTowerWeather(page)
        await verifyWonders(page)
      }
      if(stairCheck) {
        await verifyShore(page)
        await verifyBayAndCliffs(page)
        await verifyTerrain(page)
      }
      if(homeCheck) await verifyRooms(page,name)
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
      await setup(page,4,true)
      await verifyShore(page)
      await verifyBayAndCliffs(page)
      await verifyTerrain(page)
      await setup(page,4)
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
  if(stairCheck) console.log('OK',browser.version(),'stairs and shore')
  else if(weatherCheck) console.log('OK',browser.version(),'weather and wonders')
  else if(homeCheck) console.log('OK',browser.version(),'empty and furnished rooms')
  else if(finalCheck) console.log('OK',browser.version(),'final profiles')
  else if(record) await writeFile(dir+'/baseline.json',JSON.stringify(results,null,2)+'\n')
  else {
    const {frames}=JSON.parse(await readFile(dir+'/baseline.json'))
    for(const [file,expected] of Object.entries(frames)) {
      const scene=file.split('-')[2].replace('.png','')
      if(scene in windDrift) expected.driftTime=windDrift[scene]
    }
    assert.deepEqual(results.frames,frames)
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
  if(!finalCheck && !homeCheck && !stairCheck && !weatherCheck) console.log('OK',Object.keys(results.frames).length,'baseline frames',record?'':'+ 24 weather frames')
} finally {
  await browser?.close()
  await server.close()
}
