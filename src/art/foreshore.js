import { chip, grit, strata } from './ground.js'
import { seedHead } from './foliage.js'
import { landscapeBuffer, random } from './pixels.js'
import { snowTint } from './winter.js'
import { ink, layer } from './harbour.js'
import { capstone, chain, marker, rockLife } from './breakwater.js'
import { driftwood, scallop, thrift, tracks } from './strand.js'
import { boards, post } from './construction.js'
import { cord, upright } from './buildSite.js'
import { plantWind, sprayDrift } from './wind.js'
import { moisture, rainRing } from './moisture.js'
import { tideDrop } from '../game/calendar.js'
import { birdWind } from './wildlife.js'
import { distantReflection } from './headland.js'

// A fractured block of granite. The split continues down the front face
// from the ridge. Salt darkens the lower stones, where snow won't settle.
function granite(p,x,y,w,h,seed,snow,wet=false,weather) {
  const {poly,line,rect,oval}=p,r=random(seed*173+658)
  const top=y-h,left=x-w,right=x+w
  const a=x-w*r(23,68)/100,b=x+w*r(24,62)/100
  const high=top+h*r(0,20)/100,low=top+h*r(0,23)/100
  const lip=top+h*r(32,54)/100,split=x+w*r(-33,38)/100
  const knee=split-w*r(-12,27)/100,foot=knee-w*.13
  const l=left+w*.17,u=right-w*.16
  const face=wet?'#44485a':['#58596a','#676676','#545365'][r(0,2)]
  const slab=wet?'#67656b':['#95857a','#a1907f','#86808a'][r(0,2)]
  const rim=snowTint(wet?'#9c9b95':'#dcc19a','#f7fcff',snow)
  if(weather?.shade) {
    p.ctx.save()
    p.ctx.globalAlpha=weather.shade*.65
    const dx=h*weather.dx,dy=h*weather.dy
    poly('#1c233b',left,y-1,right,y-1,x+dx+w*.68,y+dy,x+dx-w*.68,y+dy)
    p.ctx.restore()
  }
  oval('#13172589',x+.6,y,w*1.07,h*.2)
  poly('#101a2b',left,y-1,l,lip,a,high,b,low,u,lip-1,right,y-2,right-3,y,x,y+1)
  poly(wet?'#283044':'#36394c',left+1,y-2,l,lip,a,high,b,low,u,lip,right-1,y-2,foot,y-.5)
  poly(face,left+1,y-2,l,lip,split,lip,knee,y-h*.26,foot,y-1.5)
  poly('#20283b',split,lip,b,low,u,lip-1,right-1,y-2,knee,y-h*.24)
  poly(wet?'#333e50':'#474859',b,low,u,lip-1,right-1,y-2,knee+3,y-h*.32)
  poly(snowTint(slab,'#c7dce8',snow),l,lip,a,high,b,low,split,lip,x-w*.38,lip+h*.1)
  line(rim,l,lip,a,high,.5)
  line(rim,a,high,b,low,.75)
  line('#182033',split,lip,knee,y-h*.26,.75)
  line('#141b30',knee,y-h*.26,foot,y,.75)
  line('#c4b099a8',split-.75,lip,knee-.75,y-h*.26,.5)
  line('#c6b59d85',l,lip,x-w*.38,lip+h*.1,.5)
  if(w>12) {
    const seam=x+w*.39
    poly('#1722358c',seam,low+1,u,lip-1,u-2,lip+2,knee+2,y-h*.33)
    line('#868288',seam,low+1,u,lip-1,.5)
    line('#212339',knee+1,y-h*.32,u,lip+1,.75)
    line('#ac998a',knee+1,y-h*.32,u-1,lip+2,.5)
    line('#444459',a+1,high+1,split,lip,.5)
  }
  // Broken mineral seams, with finer chips below each lip.
  for(let i=0;i<w*2;i++) {
    const j=x+w*r(-75,61)/100,k=lip+(y-lip)*r(16,87)/100
    const span=r(2,Math.max(3,Math.floor(w*.75)))/4
    line(i%3?'#131a307a':'#d9c7aa66',j,k,j+span,k-span*.3,.5)
    if(i%5===0) rect('#151a2a99',j,k+.75,span*.7,.5)
  }
  if(p.fine) {
    strata(p.fine,l,lip+.25,split,lip+.25,knee-split,y-lip-1,seed,wet)
    strata(p.fine,split,lip,u-.5,lip,.5,y-lip-2,seed+35,wet)
    strata(p.fine,a,high+.75,b,low+.75,0,lip-Math.max(high,low)-.75,seed+72,wet)
    const salt=random(seed+231)
    for(let i=0;i<w*.45;i++) {
      const j=x+w*salt(-65,58)/100,k=y-(y-lip)*salt(12,46)/100
      grit(p.fine,j,k,salt(1,4)/4,wet?'#abc0bb':'#bfae93','#101f37',face)
    }
  }
  const patch=r(0,7)/10
  const moss=snowTint(wet?'#48604a':'#85813b','#e2f1f8',snow)
  const tip=snowTint(wet?'#769575':'#ceb258','#fffefa',snow)
  for(let i=0;i<w*1.5;i++) {
    const t=r(0,40)/40,j=a+t*(b-a),k=high+t*(low-high)+r(0,8)*h/44
    if(Math.abs(t-patch)<.14) {
      rect(moss,j,k,1.25,1)
      rect(tip,j,k,.75,.5)
    } else rect(i%2?'#e7d2ab66':'#29263866',j,k,r(2,7)/4,.5)
  }
  if(weather) {
    p.ctx.save()
    if(weather.film) {
      p.ctx.globalAlpha=weather.film
      poly('#14294170',l,lip,a,high,b,low,u,lip-1,right-1,y-2,foot,y-1,left+1,y-2)
      line('#c5e1ed',l,lip,split,lip,.75)
      line('#98bdcf',split,lip,knee,y-h*.26,.5)
    }
    if(weather.rime) {
      p.ctx.globalAlpha=weather.rime
      line('#b0d1ea',l,lip,a,high,1)
      line('#edfaff',a,high-.5,b,low-.5,1.25)
    }
    p.ctx.restore()
  }
  if(!wet) {
    if(w>12) for(let i=0;i<Math.floor(w*.5);i++) {
      const j=x+r(-5,5)*w/10,k=lip+r(1,6)*h/18
      line('#1a1e3099',j,k,j+4,k-1.5,.75)
      line('#b2a08c99',j,k+.75,j+3,k-.5,.5)
    }
    return
  }
  poly('#132334be',left,y-1,l,y-h*.32,x,y-h*.26,right-1,y-h*.39,right-2,y,x,y+1)
  for(let i=0;i<9;i++) {
    const j=x+r(-6,4)*w*.11,k=y-r(1,9)/4
    rect(i%3?'#608481':'#aab49b',j,k,.75,.5)
  }
}

const blades=[
  ['#37482e','#79974e','#c7d477'],['#49472a','#85833c','#d9b861'],
  ['#543e2a','#a0733e','#ebb460'],['#47463e','#777660','#bca884'],
]

function marram(p,x,y,height,seed,snow,season,bend) {
  const {line,oval}=p,r=random(seed)
  const [shadow,leaf,light]=blades[season].map((c,i)=>snowTint(c,['#7f96a5','#b2bdb2','#f4f4e3'][i],snow))
  const sway=bend*(1-.82*snow)*(season===3?.5:1)
  oval('#38293760',x+2,y,6,1.25)
  for(let i=0;i<21;i++) {
    const a=x+r(-16,16)/4,b=y+r(-3,3)/4
    const lean=r(-18,30)/4,length=height*r(32,100)/100
    const u=a+lean+sway*length*.105,v=b-length*(1-.035*Math.abs(sway))
    const mid=a+lean/2+r(-6,4)/4+sway*length*.024
    line(shadow,a,b,mid,(v+b)/2,1)
    line(i%3?leaf:shadow,mid,(v+b)/2,u,v,.75)
    line(i%4?leaf:light,a-.25,b,mid-.25,(v+b)/2,.5)
    if(p.fine) {
      p.fine.line(light,mid-.25,(v+b)/2,u,v,.25)
      if(i%5===0) seedHead(p.fine,u,v,.5+sway*.4,leaf,light)
      continue
    }
    if(i%5===0) {
      line(light,u,v,u+.75,v-2,.75)
      line(light,mid,(v+b)/2,u,v,.5)
    }
  }
}

// The dry line is measured from the top of the bank. Only the wet margin
// changes with the tide. Extend the lower bend on tall phone displays.
function dryLine(y,h) {
  if(y<0) return 25+y*2
  if(y<30) return 25+21*Math.sin(y*.044)+Math.sin(y*.37)
  const t=(y-30)/(h-30)
  return 45+6*t+37*t**3+1.6*Math.sin(y*.22)
}

function waterline(y,h,drop) {
  return dryLine(y,h)+4+drop*1.9+Math.sin(y*.28)+Math.cos(y*.55)*.75
}

function pebble(p,x,y,size,kind) {
  const {oval,rect}=p
  const colours=['#ae6f46','#755452','#776d6a','#554253','#bd8966']
  oval('#422e397a',x+size*.38,y+.5,size*1.15,size*.53)
  if(p.fine) {
    chip(p.fine,x,y,size,size*.69,colours[kind],kind===3?'#ae9a87':'#ffce94',
      '#4a3945',.25+kind*.1)
    return
  }
  oval(colours[kind],x,y,size,size*.6)
  rect(kind===3?'#ae9a87':'#e5bf8d',x-size*.65,y-size*.5,size,.5)
}

function sand(p,h,drop,snow,weather) {
  const {film}=weather
  const {rect,oval,line}=p,r=random(354)
  const dry=snowTint(snowTint('#dea96b','#af7853',film),'#d4e1e6',snow)
  const sun=snowTint(snowTint('#ffdc94','#cfac8e',film),'#f7fcff',snow)
  const dune=snowTint('#bb7951','#a2b9cf',snow)
  const damp=snowTint('#b77a51','#92857d',snow)
  for(let y=-12;y<h;y+=.5) {
    const a=dryLine(y,h),b=waterline(y,h,drop)
    rect('#77605a',0,y,b,.75)
    rect('#8d6a56',0,y,b-1.25,.75)
    rect(damp,0,y,a+2.25,.75)
    rect(dry,0,y,a,.75)
    rect(sun+'99',a-r(3,10)/4,y,1,.5)
    // A band of sky reflected in the last wash, with broken scalloped edges.
    const edge=Math.max(a+2,b-2.75-Math.cos(y*.55))
    rect('#73959288',edge,y,b-edge,.5)
    rect('#e9c99199',edge-.5,y,.75,.5)
    rect('#a9d8c6ae',b-1,y,1,.5)
    const hollow=a-7+2*Math.cos(y*.4)
    rect(dune+'58',hollow,y,a-2-hollow,.5)
    if(Math.cos(y*.7)>.1) rect(sun+'b3',hollow-1,y,1,.5)
  }
  // Ripple marks on dry sand and glints in the thin film left by the sea.
  if(p.fine) {
    const grain=random(593)
    for(let i=0;i<h*8;i++) {
      const y=grain(0,h*4)/4,x=grain(0,Math.floor(dryLine(y,h)*4))/4
      const width=grain(1,6)/4
      rect(i%3?dune+'9b':sun+'b7',x,y,width,.25)
      if(i%4===0) rect(sun,x,y-.25,.25,.25)
    }
    // Small ridges at the last high-water mark stay above the wash.
    for(let i=0;i<h;i+=4) {
      const x=dryLine(i,h)-grain(3,10)
      for(let j=0;j<9;j++) {
        const u=x+j*.5,v=i+Math.sin(j*.38+i)*.75
        rect(dune+'97',u,v,.5,.5)
        rect(sun+'b7',u,v-.25,.5,.25)
      }
    }
  }
  for(let i=0;i<h;i+=6) {
    const start=5+7*Math.sin(i),w=dryLine(i,h)-start-9
    for(let j=0;j<w;j++) {
      const t=j/w,y=i+2*Math.sin(t*4+i)-3*t
      rect(dune+'55',start+j,y,1,1+Math.sin(t*3))
      rect(sun+'96',start+j,y+1+Math.sin(t*3),1,.75)
    }
  }
  for(let i=0;i<h*1.2;i++) {
    const y=r(0,h*4)/4,x=r(0,Math.floor(dryLine(y,h)-10))
    const w=r(3,10)
    line(dune+'52',x,y,x+w,y-1,.5)
    line(sun+'87',x+1,y+.5,x+w*.75,y,.5)
  }
  for(let i=0;i<h*9;i++) {
    const y=r(0,h*4)/4,x=r(0,Math.floor(dryLine(y,h)*4))/4
    rect(i%3?dune+'9c':sun,x,y,r(1,5)/4,.5)
  }
  for(let i=0;i<h*2;i++) {
    const y=r(0,h*4)/4,x=dryLine(y,h)+r(4,58)/4
    if(x+2<waterline(y,h,drop)) rect(i%3?'#5e44487d':'#dbc6a0ad',x,y,1.75,.5)
  }
  for(let i=0;i<h;i++) {
    const y=r(0,h),x=dryLine(y,h)+r(-12,13)
    if(x+2>waterline(y,h,drop)) continue
    pebble(p,x,y,.5+(i%7)*.23,i%5)
  }
  // A small wrack line just above the reach of the wash.
  for(let i=0;i<9;i++) {
    const y=28+i*1.6,x=dryLine(y,h)-2+Math.sin(i)*1.5
    const d=i%2?1:-1
    line('#554135',x,y,x+d*2,y+1,.75)
    oval('#666032',x+d*2,y+1,1.5,.75)
    rect('#b6a252',x+d*2,y+.5,1,.5)
  }
  scallop(p,14,14,-1,true)
  scallop(p,20,47,1)
  if(h>48) tracks(p,h,drop,snow,dryLine,waterline)
  if(h>55) {
    driftwood(p,18,h-5,snow)
    scallop(p,48,h-6,-.5,true)
  }
  for(const [x,y,w,height] of [[4,4,24,17],[24,8,11,8],[30,21,12,8],[41,23,6,5],[5,41,17,11]])
    granite(p,x,y,w,height,x+height,snow,false,weather)
  for(let i=0;i<10;i++) pebble(p,r(8,38),r(19,28),r(3,9)/4,i%5)
  if(h>85) {
    granite(p,19,h*.68,18,14,875,snow,false,weather)
    scallop(p,39,h*.75,-1)
    if(h>120) {
      driftwood(p,6,h*.5,snow)
      scallop(p,30,h*.41,.5,true)
    }
  }
  granite(p,3,h+4,17,11,218,snow,false,weather)
}

// A gust only repaints the tufts, leaving the same shells and stones in place.
const dunes=layer(0,-24,80,(p,season,bend,snow)=>{
  for(const [x,y,h] of [[5,-8,8],[11,4,12],[23,7,6],[3,36,9],[9,42,15],[15,43,9]])
    marram(p,x,y,h,x*36,snow,season,bend)
  for(const [x,y] of [[16,6],[6,42]]) thrift(p,x,y,bend*(1-snow),snow,season)
})

const tuft=(height,seed)=>layer(-18,-24,28,(p,season,bend,snow)=>{
  marram(p,0,0,height,seed,snow,season,bend)
})
const tallTuft=tuft(19,971),edgeGrass=tuft(12,517),headGrass=tuft(11,471)

let bank,bankKey
export function beach(p,h,horizon,snow,c,sea,stone) {
  const y=horizon+63,height=h-y,drop=c.date.drop
  const film=Math.round(32*moisture(c).film)/32
  const weather={...stone,film:Math.max(film,stone?.film??0),dx:stone?.dx(25)}
  const key=[height,!!p.fine,drop,snow,weather.film,weather.rime,weather.dx,weather.dy,weather.shade].join()
  if(bankKey!==key) {
    bank=landscapeBuffer(bank,112,height+24,p.fine)
    bank.ctx.save()
    bank.ctx.translate(0,24)
    sand(bank,height,drop,snow,weather)
    bank.ctx.restore()
    bankKey=key
  }
  const {ctx,rect}=p
  ctx.save()
  const force=.7*sea.surf+.3*sea.wind
  const drift=sprayDrift(c,.8,sea.drift)
  ctx.globalAlpha=sea.foam*(.48+.52*sea.energy)
  for(let i=-12;i<height;i++) {
    const x=waterline(i,height,drop)
    const phase=i*.3+c.time*1.4+drift*.7
    const pulse=Math.sin(i*.17-c.time*1.6)
    const surge=(1+Math.sin(phase)*.34+Math.sin(i*.65-c.time)*.16+pulse*.5)*.5
    const swash=.9+force+surge*(1.9*sea.energy+3*force)
    rect('#58a3a882',x-1,y+i,swash+3,1)
    rect('#abd5ca88',x-1,y+i,swash+1,1)
    if(pulse>-.2-force) rect('#eafcebbb',x+swash-1,y+i,1.5+pulse+force,1)
    if(Math.sin(phase*2)>.15) rect('#badddbaa',x+swash+1.75,y+i,1+pulse,.75)
    if(Math.cos(i*4+phase)>.3) rect('#e5f7dfb3',x+.25,y+i,1.25,.5)
    if(p.fine) {
      const tip=x+swash+1.5
      p.fine.rect('#2861818a',tip+1.5,y+i,1+pulse,.5)
      p.fine.rect('#aedfd698',tip+3.5+pulse,y+i+.5,.5+surge,.25)
      p.fine.rect('#d3f7e892',x+swash*.46,y+i+.5,.5,.5)
    }
  }
  ctx.restore()
  ctx.drawImage(bank.canvas,0,y-24,112,height+24)
  const season=c.date.season??0,bend=Math.round(3*plantWind(c))
  dunes(p,0,y,48,season,bend,snow)
  if(height>85) tallTuft(p,12,y+height*.68,36,season,bend,snow)
  edgeGrass(p,7,h-1,36,season,bend,snow)
  // A thin advancing film runs over the wet margin, clear of the dry dune.
  ctx.save()
  ctx.globalAlpha=sea.foam*(.2+.65*force)
  for(let i=-12;i<height;i++) {
    const x=waterline(i,height,drop)
    const reach=Math.min(x-dryLine(i,height),(.6+2.2*force)*(.5+.5*Math.sin(i*.17-c.time*1.6)))
    if(p.fine) {
      const pulse=Math.sin(i*.72+c.time*1.6)
      const lip=x-reach
      p.fine.rect('#faffec',lip,y+i,.75+reach,1)
      p.fine.rect('#92decf',x+1,y+i,1+pulse,.5)
      p.fine.rect('#81a3948c',lip-.5,y+i+.5,.5+reach*.4,.5)
      p.fine.rect('#ffffeca6',lip+reach*.25,y+i-.25,.75,.25)
      if(pulse>.2) {
        p.fine.rect('#fffae7',lip-.75,y+i,.5,.5)
        p.fine.rect('#e5fff7',x+2+pulse,y+i-.5,.75,.25)
      }
    }
    if(reach>.35) rect('#c1f3ebaa',x-reach,y+i,reach+.5,1)
  }
  ctx.restore()
}

// Keep the third capstone level with the keeper's seat and the lower
// ledge under his boots. The rest of the wall slopes towards the bank.
function seatStone(p,x,y,snow) {
  const {poly,line,rect}=p
  granite(p,x-10,y+4,9,5,71,snow)
  poly(ink,x-6,y+4,x-5,y-6,x+8,y-6,x+12,y-2,x+10,y+3,x-4,y+5)
  poly('#575665',x-5,y+3,x-4,y-5,x+7,y-5,x+10,y-2,x+8,y+2,x-3,y+4)
  poly(snowTint('#998980','#d2e0eb',snow),x-5,y-2,x-4,y-6,x+7,y-6,x+10,y-3,x+1,y-2)
  const edge=snowTint('#d9b685','#f4f9ff',snow)
  line(edge,x-4,y-6,x+7,y-6,.75)
  line(edge,x-15,y-1,x-6,y-1,.75)
  line('#242c3e',x+5,y-3,x+1,y+3,.75)
  line('#b7a593',x+4,y-3,x+1,y+1,.5)
  if(p.fine) {
    strata(p.fine,x-4,y-5.5,x+6,y-5.5,-1,3,517)
    strata(p.fine,x-4,y-2,x+7,y-2.5,-1,5,518)
  }
  const r=random(311)
  for(let i=0;i<23;i++)
    rect(i%3?'#131a307a':'#d7c4a865',x+r(-4,7),y+r(-5,2),r(2,7)/4,.5)
}

const wall=layer(-22,-25,70,(p,count,stage,snow,drop,film,rime,dx,dy,shade)=>{
  const {ctx,oval,rect}=p,r=random(174)
  const weather={film,rime,dx,dy,shade}
  const start=Math.max(0,Math.ceil(count*(4-stage)*.36))
  const row=i=>Math.round(i/count*22)
  for(let i=start;i<=count;i++) {
    const x=i*14,y=row(i)
    oval('#101f34a6',x,y+5+drop*.6,16,4)
    if(stage>=3) {
      // Expose the foot of the same stones as the water recedes.
      ctx.save()
      ctx.beginPath()
      ctx.rect(x-18,y-5,36,12+drop*.6)
      ctx.clip()
      granite(p,x-2,y+11,12,12,64+i,0,true)
      ctx.restore()
    }
  }
  for(let i=start;i<=count;i++) {
    const x=i*14,y=row(i)
    const height=i===0?10:i<=6?9+i*7%4:r(8,15)
    granite(p,x,y+1,r(10,15),height,161+i,snow,false,weather)
    if(stage>=3) {
      granite(p,x-r(2,7),y+r(4,6),r(7,11),r(5,9),8+i,0,true)
      if(i%3!==1) granite(p,x+2,y+6,4,4,98+i,0,true)
      // Salt marks the old high-water edge as the lower face dries.
      if(drop>1) {
        ctx.save()
        ctx.globalAlpha=(drop-1)*.13*(1-.85*film)
        rect('#c4cfb9',x-6,y+4,3,.75)
        rect('#a5bcb9',x-2,y+4.5,2,.5)
        ctx.restore()
      }
      if(i%4===1 || i%4===2) for(let j=0;j<12;j++) {
        const a=x-5+r(0,15)/4,b=y+r(1,14)/4
        rect('#294536',a,b,1.25,2)
        rect(j%2?'#7b8940':'#536438',a,b,1,.75)
      }
    }
  }
  if(stage>=4) {
    const tideRock=random(459)
    for(let i=1;i<count;i+=4) {
      const top=i===5?9:tideRock(5,7)
      capstone(p,i*14,row(i)-top,9,snow,i)
    }
    if(count>=11) chain(p,102,row(7)-10,row(10)-10,snow)
    for(let i=0;i<count;i++) {
      if(tideRock(0,4)>0) rockLife(p,i*14+tideRock(-7,1),row(i)+tideRock(0,3),i)
    }
  }
  if(stage===5) {
    seatStone(p,28,row(2)-5,snow)
    marker(p,snow)
  }
})

const head=layer(-70,-39,45,(p,snow,film,rime,dx,dy,shade)=>{
  const weather={film,rime,dx,dy,shade}
  granite(p,-44,0,18,11,190,snow,false,weather)
  granite(p,-9,2,37,29,387,snow,false,weather)
  granite(p,-26,1,13,9,621,snow,false,weather)
})

export function shoreRocks(p,w,h,snow,c,stone) {
  head(p,w,h,70,snow,stone.film,stone.rime,stone.dx(w-22),stone.dy,stone.shade)
  headGrass(p,w-7,h-19,36,c.date.season,Math.round(3*plantWind(c)),snow)
}

function sandpiper(p,x,y,nod,tuck,fluff) {
  const {rect,line,oval,poly}=p
  oval('#1d20338c',x,y,4.5,.75)
  for(const a of [-1,1]) {
    const foot=y-(a===1?4*tuck:0)
    line('#492e29',x+a,y-4,x+a-.5,foot,.75)
    line('#e4aa64',x+a,y-3,x+a-.5,foot,.5)
    rect('#96704f',x+a-1.5,foot,1.5,.5)
  }
  oval(ink,x,y-5,4.5+fluff,2.75+fluff)
  oval('#e0d1b4',x,y-5,4+fluff,2.25+fluff)
  oval('#fff1cd',x-1,y-4,2.75,1.25)
  poly('#463c40',x-3,y-7,x+2,y-8,x+6,y-5,x+1,y-4)
  oval('#96735a',x+.5,y-6,3,1.25)
  for(let i=0;i<3;i++) line('#cea576',x-1+i,y-7,x+i,y-6,.5)
  const a=x-3-nod*.5,b=y-8+nod
  oval('#493d3e',a,b,2.25,2)
  oval('#eee1c0',a,b+.5,2,1.75)
  oval('#9f8262',a,b-.75,1.5,.75)
  rect(ink,a-1.25,b-.25,1,1)
  line(ink,a-2,b+.5,a-6,b+1+nod*.75,.75)
  if(p.fine) {
    line('#fff0ce',a-1.75,b-.5,a+.5,b-.75,.5)
    line('#493b3b',a-.5,b,a+1.25,b-.25,.5)
    rect('#fff8d8',a-1,b-.25,.25,.25)
    line('#ac7e54',a-2,b+.5,a-4,b+.75+nod*.5,.25)
    for(let i=0;i<4;i++) {
      const u=x+i-1,v=y-5+(i%2)*.5
      line('#4f4141',u,v-.75,u+.5,v,.5)
      rect('#f6d69d',u+.25,v+.25,.5,.25)
    }
    line('#e9c590',x+3,y-5.5,x+5,y-5,.25)
    for(let i=0;i<4;i++) {
      line('#59454a',x-1+i,y-6.75,x+i,y-6,.25)
      rect('#f6dcad',x-1+i,y-6.5,.5,.25)
    }
    line('#987c62',a-2,b+1.25,a-.75,b+1.5,.25)
  }
}

function pool(p,x,y) {
  const {poly,line}=p
  poly('#141c2b',x-13,y,x-9,y-3,x+1,y-4,x+10,y-3,x+12,y+1,x+5,y+4,x-7,y+3)
  poly('#245361',x-12,y,x-8,y-2,x+4,y-3,x+10,y-1,x+9,y+2,x+3,y+3,x-7,y+2)
  poly('#387c82',x-10,y,x-3,y-2,x+5,y-1,x+10,y+1,x+3,y+2,x-7,y+2)
  poly('#60a29b',x-8,y,x-2,y-1,x+4,y+1,x-4,y+2)
  line('#a0d4c2',x-8,y+1,x-4,y+2,.5)
  if(p.fine) {
    line('#698481',x-11,y-1,x-9,y-3,.5)
    line('#bfbc99',x-9,y-3,x-3,y-3.5,.5)
    line('#4ebcb3',x-8,y+1,x-4,y+.75,.5)
    line('#a2efd4',x-6,y+1.5,x-2,y+2,.25)
    line('#63cabe',x+5,y+2,x+9,y+1,.5)
    for(const [a,b] of [[-8,-1],[-5,1.5],[7,-.5],[5,2],[-7,-1.5]]) {
      p.oval('#18414f',x+a,y+b,.75,.5)
      p.rect('#8bd3b3',x+a-.5,y+b-.5,.75,.25)
    }
  }
  granite(p,x-11,y+3,4,4,424,0,true)
  granite(p,x+10,y+3,5,4,528,0,true)
  granite(p,x-3,y+6,6,4,838,0,true)
}

// The reflection moves within the exposed lip of the basin.
function poolLight({rect},x,y,t,sea) {
  const ripple=.24+.62*sea.wind+.36*sea.surf
  for(let i=0;i<5;i++) {
    const a=x+2+Math.sin(t*2+i)*ripple,w=4-i*.5
    rect(i===1?'#bb6447':'#eadac0',a-w/2,y-2+i,w,.85)
    if(i===3) rect('#3c424e',a-2,y+1,4,.5)
    if(i===4) rect('#793d38',a-1,y+2,2,.75)
  }
  rect('#d9f4d7',x-6+Math.sin(t),y-.5,3,.5)
  rect('#b9e6d9',x+3+Math.cos(t),y+1,4,.5)
}

// The shrimp crosses the inverted tower within the little pool. Its
// swimming cycle is independent of the keeper's observation timer.
function shrimp(p,x,y,t) {
  const {rect,line,oval}=p.fine??p
  const phase=t*.78,dir=Math.cos(phase)>=0?1:-1
  const u=x+5*Math.sin(phase),v=y+.56*Math.sin(phase*2)
  const tail=v+.55*Math.sin(t*7)
  line('#6c3935',u-2*dir,tail,u+dir,v,1.5)
  line('#ffa671',u-2*dir,tail,u+dir,v,.85)
  oval('#ffc792',u+dir,v,.9,.8)
  rect('#372834',u+dir,v-.25,.5,.5)
  line('#f5cd9b',u+dir,v-.5,u+dir*3.5,v-1.25,.4)
  line('#ffdfaa',u+dir,v,u+dir*3,v+.5,.4)
  for(const d of [-1,1]) line('#ec845b',u-2*dir,tail,u-3*dir,tail+d*.65,.6)
  if(p.fine) {
    for(let i=-1;i<=1;i++) {
      line('#ffc792',u+i,v+.5,u+i-.5*dir,v+1.25,.25)
      rect('#ac553e',u+i*dir,v+(tail-v)*(1-i)/3,.25,.75)
    }
    rect('#fff4cd',u+dir-.25,v-.5,.25,.25)
    line('#ffcc8f',u-dir,tail,u-dir*2,tail-.25,.25)
  }
}

export function breakwater(p,w,{tip,base,count},stage,snow,c,sea,source,horizon,stone) {
  if(stage<5) {
    if(p.fine) {
      upright(p.fine,tip,base,17)
      upright(p.fine,w-16,base+17,18)
      cord(p.fine,tip,base-14,w-16,base+2)
    } else {
      post(p,tip,base,17)
      post(p,w-16,base+17,18)
      p.line('#ffe09c',tip,base-14,w-16,base+2)
    }
    boards(p,w-36,base+12,21)
  }
  if(stage===1) return
  const {time,date}=c
  const film=Math.max(stone?.film??0,Math.round(8*sea.surf*sea.wind*(1-snow))/8)
  wall(p,tip,base,w-tip+22,count,stage,snow,date.drop,film,stone?.rime,stone?.dx(tip),stone?.dy,stone?.shade)
  if(stage>=4) {
    p.ctx.save()
    const force=.75*sea.surf+.25*sea.wind
    p.ctx.globalAlpha=sea.foam*(.38+.62*sea.energy)
    for(let i=0;i<count*3;i++) {
      const u=i/(count*3)
      const phase=time*1.6+i*1.8
      const x=tip-13+i*14/3+Math.sin(phase)*(sea.energy+2*force)
      const y=base+8+date.drop*.6+22*u+Math.cos(phase)*(.65*sea.energy+1.6*force)
      p.rect('#69a5ab93',x,y,2+i%5+3*force,.75)
      if(Math.sin(phase)>.5-force) p.rect('#d1f1e0cf',x+1,y-1,1+i%4+force,.5)
      if(p.fine && i%3!==2) {
        const a=x+Math.sin(phase),b=y-.5*Math.cos(phase)
        p.fine.line('#76c5c6a8',a-2,b-.75,a+1,b,.5)
        p.fine.rect('#b7e3debf',a-.5,b-.75,1.5,.5)
        p.fine.rect('#d7fff1ba',a-2,b-1.25,.75,.25)
        p.fine.rect('#9bded9aa',a+1,b+1.25,2+i%4,.25)
      }
      // Only the exposed face throws spray. The lee stays in shelteredWater.
      if(force>.28 && i%2===0) {
        const age=(time*.83+i*.37)%1
        const lift=4*age*(1-age)*(force-.28)*(9+i%7)
        const drift=sprayDrift(c,age/.83,sea.drift)
        p.rect('#e5fff7bd',x+age*drift*9,y-lift,1.5,.75)
        if(p.fine) p.fine.rect('#b7e9efad',x+age*drift*12+1,y-lift*1.18,.75,.5)
      }
    }
    p.ctx.restore()
  }
  if(stage!==5) return
  if(date.tide===0) {
    const {shelter}=birdWind(c)
    const fluff=Math.max(shelter,snow,c.frost??0,date.season===3?.6:0)
    const active=(c.sky?.daylight??1)*(1-.8*fluff)
    for(const i of [4,5,6]) {
      const y=base+Math.round(i/count*22)-8-i*7%4
      const x=tip+i*14+(5-i)*3.5*fluff
      const beat=Math.sin(time*.49-(i-4)*.68)
      const tuck=c.motion?Math.max(0,Math.min(1,(beat+.8-.8*active)*4)):Number(i!==5)
      const nod=active*2*Math.max(0,Math.sin(time*2+i))**4+(1-active)*1.25
      sandpiper(p,x,y,nod,tuck,fluff)
    }
  }
  // The stones stay damp on either side of low water. Only expose the
  // basin during the same watch in which the shrimp can be seen.
  const x=tip+53,y=base+Math.round(88/count)-4
  const level=tideDrop(date.hours)
  const rim=Math.max(moisture(c).film,Math.min(1,Math.max(0,(level-3)/2)))
  p.ctx.save()
  p.ctx.globalAlpha=.52*rim
  p.oval('#193746',x,y,13,4)
  if(date.tide===2) {
    const reveal=.35+.65*Math.min(1,Math.max(0,(level-tideDrop(7))/.6))
    p.ctx.globalAlpha=reveal
    pool(p,x,y)
    p.ctx.globalAlpha=reveal*sea.foam*(1-.45*sea.wind)*(1-.48*c.fog)
    poolLight(p,x,y,time,sea)
    // The stone and paint still reflect when the lamp is out. Only the
    // passing shaft puts a moving gold line across the water.
    const shine=distantReflection(c.light,x-source.x,y-horizon,source.depth,source.scale)
    if(shine) {
      p.ctx.globalAlpha=reveal*shine*(1-.48*c.fog)*(1-.4*sea.wind)
      const pen=p.fine??p
      for(let i=0;i<3;i++) {
        const a=x-5+c.light.dx*9+Math.sin(2*time+i)*1.5
        pen.rect(i===1?'#fff3ac':'#fdb957b3',a+i,y-1+i,8-2*i,.75)
      }
    }
    p.ctx.globalAlpha=reveal*(.78+.22*sea.foam)
    shrimp(p,x,y,c.motion?time:0)
    rainRing(p,c,x,y,8,reveal)
  }
  p.ctx.restore()
}
