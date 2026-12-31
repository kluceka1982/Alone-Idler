import { towerKeys, lightPattern } from '../game/lights.js'
import { chip, flagstone, grit, strata } from './ground.js'
import { flowerHead, seedHead, shrub } from './foliage.js'
import { landscapeBuffer, random } from './pixels.js'
import { bluff, pine } from './terrain4.js'
import { plantWind } from './wind.js'
import { distantLighthouse } from './buildings.js'
import { snowTint, winterDepth } from './winter.js'
import { moisture } from './moisture.js'
import { roofMelt, snowRetreat } from './thaw.js'
import { shadowAt, surfaceLight } from './lighting.js'
import { phase, post } from './construction.js'
import { rivet, timber } from './architecture.js'
import { cliffsOpen } from '../game/cliffs.js'
import { cliffChartroom, cliffMeadow } from './anchors.js'

const ink='#191927', gold='#e6a650', oak='#8b492f'

export { tree as coastalPine, stone as cliffStone }

// Reuse a small stand of coastal pines at different distances. Shear the
// crown around the foot of the trunk, including the snow on its branches.
const trees=[]
function tree({ctx,fine},x,y,h,snow,bend,distant=false,season=1) {
  const id=Math.abs(x*7+y*13+h)%6+(distant?6:0)
  const key=fine?id+12*(distant?1:season+1):id
  const {p,w,snow:cap}=trees[key]??=pine(80,827+id*197,distant,true,fine?season:null)
  ctx.save()
  ctx.translate(x,y)
  ctx.transform(h/100,0,-bend*h/(64*80),h/80,0,0)
  ctx.drawImage(p.canvas,-w/2,-84,w,90)
  if(snow) {
    ctx.globalAlpha=snow
    ctx.drawImage(cap.canvas,-w/2,-84,w,90)
  }
  ctx.restore()
}

// Quantise only the paint on the cached hillside, never the weather itself.
export function ridgeLight(c) {
  const water=moisture(c),light=surfaceLight(c,water)
  const melt=Math.max(roofMelt(c),snowRetreat(c))*(1-water.ice)
  const step=n=>Math.round(n*16)/16
  const {sky}=c
  return {
    film:step(Math.max(water.film,melt)), rime:step(winterDepth(c).rime),
    dx:x=>step(shadowAt(sky,x-c.x)),
    dy:step(sky.shadowY), shade:step(sky.shadowAlpha*sky.direct*(1-light.flash)),
  }
}

export function ridgeShadow(p,x,y,r,height,light) {
  if(!light?.shade) return
  const dx=height*light.dx(x),dy=height*light.dy
  p.ctx.save()
  p.ctx.globalAlpha=light.shade*.68
  p.poly('#18223b',x-r,y,x+r,y,x+dx+r*.64,y+dy,x+dx-r*.64,y+dy)
  p.ctx.restore()
}

function stone(p,x,y,r,snow,light,fine=false) {
  const {poly,rect,line,oval}=p
  const rand=random(167+x*513+y*317+r)
  const h=r*rand(44,110)/100,top=y-h
  const a=x-r*rand(3,65)/100,b=x+r*rand(12,66)/100
  const left=x-r*rand(68,96)/100,right=x+r*rand(70,98)/100
  const rise=top+h*rand(0,27)/100,fall=top+h*rand(0,29)/100
  const lip=top+h*rand(35,58)/100,knee=y-h*rand(12,22)/100
  const split=x+r*rand(-35,36)/100,foot=split+r*rand(-33,17)/100
  const rim=lip-h*.08
  ridgeShadow(p,x,y,r,h,light)
  oval('#23302b48',x+r*.23,y,r*1.22,h*.22)
  oval('#161c27a6',x,y,r,h*.13)
  poly('#172233',x-r,y-h*.09,left,lip,a,rise,b,fall,right,rim,x+r,y-1,x+r*.57,y+.5,x-r*.6,y)
  poly('#434353',x-r+.5,y-1,left,lip,a,rise,b,fall,right,rim,x+r-1,y-1,foot,y-.5)
  poly('#676877',left,lip,split,rim,foot,knee,x-r+.75,y-h*.16)
  poly('#383f53',split,rim,b,fall,right,rim,x+r-.5,y-1,foot,knee)
  poly('#555465',b,fall,right,rim,x+r-1,y-1,foot+1,knee)
  const face=rand()?'#9c8b82':'#83828a'
  poly(snowTint(face,'#d3e2ec',snow),left,lip,a,rise,b,fall,split,rim,x-r*.4,lip+h*.12)
  line('#c8ae8a',left,lip,a,rise,.5)
  line('#d6bc99',a,rise,b,fall,.5)
  // Follow the grain across the exposed face, then break it at the joint.
  for(let i=0;i<r*3;i++) {
    const u=x+r*rand(-70,62)/100,v=lip+(y-lip)*rand(4,80)/100
    rect(rand()?'#e1c4a351':'#111d326b',u,v,rand(1,8)/4,.5)
  }
  for(let i=0;i<r;i++) {
    const u=x+r*rand(-55,35)/100,v=lip+h*rand(-11,21)/100
    line(rand()?'#25253785':'#e0c3a784',u,v,u+rand(2,12)/4,v-.5,.5)
  }
  line('#222637',split,rim,foot,knee,.65)
  line('#a49a88',split-.5,rim,foot-.5,knee,.4)
  line('#292e40',foot,knee,foot-1,y)
  if(rand()) line('#34364a',split,rim,b,fall,.5)
  if(fine) {
    const seed=x*17+y*41
    strata(p,left+.5,lip,split,rim,foot-split,y-lip-.5,seed)
    strata(p,split+.5,rim,right-.5,rim,.25,y-rim-.75,seed+1)
    const cap=snowTint('#fcdbae','#ffffff',snow)
    const grains=random(seed+84)
    for(let i=0;i<r;i++) {
      const t=grains(1,18)/20
      const u=a+(b-a)*t,v=rise+(fall-rise)*t+grains(1,5)/25*h
      line(i%2?cap+'94':'#382e474d',u,v,u+.75,v-.25,.25)
    }
    chip(p,x-r*.8,y-.25,r*.16,.75,face,cap,'#2d2b37')
  }
  const moss=snowTint('#71773a','#c8ddeb',snow)
  const sun=snowTint('#b7b356','#f4faff',snow)
  const cover=rand(0,5)
  for(let u=a;u<b;u+=.75) {
    const bare=rand(1,6)>cover
    const depth=rand(2,8)/4
    if(bare && !snow) continue
    const v=rise+(u-a)*(fall-rise)/(b-a)-snow
    rect(moss,u,v,1,(bare?0:depth)+snow)
    rect(sun,u,v,.75,.5)
  }
  if(light?.film || light?.rime) {
    p.ctx.save()
    p.ctx.globalAlpha=light.film
    poly('#17284580',left,lip,split,rim,right,rim,x+r-1,y-1,x-r+1,y-1)
    line('#bae5eb',left,lip,split,rim,.75)
    line('#97bbcf',split,rim,foot,knee,.5)
    p.ctx.globalAlpha=light.rime
    line('#d9f3ff',a,rise-1,b,fall-1,1.5)
    line('#a2cde4',left,lip,a,rise)
    p.ctx.restore()
  }
  // Grass breaks up the contact shadow at the foot of the boulder.
  const grass=snowTint('#657135','#b0c5d0',snow)
  for(let j=0;j<3;j++) {
    const base=x+r*rand(-94,94)/100
    for(let i=0;i<6;i++) {
      const u=base+rand(-6,6)/4,v=y+rand(0,4)/4
      const t=u+rand(-4,7)/4,k=v-rand(3,12)/4
      line(grass,u,v,t,k,.5)
      rect(sun,t,k,.5,.5)
    }
  }
}

function headland(p,snow,lit,bend,season,pattern) {
  const {ctx,rect,line}=p,rand=random(322)
  ctx.save()
  ctx.translate(88,84)
  const ridge=x=>10+Math.max(0,-x-22,x-58)*.84
  bluff(p.fine?{...p.fine,season}:p,-62,104,ridge,70,234)
  const [base,dark,leaf,light]=grasses[season].map((c,i)=>snowTint(c,winter[i],snow))
  const turf=random(993)
  for(let x=-62;x<104;x++) {
    const y=ridge(x)
    rect(dark,x,y,1,turf(2,5))
    rect(base,x,y-2,1,3)
    if(x%3===0) line(leaf,x,y,x+bend*.5,y-turf(2,5))
    if(x%5===0) rect(light,x,y-2,2,1)
  }
  for(let i=-76;i<94;i+=8) {
    if(i<-22 || i>59) tree(p,i,Math.round(20+Math.max(0,-i-28,i-62)*.63),rand(16,44),snow,bend,true)
  }
  ctx.save()
  ctx.scale(-.47,.47)
  distantLighthouse(p,lit,snow,pattern)
  ctx.restore()
  for(let j=0;j<13;j++) {
    const a=3+j*3,b=11+2*j
    rect(ink,a,b,11,3)
    rect('#bd8654',a+1,b,9)
    if(p.fine) {
      p.fine.rect('#693725',a+1,b+1,8,.75)
      p.fine.rect('#ffe29a',a+1,b,4,.25)
      p.fine.rect('#231728',a+5,b,.5,1.5)
      flagstone(p.fine,a+1,b,9,2,17*j)
    }
    if(j%3===0) post(p,a,b,6)
  }
  if(p.fine) {
    timber(p.fine,2,5.75,39,29.75,1.25)
    p.fine.line(gold,2,5,39,29,.5)
    for(let i=0;i<5;i++) rivet(p.fine,3+9*i,5+6*i)
  } else line(gold,2,5,39,29)
  for(let i=-72;i<92;i+=7) tree(p,i,rand(59,76),rand(14,32),snow,bend,true)
  ctx.restore()
}

// Turf, shade, blade, sunlit tips. Keep the same clumps as the seasons turn.
const grasses=[
  ['#788b46','#364d37','#64783c','#c3c865'],
  ['#868744','#424c30','#727532','#dbbe5c'],
  ['#a4753c','#5a4233','#97602f','#e9b457'],
  ['#716f53','#424947','#666343','#b6aa80'],
]
const winter=['#cbdbe2','#7994aa','#abbfcd','#f5fbfa']

function meadow(p,w,h,ground,season,snow,fine) {
  const {rect,oval,line,gradient}=p,rand=random(1357)
  const [base,dark,leaf,light]=grasses[season].map((c,i)=>snowTint(c,winter[i],snow))
  const wash=gradient(ground(w)-5,h,[[0,light],[.24,base],[.74,base],[1,leaf]])
  const crest=a=>ground(a)-3+Math.sin(a*.18)*.65+Math.cos(a*.43)*.45
  for(let a=0;a<w;a++) {
    const top=crest(a)
    rect(wash,a,top,1,h-top+1)
    rect(light,a,top,1,rand(2,6)/4)
    line(leaf,a,top+1,a+rand(-3,6)/4,top-rand(1,9)/4,.5)
  }
  // Low patches follow the slope. Short broken strokes keep them from
  // reading as individual circles, even on a tall portrait display.
  const area=w*(h-ground(w))
  if(fine) {
    const flecks=random(349)
    for(let i=0;i<area/12;i++) {
      const u=flecks(0,4*w)/4,v=flecks(Math.ceil((crest(u)+2)*4),4*h)/4
      const width=flecks(2,8)/4
      line(dark+'54',u,v,u+width,v-.25,.5)
      rect(light+'8a',u+.25,v-.25,width*.5,.25)
      if(i%18===0) chip(p,u,v,width*.85,.625,snowTint('#82735d','#cbdfea',snow),light,dark)
    }
  }
  for(let i=0;i<area/60;i++) {
    const a=rand(0,w),b=rand(Math.ceil(crest(a)+3),h)
    const hue=(i%3?dark:light)+'26'
    for(let j=0;j<7;j++) {
      const u=a+rand(-9,9),v=b-(u-a)*.13+rand(-2,2)
      if(v>crest(u)+2) rect(hue,u,v,rand(2,9),rand(2,6)/4)
    }
  }
  for(let i=0;i<area/19;i++) {
    const a=rand(0,w),b=rand(Math.ceil(crest(a)+1),h)
    const height=rand(4,18)/4*(1-.82*snow)
    oval(dark+'55',a+1,b,height,.5)
    for(let j=0;j<5;j++) {
      const u=a+rand(-8,8)/4,v=b-height*rand(4,11)/10
      const tip=u+rand(-4,8)/4
      line(j%2?leaf:dark,u,b,tip,v,.5)
      line(j%3?light:base,tip,v,(tip+u)/2,(b+v)/2,.35)
    }
  }
}

function tallGrass(p,w,h,ground,season,snow,bend,fine) {
  const {rect,oval,line}=p,rand=random(739)
  const [,dark,leaf,light]=grasses[season].map((c,i)=>snowTint(c,winter[i],snow))
  const area=w*(h-ground(w))
  const sway=bend*(season===3?.24:.46)*(1-snow)
  for(let i=0;i<area/170;i++) {
    const x=rand(0,w),y=rand(Math.ceil(ground(x)+2),h)
    for(let j=-1;j<=1;j++) {
      const height=rand(3,6)*(1-.8*snow)
      const tip=x+j*2+sway*height/4
      line(j?leaf:dark,x+j,y,tip,y-height,.5)
      if(fine) {
        const mid=(x+j+tip)*.5-sway*.32
        line(leaf,x+j,y,mid,y-height*.55,.5)
        line(light,mid,y-height*.55,tip,y-height,.25)
        if(!j && i%4===0 && snow<.55) seedHead(p,tip,y-height,sway*.7,leaf,light)
        continue
      }
      line(light,tip,y-height,tip+.5,y-height+1,.5)
    }
  }
  if(season>1) return
  // Sea thrift and small white flowers grow in pockets among the grass.
  for(let i=0;i<area/920;i++) {
    const a=rand(0,w),b=rand(Math.ceil(ground(a)+2),h)
    const pink=rand(0,2)
    const count=rand(4,9)
    for(let j=0;j<count;j++) {
      const u=a+rand(-7,7),v=b+rand(-3,3),t=v-rand(2,6)
      if(v<ground(u)-2) continue
      const tip=u+sway*(v-t)/4
      line(dark,u-1,v,tip,t,.5)
      if(fine) {
        flowerHead(p,tip,t,pink?1:0,pink?'#f68e8b':'#fffcef',1.125)
        continue
      }
      oval(pink?'#a55055':'#bc8236',tip,t,1,.75)
      rect(pink?'#f68e8b':'#ffe6ac',tip-.75,t-.75,1.5,1)
      rect(pink?'#ffd4b1':'#fffcef',tip-.75,t-1,1,.5)
    }
  }
}

// The two short walks across the grass meet the same bend as the steps.
function pathCentre(w,bx,t) {
  const start=Math.round(w*.4)-19
  return start+(bx+24-start)*t+3*Math.sin(t*4)
}

function footpath(p,w,h,x,y,bx,by,snow,{film,rime},fine) {
  const {rect,line}=p,rand=random(932)
  const shoulder=snowTint('#846544','#a3b6c5',snow)
  const earth=snowTint(snowTint('#926d52','#594747',film),'#918e8b',snow)
  const track=snowTint(snowTint('#b28b62','#746366',film),'#c1c4bd',snow)
  const grit=snowTint('#e7c090','#edf3f0',Math.max(snow,rime))
  for(let a=bx;a<x+5;a++) {
    const t=(a-bx)/(x+5-bx)
    const b=by+6+(y-by)*t+2*Math.sin(t*5)
    const r=6+3*Math.sin(t*3)+rand(-3,4)/4
    rect(shoulder,a,b-r,1,2*r)
    rect(earth,a,b-r+rand(1,3),1,2*r-4)
    rect(track,a,b-r*.48,1,r)
    for(let i=0;i<5;i++) rect(i%2?grit+'99':'#402f323d',a,b+rand(-8,8),rand(2,13)/4,.5)
  }
  const dust=random(834)
  function scatter(a,b,r,vertical) {
    for(let j=0;j<7;j++) {
      const d=(j%2?1:-1)*dust(2,22)/20
      const u=a+(vertical?r*d:dust(-2,2)/4),v=b+(vertical?dust(-2,2)/4:r*d)
      if(Math.abs(d)>.73 && !dust(0,5)) {
        chip(p,u,v,dust(2,6)/4,dust(2,4)/4,shoulder,grit,'#34283c9e',dust(3,7)/10)
      } else {
        const len=dust(2,8)/4
        line('#412c365c',u,v,u+len,v-.25,.25)
        rect(grit+'a3',u,v+.25,len*.5,.25)
      }
    }
  }
  if(fine) for(let a=bx;a<x+5;a++) {
    const t=(a-bx)/(x+5-bx)
    const b=by+6+(y-by)*t+2*Math.sin(t*5)
    scatter(a,b,6+3*Math.sin(t*3),false)
  }
  const centre=t=>pathCentre(w,bx,t)
  for(let b=h;b>=by+5;b--) {
    const t=(h-b)/(h-by-5),a=centre(t),r=19-8*t+rand(-4,5)/4
    rect(shoulder,a-r,b,r*2,1)
    rect(earth,a-r+rand(1,4),b,r*2-6,1)
    rect(track,a-r*.5,b,r,1)
    for(let i=0;i<9;i++) rect(i%2?grit+'99':'#402f324d',a+rand(-18,18),b,rand(1,5),.5)
  }
  if(fine) for(let b=h;b>=by+5;b--) {
    const t=(h-b)/(h-by-5),a=centre(t)
    scatter(a,b,19-8*t,true)
    for(const d of [-1,1]) {
      if(Math.sin(b*.5+3*d)+Math.cos(b*.81+d)<0) continue
      const u=a+d*(5-2*t)+Math.cos(b*.47)*1.5
      rect(earth+'90',u,b,1.75,.5)
      rect(grit+'85',u+.5,b+.5,.75,.25)
    }
  }
  for(const t of [.34,.65]) {
    const a=centre(t),b=h+t*(by+5-h)
    line('#392d2d',a-15,b+2,a+13,b+3,3)
    line('#9b7762',a-15,b,a+14,b+1,3)
    line('#dec394',a-14,b,a+3,b)
    for(let i=0;i<12;i++) rect('#503c345e',a+rand(-14,12),b+rand(1,7)/4,rand(1,4),.5)
    if(fine) for(let i=0;i<3;i++) {
      const u=a-15+i*10,v=b+i*.5
      flagstone(p,u,v,10,3.5,i*113+b)
      line('#f1d59d',u+.75,v,u+8,v+.25,.25)
    }
    p.ctx.save()
    p.ctx.globalAlpha=rime
    line('#e1f4fe',a-14,b,a+12,b+1)
    p.ctx.globalAlpha=film
    p.oval('#30405699',a-2,b-3,10,1.75)
    rect('#b1d1dc',a-7,b-3,7,.75)
    rect('#95b4ce',a+2,b-4,4,.5)
    p.ctx.restore()
  }
}

export function hutSites({w,h,horizon},bx,s) {
  if(!cliffsOpen(s)) return []
  // Portrait leaves a deeper meadow below the bell. Stagger the two
  // roofs there and keep both doorsteps above the foreground rocks.
  const extra=h-horizon-125
  const scale=extra<25 || (w<305 && extra<46)?1.25:1.5
  const sites=[]
  function site(key,x,base,steps,turn) {
    const stage=phase(s,key)
    if(!stage) return
    const join=base-turn
    const path=pathCentre(w,bx,(h-join)/(h-horizon-74))
    sites.push({key,stage,x:Math.round(x),y:base-steps,base,scale,path,join})
  }
  const smokeX=Math.round(Math.min(bx-57,Math.max(bx-96,w*.17)))
  const smokeY=horizon+104+Math.round(extra*.36)
  site('smokehouse',smokeX,smokeY,0,13)
  const {hut,base}=cliffMeadow({w,h,horizon})
  site('hut',hut,base,Math.round(8*scale),3)
  const rack=phase(s,'rack'),charts=phase(s,'chartroom')
  if(rack) {
    const x=smokeX+Math.round(16*scale)+17
    const y=Math.max(horizon+101,smokeY-7)
    sites.push({key:'rack',x,y,base:y,join:y,path:x,scale:1,stage:rack})
  }
  if(charts) sites.push({key:'chartroom',stage:charts,...cliffChartroom({w,horizon})})
  return sites
}

function steppingStones(p,{key,x,scale,base,path,join},snow,light,fine) {
  const {oval,rect,line}=p
  if(key==='rack') {
    for(const d of [-11,11]) oval('#211d2980',x+d,base,4,1.5)
    return
  }
  const rand=random(x)
  const door=x-4*scale
  const edge=snowTint('#ceb690','#f2fbff',Math.max(snow,light.rime))
  const charts=key==='chartroom'
  const count=Math.round((Math.hypot(path-door,base-join)-12)/10)
  for(let i=0;i<count;i++) {
    const t=i/count
    const bend=Math.sin(t*Math.PI)
    const a=door+(path-door-Math.sign(path-door)*10)*t+rand(-1,1)-(charts?13*bend:0)
    const b=base+4+(join-base-4)*t+6*bend+rand(-2,2)
    const r=rand(3,5),stone=snowTint(snowTint(rand()?'#9c8972':'#918579','#65585a',light.film),'#b2bcc2',snow)
    oval('#30273488',a,b+1,r+.5,2)
    if(fine) {
      chip(p,a,b,r,2.25,stone,edge,'#4a3b44',.46+.22*Math.sin(i+x))
      strata(p,a-r*.55,b-.75,a+r*.51,b-.75,0,1.75,i+3*x)
      grit(p,a-r-.75,b+.75,.75,edge,'#36283a',stone)
      continue
    }
    oval(stone,a,b,r,2)
    line(edge,a-r+1,b-1,a+1,b-1.5,.75)
    rect('#46343c80',a+1,b+1,r-1,1)
  }
  oval('#211d2980',x,base,16*scale,2*scale)
}

function hillside(q,w,h,x,y,bx,by,ground,snow,light,sites) {
  const p=q.fine??q,rand=random(832)
  footpath(p,w,h,x,y,bx,by,snow,light,!!q.fine)
  for(const site of sites) steppingStones(p,site,snow,light,!!q.fine)
  const rocks=[]
  for(let i=0;i<12;i++) {
    const a=i%2?rand(0,bx-34):rand(x+36,w)
    rocks.push([a,Math.round(ground(a))+rand(5,26),rand(5,14)])
  }
  for(let i=0;i<14;i++) {
    const a=rand(0,w)
    if(Math.abs(a-(w*.4-19))>41) rocks.push([a,h-rand(-4,15),rand(8,21)])
  }
  for(const [a,b,r] of rocks.sort((a,b)=>a[1]-b[1])) {
    // Leave the sills and the two walks free of boulders.
    if(sites.some(({x,base,path,join})=>b>=join-3 && b-r<=base+10 &&
        a+r>=Math.min(x-18,path) && a-r<=Math.max(x+18,path))) continue
    stone(p,a,b,r,snow,light,!!q.fine)
  }
  for(let a=bx+27;a<x-61;a+=20) {
    const b=ground(a), end=ground(a+20)
    ridgeShadow(p,a,b,1.5,13,light)
    p.ctx.save()
    p.ctx.globalAlpha=light.shade*.7
    const dx=10*light.dx(a)
    q.line('#17223a',a+dx,b+light.dy*10,a+20+dx,end+light.dy*10,2)
    p.ctx.restore()
    if(q.fine) {
      timber(p,a,b-4,a+20,end-4,1.25)
      timber(p,a,b-9.25,a+20,end-9.25,2.25)
      for(const [u,v] of [[a,b],[a+20,end]]) {
        timber(p,u,v,u,v-11.5,2.5)
        p.rect(ink,u-2.25,v-13,4.5,1.75)
        p.rect('#d58842',u-2,v-12.75,4,1)
        p.rect('#ffdb83',u-1.75,v-12.75,3,.5)
        for(const z of [-9,-4]) rivet(p,u,v+z)
        p.rect('#213039',u-1.75,v-2,3.5,1.75)
        p.rect('#87a195',u-1.5,v-2,3,.5)
      }
    } else {
      post(q,a,b+1,13)
      q.line(gold,a,b-10,a+20,end-10)
      q.line(oak,a,b-9,a+20,end-9,2)
      if(a+20>=x-61) post(q,a+20,end+1,13)
    }
    p.ctx.save()
    p.ctx.globalAlpha=light.rime
    q.line('#e1f4ff',a,b-11,a+20,end-11)
    p.ctx.restore()
  }
  // Keep the lookout rock beside the junction, level with the keeper.
  stone(p,bx+42,by+7,11,snow,light,!!q.fine)
}

// Keep the dense turf and the path cached independently of the gusts.
let terrain,cape,slope,turf,stamp,capeStamp,slopeStamp,turfStamp
export function prepareRidge(p,{w,h},c,x,y,bx,by,lit,snow,light,sites) {
  const bend=Math.round(3*plantWind(c)), season=c.date.season
  const pattern=lightPattern(c.fixtureLights,towerKeys)
  const shoreKey=[!!p.fine,snow,lit,bend,season,pattern].join()
  if(shoreKey!==capeStamp) {
    cape=landscapeBuffer(cape,224,168,p.fine)
    headland(cape,snow,lit,bend,season,pattern)
    capeStamp=shoreKey
  }
  const grassKey=[w,h,!!p.fine,season,snow].join()
  const landKey=[grassKey,light.film,light.rime,light.shade,light.dy,
    ...[0,bx,x,w].map(light.dx),...sites.map(site=>site.key)].join()
  const key=landKey+','+bend
  if(key!==stamp) {
    const ground=a=>by-3-(by-y)*Math.max(0,Math.min(1,(a-bx-25)/(x-bx-55)))+
      Math.min(12,Math.max(0,bx-a-23)*.16)
    const top=y-20
    if(grassKey!==turfStamp) {
      turf=landscapeBuffer(turf,w,h-top,p.fine)
      turf.ctx.save()
      turf.ctx.translate(0,-top)
      meadow(turf.fine??turf,w,h,ground,season,snow,!!turf.fine)
      turf.ctx.restore()
      turfStamp=grassKey
    }
    if(landKey!==slopeStamp) {
      slope=landscapeBuffer(slope,w,h-top,p.fine)
      slope.ctx.save()
      slope.ctx.translate(0,-top)
      hillside(slope,w,h,x,y,bx,by,ground,snow,light,sites)
      slope.ctx.restore()
      slopeStamp=landKey
    }
    terrain=landscapeBuffer(terrain,w,h,p.fine)
    const rand=random(832)
    for(let i=0;i<26;i++) {
      const a=rand(0,w)
      if(a<bx-19 || a>x+36) tree(terrain,a,Math.round(ground(a))+12,rand(21,a>x?84:52),snow,bend,false,season)
    }
    terrain.ctx.drawImage(turf.canvas,0,top,w,h-top)
    tallGrass(terrain.fine??terrain,w,h,ground,season,snow,bend,!!terrain.fine)
    if(terrain.fine) for(let a=4;a<w;a+=7) {
      if(a<bx-13 || a>x+43) shrub(terrain.fine,a,ground(a)+5+3*Math.sin(a),season,bend,snow)
    }
    terrain.ctx.drawImage(slope.canvas,0,top,w,h-top)
    for(const d of [-1,1]) for(let i=0;i<4;i++) {
      const a=d<0?i*11:w-i*9
      tree(terrain,a,h+9,rand(41,81),snow,bend,false,season)
    }
    stamp=key
  }
  return {terrain,cape}
}
