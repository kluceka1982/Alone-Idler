import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { drawFeeding, feedingAt } from '../src/art/gulls.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'
import { birdX, feeder } from '../src/art/home.js'
import { drawWonder } from '../src/art/wonders.js'
import { animate } from '../src/art/motion.js'
import { drawPanorama } from '../src/art/panorama.js'
import { breakwater } from '../src/art/foreshore.js'
import { seaState } from '../src/art/sea.js'
import { wildlifeAt } from '../src/art/wildlife.js'
import { enterNote, matchesSight, newHorizon } from '../src/game/lantern.js'

const view=viewport(1440,900,1)
const at=elapsed=>createSceneFrame(4).step(0,view,{motion:true,elapsed,light:90,levels:{lens:3}})

function brush() {
  const marks=[],stack=[]
  const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
    translate(x,y){mark('origin',x,y)},scale(){},drawImage(){},clearRect(){},fillRect(){},
    beginPath(){},lineTo(){},moveTo(x,y){this.start=[x,y]},fill(){},ellipse(){},rect(){},clip(){},
    stroke(){mark(this.strokeStyle,...this.start)},
    createRadialGradient(){return {addColorStop(){}}}}
  function mark(col,...args) {
    assert.ok(args.every(Number.isFinite))
    marks.push({col,args,alpha:ctx.globalAlpha})
  }
  return {ctx,rect:mark,oval:mark,line:mark,poly:mark,glow(){},of:col=>marks.filter(m=>m.col===col)}
}

test('coastal gulls dip over the exposed shore and only a pair stays in winter',()=>{
  const f=at(990000)
  function wings(hours,season) {
    const p=brush()
    animate(p,{...view,x:f.x,y:f.y,waves:{swells:[],ripples:[]}},{width:1},
      {...f,time:0,date:{...f.date,hours,season}})
    return p.of('#28254b')
  }
  const low=wings(10,0),high=wings(22,0)
  assert.equal(low.length,12)
  assert.ok(low[0].args[1]>high[0].args[1]+35)
  assert.equal(wings(10,3).length,8)
})

test('birds on the southern shoal retreat with the water and huddle during squalls',()=>{
  const f=at(990000)
  function shore(hours,wind) {
    const p=brush()
    drawPanorama(p,view,{...f,wind,crosswind:0,date:{...f.date,drop:5,hours}}, {horizon:newHorizon()},'south')
    return p.of('#342f38').map(m=>m.args)
  }
  const falling=shore(8,0),rising=shore(12,0)
  assert.equal(rising.length,9)
  assert.ok(rising.every(([,y],i)=>y<falling[i][1]))
  const span=points=>Math.max(...points.map(([x])=>x))-Math.min(...points.map(([x])=>x))
  assert.ok(span(shore(12,1))<span(rising))
})

test('a storm lowers the approach without moving the beak or its fish at the catch',()=>{
  function toss(frame,time) {
    const p=brush()
    drawFeeding(p,{feeding:feedingAt(time,1)},frame)
    assert.equal(p.ctx.globalAlpha,1)
    return {beak:p.of('origin')[1],fish:p.of('#7ad2df')[0]}
  }
  const clear=at(990000),storm=at(23224000)
  const a=toss(clear,.8),b=toss(storm,.8)
  assert.ok(b.beak.args[1]>a.beak.args[1] && b.beak.alpha<a.beak.alpha)
  assert.deepEqual(a.fish,b.fish)
  for(const f of [clear,storm]) {
    const {beak,fish}=toss(f,1.4)
    assert.deepEqual(beak.args,[45,-34])
    assert.deepEqual(fish.args.slice(0,2),[-45,-31])
    assert.equal(fish.alpha,beak.alpha)
  }
})

test('the pier gull takes off in a shower while the cat looks back on the way home',()=>{
  const world={...view,roomLayout:roomLayout(view.w,view.h),bedLayout:bedroomLayout(view.w,view.h)}
  const f=at(990000),draw=createIslandCat(2)
  const perch=draw(f,world,{},{place:'pier',since:f.elapsed-6000},{}).gull
  assert.equal(perch.flight,0)
  const home={place:'door',from:'pier',since:f.elapsed}
  const leaving=ms=>draw({...f,elapsed:f.elapsed+ms,rain:.1,wildlife:{pierGull:false}},world,{},home,{})
  const first=leaving(500)
  assert.ok(first.gull.y<perch.y && first.gull.x<perch.x && first.lookBack>0)
  assert.equal(leaving(1500).gull,undefined)
})

test('both migrations exchange the lead without reversing the wedge',()=>{
  const f=at(970000)
  for(const season of [0,2]) {
    const lead=progress=>{
      const p=brush()
      drawWonder(p,view,{...f,date:{...f.date,season},wonder:{key:'migration',alpha:1,progress,age:10}})
      const bodies=p.of('#1c2a3c').filter(m=>m.args.length===3)
      assert.equal(bodies.length,12)
      const xs=bodies.map(m=>m.args[0])
      return xs.indexOf((season?Math.min:Math.max)(...xs))
    }
    assert.equal(lead(.25),5)
    assert.equal(lead(.75),6)
  }
})

test('snow, frost and thaw tint the feeder roof and gusts move the winter bird under it',()=>{
  const f=at(21186000)
  const roof=(snowCover,frost)=>{
    const p=brush()
    feeder(p,true,5,{...f,snowCover,frost})
    return p
  }
  assert.equal(roof(0,0).of('#e7f2ef').length,0)
  assert.equal(roof(1,0).of('#e7f2ef').length,2)
  assert.ok(roof(0,1).of('#ffc35e')[0].args[2]>roof(0,0).of('#ffc35e')[0].args[2])
  assert.ok(Math.abs(birdX(5,f))<Math.abs(birdX(5,{...f,wind:0})))
})

test('the sandpipers lift one foot in turn and leave with high water',t=>{
  globalThis.document={createElement:()=>({getContext:()=>brush().ctx})}
  t.after(()=>{delete globalThis.document})
  const f=at(23224000)
  function feet(time,tide=0) {
    const p=brush()
    breakwater(p,276,{tip:180,base:210,count:7},5,1,{...f,time,date:{...f.date,tide}},seaState(f))
    return p.of('#96704f').map(m=>m.args[1])
  }
  const a=feet(0),b=feet(2)
  assert.equal(a.length,6)
  assert.ok(a[1]<a[0] && a[5]===a[4] && b[5]<b[4])
  assert.deepEqual(feet(2,1),[])
})

test('bad weather dims the horizon birds and the original note outlasts the passage',t=>{
  globalThis.document={createElement:()=>({getContext:()=>brush().ctx})}
  t.after(()=>{delete globalThis.document})
  for(const [dir,key,when,col] of [['north','wildGeese',19117000,'#243247'],['south','circlingGulls',10266000,'#aab9cf']]) {
    const s={levels:{lens:3},journal:{keel:0,light:0},elapsed:when,horizon:newHorizon()}
    assert.ok(matchesSight(s,key,when))
    s.horizon.pending[dir]={key,at:when}
    function show(age) {
      const p=brush()
      s.elapsed=when+age
      drawPanorama(p,view,at(s.elapsed),s,dir)
      return p.of(col)
    }
    const start=show(0)
    assert.equal(start.length,5)
    assert.ok(start.every(b=>b.alpha>0 && b.alpha<.4))
    if(dir==='north') assert.equal(show(30000).length,0)
    assert.ok(enterNote(s,dir))
    assert.equal(s.journal[key],when)
  }
  const f=at(10266000)
  const light=moonlight=>wildlifeAt(f.date,{...f.sky,moonlight,direct:1},f,0,true).birdLight
  assert.ok(light(1)>light(0))
})
