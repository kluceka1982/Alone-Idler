import { lightOn } from '../game/lights.js'
import { strata } from './ground.js'
import { fallenLeaf, flowerHead, leafBlade } from './foliage.js'
import { clearBehind, quarterGrid, random, surface } from './pixels.js'
import { star, starField } from './coast.js'
import { nearMoon, sealRockX } from './anchors.js'
import { sideWind, sprayDrift, wrap } from './wind.js'
import { moisture } from './moisture.js'
import { insectWind } from './wildlife.js'
import { seaState } from './sea.js'
import { tideDrop } from '../game/calendar.js'
import { snowTint } from './winter.js'

// Keep a clean copy of the cliffs. Hot air refracts only a few rows above
// the waterline and leaves a warm, still veil with movement disabled.
export function summerCoast(layer,source,width,horizon,scale=1) {
  const p=surface(width*scale,source.canvas.height)
  const coast=layer(p,0,horizon-50)
  const veil=p.gradient(11*scale,55*scale,[[0,'#ffecac00'],[0.78,'#fff2bcac'],[1,'#ffdf8200']])
  let lastHeat,lastPhase
  return ({time,motion,seasonal:{heat}})=>{
    const level=Math.round(heat*32)
    const phase=motion && level>5?Math.floor(time*9):-1
    if(level===lastHeat && phase===lastPhase) return
    lastHeat=level
    lastPhase=phase
    p.ctx.clearRect(0,0,width*scale,56*scale)
    p.ctx.drawImage(source.canvas,0,0)
    if(level) {
      p.ctx.globalAlpha=level/32
      if(phase>=0) for(let y=16;y<50;y+=2/scale) {
        const dx=Math.round(2*scale*Math.sin(y*0.8+phase*0.47)*Math.sin(y*0.24-phase*0.17))
        p.ctx.drawImage(source.canvas,0,y*scale,width*scale,2,dx,y*scale,width*scale,2)
      }
      p.rect(veil,0,11*scale,width*scale,44*scale)
      p.ctx.globalAlpha=1
    }
    coast.texture.source.update()
  }
}

const amber=['#cf5629','#e78a32','#bb4021','#eeab47']
const rose=['#fff2d6','#ffc4bf','#ffdfd3','#ffe8a3']

// Integrate only the part of the breeze since each fleck left its
// support. A turn of the vane cannot reverse its previous travel.
function drift(frame,age) {
  return age*sprayDrift(frame,age,sideWind(frame))
}

function pollenCloud(p,layout,frame,openBed) {
  const {time,particleStep=1,seasonal:{pollen}}=frame
  const {x,width}=layout.garden
  for(let i=0;i<18;i+=particleStep) {
    const bed=i%5<2
    if(bed && !openBed) continue
    const speed=.21+.025*(i%4)
    const u=(time*speed+i*.613)%1
    const age=u/speed
    const a=bed?x+width*((i*7%17)/20-.4):-96+i*7%32
    const b=bed?6+i%4:39-i%3
    const left=a+drift(frame,age)*14+Math.sin(i+time*1.6)*1.5
    const top=b-u*(11+i%8)+Math.sin(i*3+time)*1.5
    p.ctx.globalAlpha=pollen*Math.sin(Math.PI*u)*(.65+.2*Math.cos(i+time*2))
    const size=p.fine?(i%3?.5:.75):1
    p.rect(i%3?'#ffe792':'#fff9cb',left,top,size,size)
    if(p.fine) p.fine.rect('#ffffe9',left,top,.25,.25)
  }
}

function leafLight(frame,layout,x,y) {
  const {sky,fog=0,flash=0}=frame
  const day=sky.daylight*(.6+.4*(sky.direct??1))
  const moon=(sky.moonlight??0)*(sky.direct??1)
  let local=0
  if(layout && day<1) {
    const distance=Math.min(
      lightOn(frame.fixtureLights,'dock')?Math.hypot(x-layout.lampPost+13,y-54):Infinity,
      lightOn(frame.fixtureLights,'foot')?Math.hypot(x+19,y-60):Infinity,
      lightOn(frame.fixtureLights,'stairs')?Math.hypot(x-15,y-22):Infinity,
      lightOn(frame.fixtureLights,'porch')?Math.hypot(x-9,y+2):Infinity)
    local=Math.max(0,1-distance/36)*(1-day)
  }
  return Math.min(1,.17+.83*day+.35*moon+.58*local+.6*flash)*(1-fog*(layout ? .56 : .87))
}

function fallenPetals(p,layout,frame,water) {
  const rand=random(829)
  const {time,seasonStrength,seasonal}=frame
  const grip=Math.max(water.film,frame.rain??0)
  for(let i=0;i<21;i++) {
    const x=rand(layout.end+7,-30),y=rand(82,86)
    const u=(time*.19+rand(0,999)/1000)%1
    const stuck=Math.min(1,grip*rand(14,32)/10)
    const flight=drift(frame,u/.19)*(1-stuck)**2
    // Fixed resting places, with different petals left by each shower.
    const threshold=rand(0,90)/100+.25*Math.sin((frame.elapsed??0)*.009/1000+i*4)
    const deposited=Math.min(1,Math.max(0,(grip-Math.max(0,threshold))*3))
    const fade=Math.min(1,u*9,(1-u)*5)
    const amount=Math.max(deposited*(stuck+(1-stuck)*fade),seasonal.petals*fade*.7)
    const a=x+flight*6,b=y-Math.abs(flight)*2*Math.sin(Math.PI*u)
    if(!amount || a<layout.end || a>-22) continue
    p.ctx.globalAlpha=seasonStrength*amount*leafLight(frame,layout,a,b)
    if(p.fine) {
      fallenLeaf(p.fine,a,b,2.25,Math.sin(i)*.75,.9,rose[i%4],false)
      continue
    }
    p.rect(rose[i%4],a,b,2)
    p.rect('#be7977',a+1,b+1,1,p.fine?.5:1)
  }
}

// Petals stick to the wet planks. Leaves collect in the lee of the wall
// until a gust carries the top layer down the steps.
export function seasonalShore(p,{x,y,layout},frame,garden=false,openBed=garden) {
  const {time,date,seasonStrength,seasonal}=frame
  const {ctx,rect,oval,line}=p
  if(date.season===3 || !seasonStrength) return
  ctx.save()
  ctx.translate(x,y)
  const rand=random(829)
  if(seasonal?.pollen) pollenCloud(p,layout,frame,openBed)
  if(date.season===0) {
    fallenPetals(p,layout,frame,moisture(frame))
  } else if(date.season===1 && seasonal.heat && frame.wildlife?.forage) {
    const {drift,gust}=insectWind(frame)
    ctx.globalAlpha=seasonal.heat*frame.wildlife.forage
    for(let i=0;i<4;i++) {
      const {x:center,width}=layout.garden
      const sway=Math.sin(time*1.4+i*5)
      const a=(openBed?center+width*(.22*i-.33)+sway*5:-73+i*12+sway*9)+drift*4
      const b=(openBed?7:35)+gust*2+(3-2*gust)*Math.sin(time*2+i)
      rect('#30202b',a,b,3,2)
      rect('#ffbc31',a+1,b,1,2)
      oval('#fff3bc',a+1,b-1,1,Math.abs(Math.sin(time*22))+.25)
      if(openBed) {
        rect('#ffd855',a+2,b,1,1)
        line('#fff5cc',a+1,b-1,a-1,b-2,p.fine?.5:1)
      }
    }
  } else if(date.season===2) {
    const {damp,beads}=moisture(frame)
    const loose=(1-Math.max(damp,.65*beads,frame.rain??0))**2
    for(let i=0;i<28;i++) {
      const u=(time*.32+i*.17)%1
      const travel=i<10?drift(frame,u/.32)*loose:0
      const a=rand(-54,-24)+travel*21
      const b=rand(40,42)+Math.abs(travel)*(12*u-9*Math.sin(u*Math.PI))
      const fade=i<10?1-Math.min(1,loose*12)*(1-Math.min(1,u*8,(1-u)*6)):1
      ctx.globalAlpha=seasonStrength*leafLight(frame,layout,a,b)*fade
      if(p.fine) {
        fallenLeaf(p.fine,a,b,3,-1+Math.sin(i),1,amber[i%4],true)
        continue
      }
      line(amber[i%4],a,b,a+2,b-1,1.5)
      rect('#ffbc5f',a+1,b,2,p.fine?.5:1)
    }
  }
  ctx.restore()
}

// Tint opaque fur and whiskers together without showing the rock through them.
function sealBrush(q,shade) {
  const colours=new Map()
  function tint(c) {
    if(!colours.has(c)) colours.set(c,snowTint(c,'#152340',shade))
    return colours.get(c)
  }
  const stroke=paint=>(c,...points)=>paint(tint(c),...points)
  return {rect:stroke(q.rect),poly:stroke(q.poly),line:stroke(q.line),oval:stroke(q.oval)}
}

// The ledge stays fixed below the arch. Only the wet skirt follows the tide.
export function baskingSeal(p,world,frame) {
  const {hour,date,seasonal,time,motion,rain=0,fog=0}=frame
  const {ctx}=p,q=p.fine??p
  const sea=seaState(frame)
  const shade=Math.min(.76,1-sea.foam+.22*rain+.15*fog)
  const edge=snowTint('#ffcc8f','#708da9',Math.min(1,shade*1.6))
  const wave=motion?Math.sin(time*2.7)*(.3+sea.surf):0
  const water=Math.round(tideDrop(date.hours)+wave)
  const unit=p.fine?.5:1
  ctx.save()
  ctx.translate(sealRockX(world.w,frame.shift.x),world.horizon+58+Math.round(frame.shift.y*.6))
  q.oval('#182940bb',0,water+1,16,2)
  q.poly('#172235',-15,water,-9,-5,6,-6,15,water)
  q.poly(snowTint('#626174','#263450',shade),-13,water,-9,-5,6,-6,0,-3)
  if(water>0) q.poly('#27374d',-15,water,-13,0,-5,1,8,0,15,water)
  q.line(edge,-9,-5,6,-6,unit)
  if(p.fine) {
    q.poly('#40455b',-13,0,-8,-3.5,-5,-3.75,-8,-1.5,-5,-1)
    q.poly('#31364c',-4,-1.5,2,-4.75,6,-5.5,9,-3.5,5,-4,2,-2)
    q.line(edge,-10,-4,-8.5,-5,.5)
    strata(q,-9,-4.75,6,-5.5,-2,4.75,267,true)
    for(const [a,b,w] of [[-10,-1,3],[-5,-1.75,1.5],[-2,-1,4],[5,-1.5,2.5]]) {
      q.line('#455871',a,b,a+w,b-.5,.5)
      q.rect('#89a1ae',a+.25,b-.25,.75,.25)
      q.line('#0c1c31',a+1,b+.5,a-1,b+1,.5)
    }
    if(water>1) {
      // The wet ledges emerge in order as the tide retreats. Never
      // stretch the grain or move a fracture with the waterline.
      for(const [x,y,w] of [[-11,.5,6],[-4,1,7],[5,.5,3],[-8,2.75,6],[1,3,8],[-12,4,4]]) {
        if(y+.75>water) continue
        q.poly('#131f34',x,y+.75,x+w,y,x+w-1,y+.75,x+1,y+1)
        q.line('#597383',x,y+.5,x+w*.68,y,.25)
        q.rect('#91b1b8',x+.5,y+.25,.5,.25)
      }
      for(const [x,w] of [[-11,4],[-3,2],[5,5]]) q.line('#4c7085',x,water-.5,x+w,water-.75,.25)
    }
  }
  ctx.save()
  ctx.globalAlpha*=sea.foam
  for(const [x,y,w] of [[-17,1,7],[-12,1.75,5],[5,2,9],[12,1,4],[-3,3,6]]) {
    q.rect('#6691a9',x,water+y,w,unit)
    q.rect(x< -5?edge:'#afd0df',x+1+wave,water+y,w*(.55+.4*sea.surf),unit)
  }
  ctx.restore()
  if(hour<18 || hour>=21 || date.day%2 || seasonal.crickets<.12) {
    ctx.restore()
    return
  }
  const u=(hour-18)*60
  const alpha=Math.min(1,u/8,(180-u)/8,(seasonal.crickets-.12)*4)
  const slide=motion?Math.max(0,(u-172)/8):0
  const dive=Math.min(1,slide*1.4)**2
  const alert=motion?Math.max(0,Math.sin(time*.23))**4:.8
  const lift=Math.min(1,alert+sea.wind*.55+Math.max(0,wave)*.36)*(1-Math.min(.95,rain*2))*(1-dive)
  const blink=motion && Math.abs(time%5.5-4.4)<.09+rain*.5
  ctx.save()
  ctx.globalAlpha*=alpha
  q.oval('#141e33',-1,-5.25,8*(1-dive),.75)
  if(slide) {
    ctx.beginPath()
    ctx.rect(-24,-18,42,18+water)
    ctx.clip()
    ctx.translate(-Math.round(5*dive),Math.round((14+water)*dive))
  }
  const brush=sealBrush(q,shade)
  if(p.fine) seal4(brush,lift,blink)
  else seal(brush,Math.round(2*lift),blink)
  ctx.restore()
  if(slide>.4) {
    const age=(slide-.4)/.6
    const drift=sprayDrift(frame,age*2,sea.drift)
    ctx.globalAlpha*=Math.min(1,alpha*3)*sea.foam
    for(const s of [-1,1]) {
      const x=-6+drift*age*6+s*(3+age*10)
      q.line('#dcf4ff',x,water,x-s*4,water+1+age*2,unit)
      q.rect('#91b9ce',x-s*6,water+2+age*3,4,unit)
    }
  }
  ctx.restore()
  return true
}

const ink='#1c2539', slate='#49536a', coat='#78869a', silver='#adb6bd', cream='#e9d8bd', sun='#ffcf91'

function seal({oval,poly,line,rect},lift,blink) {
  const y=-9-lift
  poly(ink,5,-8,12,-11,11,-8,13,-7,6,-6)
  line(slate,7,-8,11,-9)
  oval(ink,0,-9,8,3)
  oval(coat,0,-9,7,2)
  line(sun,-3,-12,2,-12)
  line(silver,-6,-8,4,-8)
  for(const x of [-2,1,4]) rect(slate,x,-10)
  oval(ink,-7,y,4,3)
  poly(coat,-6,y-2,-3,-11,-3,-8,-6,-7)
  oval(silver,-7,y,3,3)
  oval(cream,-9,y+1,2,1)
  poly(cream,-9,y+2,-7,y+1,-4,-7,-5,-6,-7,-6)
  rect(sun,-9,y-3,4)
  line(cream,-10,y+1,-13,y+2)
  line(cream,-10,y+1,-13,y)
  rect('#10192d',-11,y)
  rect('#10192d',-8,y,2)
  if(!blink) {
    rect('#10192d',-7,y-1)
    rect('#fff4d8',-8,y-1)
  }
  line(ink,-4,-8,-1,-5,2)
  line(slate,-4,-8,0,-5)
}

function seal4({poly,line,oval,rect},lift,blink) {
  // The rear flippers fan out just beyond the rock.
  poly(ink,5,-8.5,9,-8.75,12,-11,12.75,-11,12.5,-9.5,11,-7.75,
    13.75,-7,13.25,-6.25,11,-5.75,6,-6)
  poly(slate,8,-8,12.25,-10.75,11.75,-9.5,10,-7.75,13,-6.75,11,-6.5,8,-6.75)
  line(silver,9,-8.5,12,-10.75)
  line(coat,10,-7.5,12.75,-6.75)
  line(ink,10,-7.25,11.5,-6.5)
  line(coat,10.75,-8.5,12,-10)

  // The throat stretches as the seal looks up. Its weight stays on the rock.
  const y=-9.25-Math.round(10*lift)/4
  oval(ink,-7,y,3.75,3.5)
  poly(ink,-9,y+1,-5,y-2.75,-3,-12,0,-12.5,3,-12.25,5.5,-11.5,9.5,-8.5,
    10,-6.25,5,-5.5,-4,-5,-6.5,-5.25,-8,-6.5)
  poly(slate,-8.5,y+1,-6,y-2,-3,-11.5,0,-12,3,-11.75,5.5,-11,9.5,-8,
    9,-6.75,4,-6,-5.5,-5.5,-7.5,-6.75)
  poly(coat,-7,y,-5,y-2.5,-3,-11.5,1,-12,4,-11.5,6,-10.5,9,-8,
    5,-7.25,-5,-6.25)
  poly(silver,-8,y+1,-4,-9,1,-8,5,-7.75,8,-8,5,-6.75,1,-6.25,-5.5,-5.75,-7.5,-6.75)
  line('#c4c6c4',1.25,-7.5,3.75,-7.25,.5)
  line('#9ba8b5',4.5,-8,6,-8.25)
  line('#d9b393',-3,-11.5,-1,-12,.5)
  line(sun,-1,-12,2,-12,.5)
  line('#dcac87',2,-12,5,-11.25,.5)
  for(const [x,b,r] of [[-3,-10,.5],[-1.5,-10.75,.25],[-1,-9.25,.5],[.5,-10,.75],
    [2,-11,.25],[2.5,-9,.5],[4,-10,.5],[5.5,-8.75,.25],[1,-8.25,.25]]) {
    oval('#566279',x,b,r,r*.65)
    line('#a0a9af',x-r,b+r*.5,x,b+r*.75,.25)
  }

  oval(coat,-7,y,3.5,3.25)
  oval(silver,-7.75,y,2.75,3)
  poly(silver,-7,y+1,-5.5,y,-4.75,y+1.25,-3,-8,-5,-6.5,-7,-7)
  poly(cream,-9,y+1,-6.5,y+1,-4,-7.75,1,-6.75,-4,-6,-6.5,-6.25,-7.5,-7)

  // Near foreflipper, folded over the lip of the rock.
  poly(ink,-4.75,-8.25,-3,-8.75,-1.25,-8,.75,-5.5,1.5,-3.75,.5,-3.25,-1.75,-4,-4,-6)
  poly(slate,-4.5,-8.25,-3,-8.75,-1.5,-7.75,1,-4,-1.25,-4.5,-3.75,-6.5)
  line('#a2acb8',-4.25,-8.5,-2.75,-8.75)
  line(coat,-2.75,-8.75,-1.5,-7.75,.5)
  for(let i=0;i<3;i++) line('#30394f',-2+i*.5,-5.75-i*.25,-1+i*.75,-4.5)
  for(let i=0;i<3;i++) {
    line('#77869a',-3+i*.625,-7.75,-1+i*.75,-5,.25)
    line('#afb7bd',9.5+i*.5,-8,11.75,-10+i*.5,.25)
  }
  line('#c4bcb0',-6,y-2.5,-5,y-1.75,.5)
  line('#848391',-6.75,y+.75,-5.25,y+1.5,.5)
  for(let i=0;i<3;i++) line('#b6a393',-7+i*.75,y+2,-6+i*.75,-7.5,.25)

  line(sun,-9,y-2.75,-7.75,y-3.25,.5)
  line('#ffdca9',-7.75,y-3.25,-6.25,y-3.25,.5)
  oval('#827e80',-9.25,y+1.25,2.25,1.75)
  oval(cream,-9.25,y+1,2.25,1.75)
  oval('#fff0d2',-10,y+.75,1.5,1)
  oval('#131d30',-11,y-.25,1,.75)
  rect('#758294',-11.25,y-.25,.75)
  line(ink,-11,y+.25,-10.5,y+1.25)
  line(ink,-10.5,y+1.25,-9.75,y+1.25)
  rect(ink,-9.5,y+1,.5)
  if(blink) {
    line(ink,-8.5,y,-7,y,.5)
    rect(ink,-7,y-.25,.5)
  }
  else {
    oval('#51586a',-7.75,y-.5,1,1)
    oval('#10192b',-7.75,y-.5,.75,.75)
    rect('#fff8e4',-8.25,y-1,.5,.5)
  }
  for(const d of [-1,0,1]) {
    line('#ffebc5',-9.75,y+1.25+d*.5,-13.75,y+1.5+d*1.5)
    rect('#7e6a63',-9.25+d*.25,y+1.25+d*.5,.5)
  }
}

export function mothAt(frame) {
  const {hour,seasonal,motion,elapsed,rain,storm,thunderstorm,fog}=frame
  if(hour<18 || hour>=22 || seasonal.crickets<.12) return
  const t=motion?elapsed/1000%97:6
  if(t>17) return
  const fade=Math.max(0,1-t/4,(t-13)/4)
  const shelter=Math.min(1,Math.max(3*rain,4*storm,4*thunderstorm,fog*.8,insectWind(frame).gust))
  const flight=fade*(1-shelter)
  const wing=(flight?Math.sin(t*23):.6)*(1-shelter)-shelter
  return {flight,wing,look:1-fade,shelter}
}

export function drawMoth(p,{look,wing,shelter}) {
  const spread=4+2*wing
  p.ctx.globalAlpha=look
  p.glow(0,0,10-5*shelter,'#ffc16966')
  if(p.density===4 || p.fine) {
    const {poly,line,oval,rect}=p
    for(const s of [-1,1]) {
      const a=s*spread
      poly('#542231',0,-2,a,-5,a,1,a*.6,3.75,0,3)
      poly('#bc653d',0,-1,a*.9,-.75,a*.55,3.25,0,2.25)
      poly('#ffbf68',0,-2,a*.95,-4.5,a*.9,0,a*.6,1.5,s,.75)
      poly('#ffeca9',0,-2,a*.9,-4.25,a*.8,-2,a*.5,-.75)
      line('#af5637',s,-1,a*.8,-3,.5)
      line('#ffe598',s,.25,a*.55,2.75,.5)
      for(let i=0;i<4;i++) rect('#ffedb5',a*(.88-i*.08),-.25+i*.75,.5,.5)
      oval('#743335',a*.6,-1.5,.75,.875)
      oval('#ffeab2',a*.6,-1.75,.375,.5)
      line('#652338',0,-2,s*1.25,-4.75,.5)
      line('#fff0c1',s*1.25,-4.75,s*2,-5.25,.5)
    }
    oval('#431f2e',0,0,1,3.25)
    oval('#8e492f',0,-1.5,.75,1.5)
    for(let i=0;i<4;i++) line('#e7a65d',-.5,i*.75,.25,i*.75,.25)
    rect('#fff2c5',-.5,-2.5,.5,.75)
    return
  }
  for(const s of [-1,1]) {
    p.poly('#692e27',0,-2,s*spread,-5,s*spread,1,s*2,4,0,3)
    p.poly('#ffdd97',0,-2,s*spread,-4,s*(spread-1),1,s*2,3)
    p.rect('#ba6843',s*3,-2,1,2)
    p.line('#ffdfa1',0,-2,s*2,-5)
  }
  p.line('#2f1e28',0,-3,0,3,2)
}

// These small pockets of colour stay attached to the path, even in a gale.
function verge(p,season) {
  const rand=random(9817)
  for(const [x,y] of [[-80,43],[-45,42],[-24,41],[-53,64],[6,55],[49,29],[69,24],[55,52],[33,68]]) {
    for(let i=0;i<8;i++) {
      const a=x+rand(-7,7), b=y+rand(-2,1)
      if(season===0) {
        const top=b-rand(3,8)
        p.line('#749055',a,b,a+1,top)
        p.rect('#a4b960',a-1,b-2,2)
        p.rect('#be6460',a,top,3,2)
        p.rect(rose[i%4],a,top-1,3,2)
        p.rect('#ffc955',a+1,top)
      } else {
        p.rect('#6a3326',a,b-1,5,2)
        p.rect(amber[i%4],a+1,b-2,3,2)
        p.rect('#ffce72',a+1,b-2)
      }
    }
  }
}

function verge4(blooms,season) {
  const {rect,oval,line}=blooms
  const rand=random(9817)
  for(const [x,y] of [[-80,43],[-45,43],[-24,43],[-53,65],[3,56],[52,30],[75,24],[64,52],[40,68]]) {
    // Cushions of saxifrage root in the seams beside the outside rail.
    oval('#16262b',x,y,8.75,1.5)
    for(let i=-8;i<8;i++) {
      const b=y+Math.sin(i*1.6)*.75
      rect(i%3?'#344732':'#4b5536',x+i,b-1,1.75,2)
      line('#778241',x+i,b,x+i-.75,b-1.75,.5)
      rect('#9e9b52',x+i,b-.5,1,.5)
    }
    for(let i=0;i<10;i++) {
      const a=x+rand(-30,30)/4,b=y+rand(-6,3)/4
      if(season===0) {
        const u=a+rand(-6,4)/4,v=b-rand(3,8)
        line('#213927',a,b,u,v,.75)
        line('#88a14f',a,b,u,v)
        for(const s of [-1,1]) leafBlade(blooms,a,b,a+s*2,b-2.5,.75,'#466034','#acb761')
        flowerHead(blooms,u,v,season,rose[i%4],1.375)
      } else {
        const s=rand()?1:-1
        fallenLeaf(blooms,a-2,b-.75,4,s,1,amber[i%4],true)
      }
    }
  }
}

// Keep only the changing band. Clip the flowers and fallen leaves once,
// before fading them onto the stone at either resolution.
export function seasonalVerge(front,season,scale,layout) {
  if(season!==0 && season!==2) return null
  const left=-94*scale,top=10*scale,width=186*scale,height=64*scale
  const bare=surface(width,height),blooms=surface(width,height)
  bare.ctx.drawImage(front.canvas,(front.x??-layout.originX)*scale-left,(front.y??-layout.originY)*scale-top)
  blooms.ctx.translate(-left,-top)
  if(scale===4) verge4(quarterGrid(blooms),season)
  else verge(blooms,season)
  clearBehind(blooms,front.stairs,scale)
  clearBehind(blooms,front.gear,scale)
  let last=0
  return ({seasonStrength})=>{
    const level=Math.round(seasonStrength*64)/64
    if(level===last) return false
    last=level
    const {ctx}=front
    ctx.clearRect(left,top,width,height)
    ctx.drawImage(bare.canvas,left,top)
    ctx.globalAlpha=level
    ctx.drawImage(blooms.canvas,left,top)
    ctx.globalAlpha=1
    return true
  }
}

// Two depths of petals and curling leaves. Phase and speed are seeded
// independently of the density selected by the frame budget.
const flecks=Array.from({length:36},(_,i)=>{
  const rand=random(Math.imul(i+1,0x9e3779b1))
  return {x:rand(0,999)/1000,y:rand(0,999)/1000,speed:rand(8,19),phase:rand(0,62)/10}
})

export function driftLeaves(p,world,frame,near) {
  const {time,driftTime,seasonal:{petals,leaves},particleStep=1}=frame
  if(!petals && !leaves) return
  const start=near?world.x-(world.layout.compact?115:169):0
  const width=near?world.w-start:world.w
  const height=near?125:95
  const top=near?world.y-38:world.horizon-75
  const count=near?24:12
  const alpha=petals || Math.sqrt(leaves)
  p.ctx.save()
  for(let i=0;i<count;i+=particleStep) {
    const f=flecks[near?i:i+24]
    const spin=f.phase+time*(leaves?2.8:1.75)
    const u=wrap(f.x+driftTime*f.speed*(near?1.8:1)/width,1)
    const v=(f.y+time*f.speed*(leaves?1:0.6)/height)%1
    const x=start+width*u+Math.sin(spin)*5
    const y=top+height*v+Math.cos(spin)*4
    const tilt=Math.round(Math.cos(spin)*1.3)
    const color=(leaves?amber:rose)[f.speed%4]
    const light=leafLight(frame,near?world.layout:null,x-world.x,y-world.y)
    p.ctx.globalAlpha=alpha*light*Math.min(1,u*10,(1-u)*10,v*9,(1-v)*9)
    if(p.fine) {
      fallenLeaf(p.fine,x,y,near?3.75:2.25,-Math.cos(spin)*1.5,.25+.75*Math.abs(Math.sin(spin)),color,leaves)
      continue
    }
    p.rect(color,x,y,near?3:2)
    if(near) {
      p.rect(leaves?'#8f3920':'#e08a85',x+2,y+tilt,2)
      p.rect(leaves?'#ffd36a':'#fff8df',x+1,y-tilt,2)
    }
  }
  p.ctx.restore()
}

// Keep floating debris seaward of the outer piles. Incoming water carries
// it towards the pier, while the accumulated wind can push it either way.
export function floatingLeaves(p,world,frame) {
  const {date,time,driftTime,seasonStrength,particleStep=1,swell}=frame
  const autumn=date.season===2
  if((!autumn && date.season!==0) || !seasonStrength) return
  const {layout,x,y}=world
  const span=x+layout.end-8
  if(span<8) return
  const sea=seaState(frame)
  const tide=tideDrop(date.hours)
  const level=y+layout.waterline+date.drop
  const strength=seasonStrength*(1-.65*sea.surf)*(autumn ? .95 : .76)
  const {ctx,rect,line}=p
  ctx.save()
  for(let i=0;i<6;i+=particleStep) {
    const {phase,speed}=flecks[i]
    const u=wrap(.17*i+(driftTime*speed*.21+(3-tide)*4)/span,1)
    const wave=Math.sin(time*1.6+phase)
    const a=3+span*u
    const b=level+4+i*1.75+sea.energy*(wave*.8+(swell-.5)*2)+sea.surf*wave
    const w=autumn?3:2
    ctx.globalAlpha=strength*leafLight(frame,layout,a-x,b-y)*Math.min(1,u*9,(1-u)*9)
    rect('#183448',a,b+1,w+1,p.fine?.5:1)
    const colour=(autumn?amber:rose)[i%4]
    if(p.fine) fallenLeaf(p.fine,a,b,w,wave*.6,.68,colour,autumn)
    else line(colour,a,b,a+w,b+wave*.6)
    ctx.globalAlpha*=sea.foam*.68
    rect('#bbdfdb',a-1,b+1,2,p.fine?.5:1)
  }
  ctx.restore()
}

function branch4({poly,line,oval,rect},roll) {
  const a=-1+roll,b=-2-roll
  oval('#162132b5',0,1.25,16,1)
  poly('#231d2a',-12,a+2,-12,a-2,1,-3,6,-8,6,-6.5,10,-7.5,7,-5,5,-4,
    12,b-2,14,b-.5,12,b+1.5,3,.75)
  poly('#79402d',-12,a+1.5,-12,a-1.5,2,-2.75,6,-7.5,5,-5.75,9,-7,4,-4,
    3,-2,12,b-1.5,13,b,9,b+1)
  line('#c58a56',-11,a-1,2,-2.5,.75)
  line('#fed394',-10,a-1.25,-3,-2.5)
  line('#4a2925',-11,a+.75,1,-1,.5)
  line('#dfa66a',1.5,-2.5,5.75,-7.5,.5)
  line('#ffc483',4.5,-5,9,-7)
  line('#e1a468',4,-2,11,b-1.5,.5)
  line('#4b2829',5,-.75,10,b+.25,.5)
  oval('#301e22',-12,a,1.5,2)
  oval('#dfb17a',-12,a,1,1.5)
  oval('#98533b',-12,a,.5,1)
  rect('#ffe5a2',-12.5,a-.75,.5,1)
  for(const [x,y,w] of [[-17,1,9],[-6,.5,4],[4,1,9],[-4,3,12]]) {
    rect('#6995ae',x,y,w,.5)
    rect('#c4edf0',x+1,y-.25,w*.6)
    rect('#5c849a',x+w*.6,y+1,w*.5)
  }
}

export function driftwood(p,world,frame) {
  const {time,date,motion,swell,sky,seasonStrength}=frame
  if(date.season!==2) return
  // A branch comes in on the tide, then drifts out on the ebb. Its passage
  // uses the island clock, so resuming the game cannot reset it at the pier.
  const seconds=date.hours*60+120
  const phase=seconds%180/180
  if(phase>=0.55) return
  // The actual turn is halfway through the high/low observation window.
  // Each passage starts on a three-hour boundary and fades before the next.
  const rising=tideDrop(date.hours+.5)<tideDrop(date.hours-.5)
  const u=motion?phase/0.55:0.66
  const reach=world.x+world.layout.end+35
  const x=(rising?u:1-u)*(reach+16)-16
  const sea=seaState(frame)
  const lift=motion ? (swell-.5)*(sea.energy+sea.wind+sea.gale)+sea.surf*.8 : 0
  const y=world.y+world.layout.waterline+date.drop+9+Math.round(lift)
  const roll=motion ? Math.sin(time*1.6)*(.4*sea.energy+sea.surf+.55*sea.gale)+.45*sea.drift : 0
  p.ctx.save()
  p.ctx.translate(p.fine?Math.round(x*4)/4:Math.round(x),y)
  p.ctx.globalAlpha=seasonStrength*Math.min(1,phase*18,(0.55-phase)*18)*(0.6+0.4*sky.daylight)
  if(p.fine) branch4(p.fine,roll)
  else branch(p,Math.round(roll))
  p.ctx.restore()
}

function branch(p,roll) {
  p.oval('#162132',0,1,16,1)
  p.line('#301e22',-12,-2+roll,10,-3-roll,4)
  p.line('#986043',-11,-2+roll,10,-3-roll,2)
  p.line('#dfba82',-10,-2+roll,8,-3-roll)
  p.line('#523026',2,-2,6,-7,2)
  p.line('#cca272',2,-3,6,-7)
  p.line('#703e2d',5,-6,9,-7)
  p.rect('#efc787',-12,-1+roll,2)
  p.rect('#8ec4d6',-17,1,10)
  p.rect('#c1d9df',4,1,9)
  p.rect('#6995ae',-4,3,12)
}

export function nightStars(p,world,frame) {
  starField(p,world,frame)
  if(frame.seasonal.stars) seasonalLight(p,world,frame)
}

export function seasonalLight(p,{w,horizon},{seasonal:{heat,stars},sky,time,particleStep=1}) {
  if(!heat && !stars) return
  const rand=random(661+(stars?sky.starSeed??0:0))
  p.ctx.save()
  for(let i=0;i<w/4;i++) {
    const x=rand(0,w-1), row=rand(0,100)
    if(i%particleStep) continue
    const shine=0.55+0.45*Math.sin(i+time*(stars?0.65:2.6))
    if(stars) {
      p.ctx.globalAlpha=stars*shine*0.78
      const y=horizon*(0.1+row*0.006)
      if(nearMoon(sky,x,y)) continue
      if(p.fine) {
        star(p,x,y,'#d3f0ff',i%16===0,shine)
        continue
      }
      p.rect('#d3f0ff',x,y)
      if(i%16===0) {
        p.rect('#c4ddffaa',x-1,y,3)
        p.rect('#c4ddffaa',x,y-1,1,3)
      }
    } else {
      p.ctx.globalAlpha=heat*shine**3*0.8
      if(p.fine) {
        p.fine.rect('#fff4c4',x,horizon+2+row*.34,2+i%6,.5)
        p.fine.rect('#ffe8a6',x+2,horizon+2.75+row*.34,1+i%3)
        p.fine.rect('#fffad9',x+shine*2,horizon+1.5+row*.34,1.25,.25)
        p.fine.rect('#ffe49aaa',x+4,horizon+3.25+row*.34,1+shine*2,.25)
      } else p.rect('#fff4c4',x,horizon+2+row*0.34,2+i%6)
    }
  }
  p.ctx.restore()
}
