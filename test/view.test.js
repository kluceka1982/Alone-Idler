import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampPan } from '../src/view.js'
import { fitTargets } from '../src/targets.js'
import { viewport } from '../src/sceneFrame.js'
import { skyLayout } from '../src/art/cliffs.js'
import { constellations } from '../src/game/cliffs.js'
import { bayLayout, oarPose } from '../src/art/bay.js'
import { chartLayout } from '../src/art/chartroom.js'
import { discoveryGlints, strand, west } from '../src/art/discoveries.js'
import { shipping } from '../src/art/shipping.js'
import { terraceDiscoveries } from '../src/art/terrace.js'
import { calendar, DAY } from '../src/game/calendar.js'
import { collectFind } from '../src/game/collections.js'
import { chapters, investigate, nextStep } from '../src/game/chapters.js'

test('crowded coastal targets keep distinct taps on their motifs at the screen edges',()=>{
  const targets=[
    {x:301,y:12,w:32,h:34,minWidth:32},
    {x:274,y:26,w:45,h:32},
    ...[169,147,126,104].map(x=>({x,y:156,w:24,h:24})),
    ...[154,196,250,271].map(x=>({x,y:175,w:24,h:24})),
  ]
  fitTargets(targets,320,186)
  for(const {box,x,y,minWidth=24} of targets) {
    assert.ok(box.left>=2 && box.right<=318 && box.top>=2 && box.bottom<=184)
    assert.ok(box.right-box.left>=minWidth && box.bottom-box.top>=24)
    assert.ok(box.left<=x && x<=box.right && box.top<=y && y<=box.bottom)
    for(const {box:other} of targets) if(box!==other)
      assert.ok(box.right<=other.left || box.left>=other.right || box.bottom<=other.top || box.top>=other.bottom)
  }
})

function terraceSpots(s) {
  const {layout,horizon}=viewport(320,482,1)
  const spots=new Map()
  terraceDiscoveries(s,layout,{x:layout.centre,y:horizon,date:calendar(s.elapsed)},spots)
  return spots
}

test('garden discoveries wait for the first flood tide and stay after it',()=>{
  const s={plot:1,built:{},journal:{cup:0,bottle:0,shell:0},elapsed:DAY}
  assert.equal(terraceSpots(s).size,0)
  s.trial=true
  assert.deepEqual([...terraceSpots(s).keys()],['herb'])
  assert.ok(investigate(s,'herb',false))
  s.elapsed=2*DAY-6*60000 // Spring, 13:30
  assert.equal(terraceSpots(s).size,0)
  s.plot=2
  s.elapsed=5*DAY-6.5*60000 // Summer, 13:00
  assert.equal(terraceSpots({...s,elapsed:s.elapsed-1}).size,0)
  assert.deepEqual([...terraceSpots(s).keys()],['bloom1'])
  assert.ok(terraceSpots({...s,elapsed:s.elapsed+6*60000}).has('bloom1'))
  assert.ok(collectFind(s,'bloom1',false))
  assert.equal(terraceSpots(s).size,0)
})

test('a finished hive keeps each daytime observation available into the night',()=>{
  const s={plot:1,built:{},jobs:{hive:2*DAY},elapsed:DAY-5*60000}
  assert.equal(terraceSpots(s).size,0)
  s.built.hive=2*DAY
  for(let season=0;season<4;season++) {
    s.elapsed=(season?season*5:3)*DAY-12.5*60000 // first 07:00 after construction or season change
    const key='bee'+season
    assert.equal(terraceSpots({...s,elapsed:s.elapsed-1}).size,0)
    assert.deepEqual([...terraceSpots(s).keys()],[key])
    assert.ok(terraceSpots({...s,elapsed:s.elapsed+12*60000}).has(key))
    assert.ok(collectFind(s,key,false))
    assert.equal(terraceSpots(s).size,0)
  }
})

test('shared garden and hive targets only show the remaining seasons',()=>{
  const s={plot:2,built:{hive:0},journal:{herb:0},elapsed:40*DAY}
  for(const [type,items,first] of [['bloom','blooms',1],['bee','visits',0]]) {
    const original=terraceSpots(s).get(type+first)[items]
    for(const {key} of original) {
      const before=terraceSpots(s).get(key)
      assert.ok(collectFind(s,key,false))
      const spots=terraceSpots(s)
      assert.ok(!spots.has(key))
      const remaining=original.filter(item=>s.journal[item.key]===undefined)
      if(!remaining.length) continue
      const next=spots.get(remaining[0].key)
      assert.deepEqual(next[items],remaining)
      assert.notDeepEqual([next.glintX,next.glintY],[before.glintX,before.glintY])
    }
  }
  assert.equal(terraceSpots(s).size,0)
})

function coastSpots(state,date=calendar(state.elapsed),time=0,draw=()=>{}) {
  const view=viewport(320,482,1)
  const world={...view,x:view.layout.centre,y:view.horizon}
  const pixels={rect:draw,oval:draw,line:draw,glow:draw,poly:draw}
  const spots=new Map()
  west(pixels,world,{date},state,spots)
  strand(pixels,world,{date,time},state,spots)
  return spots
}

test('the distant wake passes behind the cutter, the gate and the nearer buoys',()=>{
  const view=viewport(390,844,1)
  const world={...view,x:view.layout.centre,y:view.horizon}
  const state={buoys:1,journal:{ruins:0}}
  for(const fine of [false,true]) {
    const marks=[]
    const paint=color=>marks.push(color)
    const ctx={save(){},restore(){},translate(){},scale(){}}
    const p={ctx,rect:paint,poly:paint,oval:paint,line:paint,glow(){}}
    if(fine) p.fine=p
    shipping(p,world,{time:1,date:{drop:6},swell:0,fog:0},state,{passage:.2})
    const wake=marks.indexOf('#b5e3eb'), cutter=marks.lastIndexOf('#c45f39')
    const gate=marks.indexOf('#736d66'), buoy=marks.indexOf('#ba462d')
    assert.ok(wake>=0 && wake<cutter && cutter<gate && gate<buoy)
  }
})

test('the raft passes in front of the summer letter at low water, preserving its glint and target',()=>{
  const view=viewport(483,284,1)
  const world={...view,x:view.layout.centre,y:view.horizon}
  const state={elapsed:40*DAY,provisions:1,journal:{bottle:0,post0:1,post2:1,post3:1,ruins:0}}
  for(const fine of [false,true]) for(const drop of [0,6]) for(const time of [11,12.75]) {
    const frame={date:{drop},time,swell:1,motion:true}
    const spots=new Map(), marks=[]
    const paint=color=>marks.push(color)
    const p={ctx:{save(){},restore(){}},rect:paint,poly:paint,oval:paint,line:paint,glow(x,y,r,c){paint(c)}}
    if(fine) p.fine=p
    shipping(p,world,frame,state,{spots})
    strand(p,world,frame,state,spots)
    discoveryGlints(p,spots,frame)
    const raft=marks.indexOf('#d85a36')
    assert.ok(raft>=0)
    for(const color of ['#bd5247','#ffd072b0']) {
      assert.equal(marks.filter(c=>c===color).length,1)
      assert.equal(marks.indexOf(color)<raft,drop===6)
    }
    assert.equal(spots.get('post1').y,world.horizon+70+Math.round(drop*78/102)+Math.round(1.35*Math.sin(time*2+1)))
  }
})

function beforeStep(key,elapsed) {
  // Isolate the story from seasonal letters and constellations.
  const journal={cup:0,post0:0,post1:0,post2:0,post3:0,sky0:0,sky1:0,sky2:0,sky3:0}
  for(const step of chapters.flatMap(c=>c.steps)) {
    if(step.key===key) break
    journal[step.key]=0
  }
  return {journal,elapsed}
}

test('shell glints pulse independently, stay still without motion and leave with the find',()=>{
  const state=beforeStep('shell',3*DAY-10*60000)
  const j=state.journal
  j.beach0=0
  function glints(time,motion) {
    const lights=[]
    const ctx={save(){},restore(){}}
    const pixels={ctx,rect(){},glow(x,y){lights.push({x,y,alpha:ctx.globalAlpha})}}
    discoveryGlints(pixels,coastSpots(state),{time,motion})
    return lights
  }
  const [white,rare]=glints(0,true)
  assert.notEqual(white.alpha,rare.alpha)
  assert.notDeepEqual(glints(0,true),glints(1,true))
  assert.deepEqual(glints(0,false),glints(1,false))
  j.shell=1
  assert.deepEqual(glints(0,true),[rare])
  j.rare0=2
  assert.deepEqual(glints(0,true),[])
})

test('the first bottle waits for the chapter delay, pier and first catch even at high tide',()=>{
  const s={elapsed:13*DAY-1,levels:{pier:1},journal:{cup:10*DAY,pier:0,fish:0,catch0:0}}
  assert.equal(calendar(s.elapsed).tide,0)
  assert.equal(coastSpots(s).has('bottle'),false)
  s.elapsed++
  assert.equal(coastSpots({...s,levels:{pier:0}}).has('bottle'),false)
  assert.equal(coastSpots({...s,journal:{cup:10*DAY,pier:0}}).size,0)
  assert.ok(coastSpots(s).has('bottle'))
  assert.ok(investigate(s,'bottle',false))
})

test('the floating target follows the cork and can be retrieved after high tide',()=>{
  const s={elapsed:12*DAY,levels:{pier:1},journal:{cup:0,pier:0,fish:0,catch0:0}}
  const first=coastSpots(s).get('bottle')
  assert.equal(coastSpots(s,calendar(s.elapsed),Math.PI/4).get('bottle').y,first.y+1)
  const high=coastSpots(s,calendar(150000)).get('bottle')
  const low=coastSpots(s,calendar(870000)).get('bottle')
  assert.equal(low.y-high.y,6)
  assert.equal(low.x,high.x)
  s.elapsed+=6*60000
  assert.ok(coastSpots(s).has('bottle'))
  assert.ok(investigate(s,'bottle',false))
  assert.equal(s.journal.bottleTrace,12*DAY-30000)
  assert.equal(coastSpots(s).has('bottle'),false)
  assert.equal(coastSpots(s).has('post2'),false)
  s.elapsed+=DAY
  assert.ok(coastSpots(s).has('post2'))
  assert.ok(collectFind(s,'post2',false))
  assert.equal(coastSpots(s).has('post2'),false)
  assert.equal(s.journal.post2Trace,13*DAY-30000)
})

test('coastal discoveries wait for the diary even during a matching tide or moon',()=>{
  function drawing(state) {
    const marks=[]
    coastSpots(state,calendar(state.elapsed),0,(...args)=>marks.push(args))
    return marks
  }
  const low=200*DAY-10*60000, dark=201*DAY+2*60000, full=203*DAY+2*60000
  for(const [key,at] of [['shell',low],['steps',low],['rubbing',low],['ladder',dark],['keel',full],['ruins',low]]) {
    const s=beforeStep(key,at-1)
    const step=nextStep(s)
    s.journal[step.previous]=at-step.delay
    assert.ok(step.matches(calendar(s.elapsed)),key)
    assert.equal(coastSpots(s).has(key),false,key)
    assert.equal(investigate(s,key,false),false,key)
    // The bare shore can still include the already uncovered steps.
    const journal=key==='rubbing' || key==='ruins' ? {steps:0,rubbing:0} : {}
    assert.deepEqual(drawing(s),drawing({elapsed:s.elapsed,journal}),key)
    s.elapsed=at
    assert.ok(coastSpots(s).has(key),key)
    if(key!=='rubbing') assert.notDeepEqual(drawing(s),drawing({elapsed:at,journal}),key)
    s.elapsed+=DAY/2
    assert.ok(!step.matches(calendar(s.elapsed)),key)
    assert.ok(coastSpots(s).has(key),key)
    assert.ok(investigate(s,key,false),key)
    assert.equal(s.journal[key+'Trace'],at,key)
    assert.equal(coastSpots(s).has(key),false,key)
  }
})

test('the rare shell stays separately reachable through both steps of the investigation',()=>{
  const s=beforeStep('steps',7*DAY-10*60000)
  s.trial=true
  s.journal.beach1=0
  for(const key of ['steps','rubbing']) {
    const spots=coastSpots(s)
    const stairs=spots.get(key), shell=spots.get('rare1')
    assert.ok(stairs.x+stairs.width/2<shell.x-shell.width/2)
    assert.ok(investigate(s,key,false))
  }
  assert.deepEqual([...coastSpots(s).keys()],['rare1'])
})

test('stars wait for the first matching night and the gate waits for low tide',()=>{
  const s=beforeStep('ladder',15*DAY+2*60000)
  s.journal.scope=s.elapsed
  delete s.journal.sky3
  assert.equal(coastSpots(s).size,0)
  for(const [day,key] of [[17,'ladder'],[18,'sky3'],[19,'keel']]) {
    s.elapsed=day*DAY+2*60000
    assert.deepEqual([...coastSpots(s).keys()],[key])
    assert.ok(key==='sky3'?collectFind(s,key,false):investigate(s,key,false))
    assert.equal(coastSpots(s).size,0)
  }
  s.journal.echo=s.elapsed
  s.elapsed=22*DAY-10*60000
  assert.deepEqual([...coastSpots(s).keys()],['ruins'])
  assert.ok(investigate(s,'ruins',false))
  assert.equal(coastSpots(s).size,0)
})

test('letters, shells and constellations of four seasons remain individually collectible',()=>{
  const s=beforeStep('keel',40*DAY)
  s.journal.fish=0
  for(let season=0;season<4;season++) {
    delete s.journal['post'+season]
    delete s.journal['sky'+season]
    if(season%2) s.journal['beach'+season]=0
  }
  const spots=coastSpots(s)
  assert.equal(spots.size,13)
  for(const [key,spot] of spots) {
    assert.deepEqual(coastSpots(s).get(key),spot,key+' keeps its place')
    for(const [other,b] of spots) {
      if(other===key) continue
      assert.ok(Math.abs(spot.x-b.x)>=b.width/2 || Math.abs(spot.y-b.y)>=b.height/2,key+' and '+other)
    }
    if(key==='keel') assert.ok(investigate(s,key,false))
    else assert.ok(collectFind(s,key,false),key)
    assert.equal(coastSpots(s).has(key),false)
  }
})

test('recorded constellations return as quiet stars without a glow or target',()=>{
  const s=beforeStep('echo',42*DAY+2*60000)
  for(const phase of [1,2,3]) {
    const dots=[],spots=new Map()
    west({oval:(...args)=>dots.push(args),glow:()=>assert.fail('recorded star glows')},
      {w:320,horizon:180},{date:{night:true,phase,season:0}},s,spots)
    assert.ok(dots.length>0)
    assert.equal(spots.size,0)
  }
})

test('the hand stays on the inboard shaft throughout the stroke', () => {
  for(let i=0;i<48;i++) {
    const {dx,dy,handX,handY}=oarPose(i*Math.PI/24/2.4,true)
    // The rowlock is one pixel to the left and two above the keeper's origin.
    assert.ok(Math.abs((handX+1)*dy-(handY+2)*dx)<1e-8)
    assert.ok(handX< -1 && handY< -2 && dx>0 && dy>0)
  }
})

test('the approach leaves room for the oar at the light and for a cast off the beach', () => {
  for(const [width,height] of [[320,482],[360,305],[480,186],[568,224],[844,294],[1280,748]]) {
    const view=viewport(width,height)
    const {anchorage,tip,base,y}=bayLayout(view)
    // Five pixels of drift, 28 from the oar, plus the rim of the lantern.
    assert.ok(anchorage+5+28+4<tip)
    // At low tide the foam can reach x=69. Leave room for drift, the
    // keeper's seat, a full cast, two pixels of wind and the outer ripple.
    assert.ok(anchorage-5+3-51-2-9>69)
    assert.ok(anchorage-5-39-3-7>69)
    assert.ok(base>y+35+6 && base<view.h)
  }
})

test('the seat follows the third breakwater rock and leaves the boots clear of the lamp', () => {
  for(const [width,height] of [[320,482],[390,758],[568,224],[1280,748],[1920,748]]) {
    const view=viewport(width,height)
    const {seat,tip,base}=bayLayout(view)
    const rocks=Math.ceil((view.w-tip)/14)
    const third=base+Math.round(44/rocks)
    assert.ok(seat.x-19>tip+3)
    assert.equal(seat.x,tip+28)
    assert.equal(seat.y+5,third)
  }
})

test('the lower pair of frames clears the lamp and the chart table stays on the desk', () => {
  for(const [width,height,header] of [[320,482,82],[360,305,0],[480,186,0],[568,178,0],[844,248,0],[1280,748,104],[480,420,102]]) {
    const view=viewport(width,height)
    const skyInset=Math.ceil(header*view.h/height)
    const {x,y,pane,wallTop,wallScale,table}=chartLayout({...view,skyInset})
    assert.ok(wallTop-2>=skyInset && wallTop+64*wallScale<y-51)
    assert.ok(pane.x+pane.width<x-66*wallScale)
    assert.ok(table.x===x && table.y>=y-30 && table.y<=y+12)
    assert.ok(table.x+table.width/2<view.w && table.x-table.width/2>0)
  }
})

test('the chart cabinet and the roll basket stay beside the desk at either side of the narrow layout', () => {
  for(let w=276;w<=550;w++) {
    const {x,shelfX,shelfScale,rollsX}=chartLayout({w,h:284})
    assert.ok(shelfX>x+93 && shelfX+70*shelfScale<=w-3)
    assert.ok(rollsX+13>=0 && rollsX+45<x-93)
  }
})

test('all constellations and the optional star chart clear the clock and each other', () => {
  for(const [width,height,header] of [[568,224,0],[844,294,0],[320,484,82],[390,760,82],[1280,748,104]]) {
    const view=viewport(width,height)
    const skyInset=Math.ceil(header*view.h/height)
    for(const [key,{points}] of Object.entries(constellations)) {
      const {x,y,scale,chartX,chartY}=skyLayout({...view,skyInset},points)
      assert.ok(chartY-6>=skyInset && chartX-37>=0 && chartX+38<=view.w)
      for(const [a,b] of points) {
        const px=Math.round(x+a*3*scale), py=Math.round(y+b*2.7*scale)
        const floor=key==='skiff'?29:key==='anchor'?76:56
        assert.ok(py-7>=skyInset && py+7<view.horizon-floor)
        assert.ok(px>=7 && px+7<view.w)
        assert.ok(px+7<chartX-37 || px-7>chartX+38)
        if(key==='skiff') assert.ok(px-7>view.w*.33 && px+7<view.w*.78-50)
      }
    }
  }
})

test('panning stops at both edges and resets at native zoom', () => {
  for(const size of [320,390,844,1920,3440]) {
    for(const zoom of [1,1.25,1.5]) {
      const travel=size*(zoom-1)/2
      assert.equal(clampPan(9999,size,zoom),travel)
      assert.equal(Math.abs(clampPan(-9999,size,zoom)),travel)
      assert.equal(clampPan(travel/2,size,zoom),travel/2)
    }
  }
})

test('coast reaches beyond the frame while the pier and light fit at 100%', () => {
  for(const [width,height] of [[320,472],[390,748],[844,342],[1440,846],[3440,1350]]) {
    for(const pier of [0,1,5]) {
      const { w,h,layout,horizon }=viewport(width,height,pier)
      assert.ok(layout.centre>w/2)
      assert.ok(layout.centre+layout.end>7)
      assert.ok(layout.centre+layout.width-layout.originX>w+7)
      assert.ok(layout.height-layout.originY+horizon>h+3)
      assert.ok(horizon>153 && horizon+layout.waterline+3<h)
    }
  }
})
