import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'

const record=process.argv.includes('--baseline')
const samples=process.argv.includes('--samples-4x')?4:process.argv.includes('--samples-3x')?3:process.argv.includes('--samples')?2:0
const bedroomSamples=process.argv.includes('--samples-bedroom')
const samplePrefix=scale=>scale===2?'/preview-':'/preview-'+scale+'x-'
const quick=process.argv.includes('--quick')
const dir='checks/graphics'
const sizes=[['desktop',1440,900],['mobile',390,844]]
const rooms=['coast','study','bedroom']
const scenes=[
  ['rain',90000],['night',270000],['fog',630000],['summer',11100000],
  ['snow',26550000],['lightning',3746840],['autumn',16755000],
  ['dark',270000,0,0,false,0],['foundation',990000,0,0,true],
  ['garden',990000,1],['construction',990000,1,1,true],['finished',990000,2],
]
const seed={...newGame(0),autoSleep:false,motion:true,light:100,task:'fish',progress:3400,
  levels:{axe:1,pier:1,lens:2}}
const server=await createServer({
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false},
  plugins:[{
    name:'graphics-check',
    transform(code,id) {
      if(id.endsWith('/src/main.js')) return code+'\nwindow.sample={state,view}'
      if(id.endsWith('/src/scene.js')) return code
        .replace('const app = new Application()', 'const app = window.stageApp = new Application()')
        .replace('app.init({ canvas','app.init({ autoStart:false, canvas')
        .replace('const current = frame.step(', 'const current = window.frame = frame.step(')
    },
  }],
})
await server.listen()
let browser

async function setup(page,scale) {
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.stageApp?.stage?.children.length && window.sample)
  if(scale>1) {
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
    Object.assign(state,{elapsed,plot,store:plot*2+(building?2:0),readyAt:building?elapsed+10000:null,light})
    state.levels.pier=pier
    const {ticker,canvas}=stageApp
    ticker.speed=room==='coast'?5:0
    ticker.update(ticker.lastTime+100)
    const {time,driftTime,shift,rain,snow,clouds,fog,wind,flash,snowCover,sky,date}=frame
    const meta={elapsed,plot,pier,building,light,time,driftTime,shift,rain,snow,clouds,fog,wind,
      flash,snowCover,daylight:sky.daylight,day:date.day,hours:date.hours}
    const controls=['door','arch','map','glass','cat-clue','cup','scope','desk','bench']
      .map(id=>document.getElementById(id).style.cssText)
    const saveImage=stageApp.renderer.resolution===1 || scene[0]==='rain'
    return {meta,png:saveImage?canvas.toDataURL().split(',')[1]:'',controls,width:canvas.width,height:canvas.height,
      state:JSON.stringify(state),frame:JSON.stringify(frame)}
  },{scene,room})
}

async function verifySwitch(page) {
  return page.evaluate(measureScale=>{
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
      for(const scale of [4,1,2,3,4,2,3,1,4]) {
        choice.value=String(scale)
        tick()
        const details=group.children.filter(sprite=>sprite.scale.x<=.5 && sprite.visible)
        if(plane('weather').children[0]!==clouds || details.length!==(scale===1?0:1) ||
          stageApp.renderer.resolution!==scale) throw Error('Scene reset on switch')
        if(scale>1 && !frames.has(scale)) {
          const {x,y,width,height}=details[0]
          const data=canvas.getContext('2d').getImageData(scale*x,scale*y,scale*width,scale*height)
          const pixels=new Uint32Array(data.data.buffer)
          let fine=0
          for(let i=0;i<pixels.length;i+=scale) if(pixels[i]!==pixels[i+1]) fine++
          if(fine<200) throw Error('Missing fine edges in '+room+' at '+scale)
        }
        const image=canvas.toDataURL()
        if(frames.has(scale) && frames.get(scale)!==image) throw Error('Changed frozen frame in '+room)
        frames.set(scale,image)
        if(frames.size===4) count??=group.children.length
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
    choice.value=String(measureScale)
    return sleeping.split(',')[1]
  },samples||4)
}

// Measure the real capped ticker in steady rain, after twelve warm-up frames.
async function measure(page,room) {
  return page.evaluate(async room=>{
    visit(room)
    Object.assign(sample.state,{elapsed:90000,plot:2,light:100})
    const {ticker}=stageApp
    ticker.speed=1
    ticker.maxFPS=24
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Ticker stalled')),20000)
      const costs=[]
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
        costs.push(now-start)
        if(costs.length<96) return
        clearTimeout(timeout)
        ticker.remove(begin)
        ticker.remove(end)
        stageApp.stop()
        const round=n=>Math.round(n*100)/100
        resolve({room,fps:round(96000/(now-first)),render95:round(costs.sort((a,b)=>a-b)[91]),
          heapBytes:[heap,performance.memory.usedJSHeapSize],particleStep:frame.particleStep})
      }
      ticker.add(begin,null,100)
      ticker.add(end,null,-100)
      stageApp.start()
    })
  },room)
}

try {
  if(record) await mkdir(dir)
  browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
  const results={chrome:browser.version(),sizes,seed,frames:{},performance:{}}
  for(const [name,width,height] of sizes) {
    const mobile=name==='mobile'
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.addInitScript(data=>{
      Date.now=()=>0
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(data))
    },seed)
    const originals=new Map()
    for(const preview of (record?[1]:[1,2,3,4])) {
      await setup(page,preview)
      for(const scene of scenes) {
        for(const room of (scene.length===2?rooms:['coast'])) {
          const {png,meta,...info}=await capture(page,scene,room)
          const file=name+'-'+room+'-'+scene[0]+'.png'
          const bytes=Buffer.from(png,'base64')
          if(preview===1) {
            originals.set(file,info)
            results.frames[file]=meta
            if(record) await writeFile(dir+'/'+file,bytes)
            else assert.ok(bytes.equals(await readFile(dir+'/'+file)),file)
          } else {
            const base=originals.get(file)
            assert.deepEqual(info,{...base,width:base.width*preview,height:base.height*preview},file)
            if(scene[0]==='rain') {
              const sample=dir+samplePrefix(preview)+file
              if(samples===preview || (bedroomSamples && room==='bedroom')) await writeFile(sample,bytes)
              else assert.ok(bytes.equals(await readFile(sample)),sample)
            }
          }
        }
      }
    }
    if(!record) {
      const sleeping=Buffer.from(await verifySwitch(page),'base64')
      const path=dir+'/preview-4x-'+name+'-bedroom-sleep.png'
      if(samples===4) await writeFile(path,sleeping)
      else assert.ok(sleeping.equals(await readFile(path)),path)
    }
    const stats=results.performance[name]=[]
    if(!quick) for(const room of rooms) {
      const row=await measure(page,room)
      stats.push(row)
      console.log(name,row)
      assert.ok(row.fps>=23 && row.render95<1000/24 && row.particleStep===1)
    }
    await page.close()
    assert.deepEqual(errors,[])
  }
  if(record) await writeFile(dir+'/baseline.json',JSON.stringify(results,null,2)+'\n')
  else {
    assert.deepEqual(results.frames,JSON.parse(await readFile(dir+'/baseline.json')).frames)
    if(samples && !quick) await writeFile(dir+samplePrefix(samples).slice(0,-1)+'.json',JSON.stringify({
      chrome:results.chrome,performance:results.performance
    },null,2)+'\n')
  }
  console.log('OK',Object.keys(results.frames).length,'frames')
} finally {
  await browser?.close()
  await server.close()
}
