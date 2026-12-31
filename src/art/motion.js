import { lightOn } from '../game/lights.js'
import { strata } from './ground.js'
import { flowerHead, leafBlade, seedHead } from './foliage.js'
import { chimney, moonFraction, pierLedge } from './anchors.js'
import { seaState, waterLight } from './sea.js'
import { clearBehind, quarterGrid, random, surface, weatherSurface } from './pixels.js'
import { beamAxis, reflectedLight, waveScale } from './perspective.js'
import { impactStrength, outcrop, spray, wetShore } from './squall.js'
import { lowerSteps, walls4 } from './terrain4.js'
import { lensFlare, pool, prismBands, shadowAt } from './lighting.js'
import { plantWind, smokeAir, smokeWind, sprayDrift } from './wind.js'
import { snowTint } from './winter.js'
import { moisture } from './moisture.js'
import { tideDrop } from '../game/calendar.js'
import { fly } from './gullPlumage.js'

export function beam(scale=1) {
  const length = 320
  const p = scale===4?weatherSurface(length,128):surface(length,128)
  const gradient = p.ctx.createLinearGradient(0,0,length,0)
  gradient.addColorStop(0, '#fff2bff5')
  gradient.addColorStop(0.27, '#ffb75a94')
  gradient.addColorStop(0.62, '#f090482c')
  gradient.addColorStop(1, '#efae6200')
  p.poly(gradient,0,59,length,1,length,127,0,69)
  p.poly(gradient,0,61,length,27,length,101,0,67)
  p.poly(gradient,0,62,length,48,length,80,0,66)
  // Broken shafts in the mist, with the brightest strip close to the lens.
  const rand=random(725)
  for(let i=0;i<25;i++) {
    const y=rand(7,119)
    const width=rand(1,4)
    p.poly(gradient,0,64,length,y,length,y+width)
    if(scale===4) p.poly(gradient,0,64,length,y+.25,length,y+.75)
  }
  for(let x=14;x<length;x++) {
    const spread=4+Math.floor(x*0.18)
    for(let y=64-spread;y<64+spread;y++) {
      if((x+y)%2 || rand(0,16)>5) continue
      p.ctx.globalAlpha=Math.sin(x*Math.PI/length)*0.21
      const color=rand()?'#ffd18d':'#563f34'
      if(p.fine) {
        p.fine.rect(color,x,y,.75,.5)
        p.fine.rect(color,x+.75,y+.5,.5,.25)
      } else p.rect(color,x,y)
    }
  }
  p.ctx.globalAlpha=1
  if(p.fine) prismBands(p.fine,0,64,length,0,5,63)
  return p
}

// A curling lip, a dark trough and a fringe of spray. Reuse the same small
// silhouettes at different depths instead of drawing each foam pixel per tick.
function breaker(rand) {
  const p=surface(94,24)
  const peak=rand(32,64)
  for(let x=0;x<94;x++) {
    const fall=Math.exp(-Math.abs(x-peak)/16)
    const y=15-Math.round(10*fall+1.3*Math.sin(x/6)+rand(-1,1)*0.6)
    const h=rand(0,2)+Math.round(fall*5)
    p.ctx.globalAlpha=Math.min(1,x/15,(94-x)/15)
    p.rect('#0a1c2ad9',x,y,1,5+h)
    p.rect('#254658',x,y,1,h)
    if(h>1) p.rect('#6591a6',x,y,1,Math.ceil(h/2))
    if(h>2 || rand()) p.rect('#d2e6ef',x,y,1,rand(1,2))
    if(h>3) p.rect('#bcd5e0',x,y-rand(1,4))
    if(rand()) p.rect('#769cb866',x,y+rand(4,8),2)
  }
  return {canvas:p.canvas,peak}
}

// Six small, reusable crests share their peak with the original waves.
// The lip breaks to windward and leaves strings of bubbles on the face.
function breaker4(peak) {
  const {ctx,rect,line,canvas}=quarterGrid(surface(94*4,24*4))
  const rand=random(824+peak),bubbles=random(1737+peak)
  let noise=0
  for(let x=0;x<94;x+=.25) {
    const fall=Math.exp(-Math.abs(x-peak)/(x<peak?19:12))
    noise=.76*noise+rand(-4,4)*.06
    const y=15-10*fall-1.3*Math.sin(x/6)+.42*Math.sin(x*1.32)+noise+.58*Math.sin(x*.43+peak)
    const h=1+fall*6
    ctx.globalAlpha=Math.min(1,x/15,(94-x)/15)
    rect('#061c30b0',x,y,.25,h+4)
    const wash=.5+.5*Math.sin(.53*x+1.8*Math.sin(.22*x))
    const curl=wash*fall
    rect('#103952',x,y,.25,h+1.5)
    rect('#185772',x,y,.25,h*(.78+.22*wash))
    rect('#258993',x,y,.25,h*(.51+.24*curl))
    rect('#65bcc2',x,y,.25,h*(.27+.25*curl))
    rect('#5086a293',x,y+h+1,.25,.5+wash)
    if(bubbles(0,4)===0) {
      const end=x-1.5*fall
      line('#95e0dc94',x,y+.5,end,y+h*.63)
      line('#386a877d',end,y+h*.8,end-1.5,y+h+1)
    }
    const foam=(1+Math.sin(x*.75)+fall*3)*.42
    if(foam>.45) {
      rect('#bce4ea',x,y-.25,.25,foam)
      rect('#f1fcff',x,y-.25,.25,.5)
      if(curl>.2) {
        const lace=y+foam+curl*(1.3+Math.sin(2.4*x))
        rect('#c2f3efb3',x,lace,.25,.5)
        if(bubbles(0,2)===0) rect('#e6ffff',x,lace+.75,.5,.25)
      }
    }
    if(!rand(0,6)) {
      line('#9edee58a',x,y+.25,x-2*fall,y+h*.75,.25)
      rect('#85b7d566',x-1,y+h+2,rand(3,14)/4,.25)
    }
    if(fall>.2 && !rand(0,3)) {
      const lift=fall*rand(2,17)/4
      rect('#eafaff',x+lift*.6,y-lift,.5,.5)
      rect('#c4ecffad',x+lift,y-lift-.75,.5,.25)
    }
  }
  return canvas
}

// Short breakers by the cliffs, long offshore swells, sheltered shallows
// and a cross-current at the arch. The weather still drives all four views.
const seas={
  north:{seed:731, span:.76, spacing:.78, steepness:1.36, speed:1.21, drift:-.26},
  east: {seed:1543,span:1.34,spacing:1.32,steepness:.83,  speed:.74,  drift:.08},
  south:{seed:2081,span:.88, spacing:1.15,steepness:.48,  speed:.88,  drift:.16},
  west: {seed:3917,span:1.08,spacing:.96, steepness:1.1,  speed:1.04, drift:.44},
}

export function createWaves(w, depth, centre, direction, crests) {
  const {seed=253,span=1,spacing=1,steepness=1,speed=1,drift=.19}=seas[direction]??{}
  const rand = random(seed)
  const ripples=Array.from({ length: Math.ceil(w*depth/72) }, () => ({
    phase: rand(0,999)/1000,
    speed: rand(12,24)/100*speed,
    start: rand(2,depth),
    offset: rand(0,w) - centre,
    size: rand(2,7)*span,
  }))
  crests??=Array.from({length:6},()=>breaker(rand))
  const swells=[]
  for(let row=10*spacing;row<depth;) {
    const gap=Math.min(24,7+row/6)*spacing
    const spanAtDepth=Math.round(Math.min(130,24+row*0.9)*span)
    for(let x=rand(-spanAtDepth,0);x<w+(drift<0?spanAtDepth:0);) {
      const width=direction?Math.round(spanAtDepth*rand(82,118)/100):spanAtDepth
      // Stagger neighbouring crests, with a stronger slant in the west.
      const slope=direction==='west'?.75*((x+width/2)/w-.5):0
      const stagger=direction?gap*(slope+rand(-30,30)/100):0
      swells.push({row:row+stagger,width,x,crest:crests[rand(0,5)],phase:rand(0,99)/100})
      x+=width
    }
    row+=gap
  }
  return {ripples,swells,crests,seed,steepness,speed,drift}
}

function waves(p, world, frame, sea, shore) {
  const {time:t, light, sky, shift, particleStep:step=1, flash, boltX}=frame
  const {wind,gale,foam,energy}=sea
  const blow=sprayDrift(frame,.75,sea.drift)
  const lamp=shore && !frame.openSea && lightOn(frame.fixtureLights,'end') ? world.layout.endLamp : null
  const { w, h, x, horizon, windowBounds } = world
  const depth = h-horizon
  const reflection = w * sky.sunX
  const moonlight = sky.moonlight*sky.direct, sunlight = sky.sunAlpha*sky.direct
  // The moving pool also catches low mist above the illuminated water.
  if(light.power) {
    p.ctx.save()
    p.ctx.scale(1,0.28)
    for(let i=1;i<=9;i++) {
      const {offset,row}=beamAxis(light,i*34)
      if(row<1 || row>depth || x+offset<-40 || x+offset>w+40) continue
      p.ctx.globalAlpha=light.exposure*light.power*sky.mist*(1-i/12)
      p.glow(x+offset,(horizon+row-3)/0.28,30+i*3,'#ffb46566')
    }
    p.ctx.restore()
  }
  const {swells,ripples,steepness=1,speed=1,drift=.19}=frame.waves??world.waves
  const n=p.fine?4:1
  for (const {row,width,x:left,crest,phase} of swells) {
    const age=(phase+t*speed*(0.14+row*0.00036))%1
    const lift=Math.sin(age*Math.PI)
    const top=horizon+row+age*row*0.13+phase*6+shift.y
    const height=Math.round(n*width*steepness*(.13*energy+.12*wind+.21*gale)*lift)/n+2
    const a=left+Math.round(n*(age*width*(drift+.32*blow)+shift.x))/n
    const b=Math.round(n*(top-height*.68))/n
    if(windowBounds && (a>windowBounds.right || b>windowBounds.bottom)) continue
    p.ctx.globalAlpha=lift*(.18*energy+.82*wind)*Math.min(1,.35+row/27)*(.4+.6*foam)
    const image=p.fine?(crest.detail??=breaker4(crest.peak)):crest.canvas
    p.ctx.drawImage(image,a,b,width,height)
    // Spray moves independently of the cached face. It peels away from the
    // actual peak and settles into the trough as the swell dies away.
    if(p.fine && height>10 && wind>.23) {
      const tip=a+width*crest.peak/94
      const lip=b+height*(5-1.3*Math.sin(crest.peak/6))/24
      p.ctx.globalAlpha*=foam*wind*Math.min(1,(height-10)*.15)
      for(let j=0;j<7;j+=step) {
        const u=(age*5+j*.37+phase)%1
        const dx=(j-3)*width*.015+blow*height*u*.48
        const v=lip+Math.abs(j-3)*height*.045-height*.6*u*(1-u)
        p.fine.rect('#d7faf5',tip+dx,v,1.25-u,.5)
        p.fine.rect('#addef0bf',tip+dx+blow*2,v-.75,.5,.25)
      }
    }
  }
  for (let i=0;i<ripples.length;i+=step) {
    const crest=ripples[i]
    // Each crest travels a short distance towards us before dissolving.
    const age = (crest.phase + t*crest.speed) % 1
    const magnification = 1 / (1 - 0.065 * age * Math.min(3,waveScale(crest.start)))
    const row = crest.start * magnification
    const parallax = Math.min(1.5,waveScale(row))
    const offset = crest.offset * magnification + shift.x*(parallax-1)+age*parallax*blow*9
    if (row >= depth) continue
    const pulse=Math.sin(age*Math.PI)
    const top = horizon+row+shift.y*parallax-wind*parallax*pulse*2
    // Include the tip of the storm spray above each crest.
    if(windowBounds && top>windowBounds.bottom+6) continue
    const shine = reflectedLight(light,offset,row)*light.exposure
    const moon = Math.abs(x+offset-(sky.moonX ?? w*moonFraction))<12+row*0.13
    const sun = Math.abs(x+offset-reflection)<12+row*0.13
    const lantern=lamp!=null && top>=world.y+world.layout.waterline+frame.date.drop && Math.abs(offset-lamp)<8
    const solar=sun && sunlight>crest.phase
    const lunar=moon && moonlight>crest.phase
    const warm = lunar || solar || lantern
    const width = Math.max(1, Math.round(n*crest.size * Math.min(3,waveScale(row)) * (1+shine+wind*0.55))/n)
    const left = x + offset - width/2
    if(windowBounds && left-Math.max(4,width/3)>windowBounds.right) continue
    const fade = pulse * (1-0.7*row/depth)
    p.ctx.globalAlpha = fade * (warm?.86:(.39+wind*.1)*foam+.5*shine)
    const silver=p.fine && lunar && !solar && !lantern && shine<=.15
    const amber=!silver && (shine>0.15 || warm)
    if(p.fine) {
      const {rect}=p.fine
      const split=width*(.32+.36*crest.phase)
      rect('#071628b3',left-.5,top+.75,width,Math.min(1.75,parallax))
      rect(amber?'#ffae46':silver?'#a0bfe6':'#88bfd4',left,top,split,.5)
      rect(amber?'#ffe4a3':silver?'#fff5ce':'#c6ebf2',left+split+.5,top-.25,width-split,.5)
      if(width>4) {
        rect(amber?'#f68a3399':'#58adbd9c',left+1,top+.5,width*.58,.5)
        rect('#abcbe077',left+split,top+2,width*.4,.25)
        const tip=left+split+width*.16*(age-.5)
        rect(amber?'#fff5b4':'#e6fcff',tip,top-.5,width*.14,.25)
        rect(amber?'#d5904577':'#4486a399',left-width*.16,top+.25,width*.23,.25)
        if(width>8) {
          rect('#112e4b85',tip-1,top+1.25,width*.44,.5)
          rect(amber?'#ffd78888':'#70c7dd70',tip+.5,top+1.75,width*.23,.25)
        }
      }
    } else p.rect(amber?'#ffb765':'#98bfd6',left,top,width)
    if(gale && age>0.25 && age<0.7) {
      p.ctx.globalAlpha=gale*fade*foam
      const lip=left+blow*age*6
      if(p.fine) {
        p.fine.rect('#e5faff',lip-3,top-2,width*.65,.75)
        p.fine.rect('#b7e0ed',lip+width*.4,top-2.75,width*.6,.5)
        p.fine.rect('#eaffff',lip+width*.7+blow*2,top-3-age*2,1.25,.5)
        const flight=(age-.25)/.45
        const drop=lip+width*.52+flight*blow*4
        p.fine.rect('#c0f1fbaa',drop,top-2-10*flight*(1-flight),.5,.5)
        p.fine.rect('#a6ddf6ac',drop-1.25,top-2-flight,.75,.25)
      } else {
        p.rect('#e5faff',lip-3,top-2,width+2)
        p.rect('#b7e0ed',lip+width*.4,top-3,width*.6)
      }
    }
    if(flash) {
      const d=boltX==null?Infinity:Math.abs(left-w*boltX)
      p.ctx.globalAlpha=flash*fade*(0.42+0.58*Math.max(0,1-d/(36+row*0.32)))
      if(p.fine) {
        p.fine.rect('#edf8ff',left,top-1,width+1,.75)
        p.fine.rect('#a6b6ffab',left-1,top+1,width*.74,.5)
      } else p.rect('#edf8ff',left,top-1,width+3,2)
    }
    if (wind>0.42 && age>0.28 && age<0.6 && row>25) {
      p.ctx.globalAlpha = fade*(wind-0.42)*foam
      if(p.fine) p.fine.rect('#e4faff',left+blow*2,top-1,width*.66,.5)
      else p.rect('#e4faff',left+blow*2,top-1,width*0.66)
    }
    if (shine>0) {
      p.ctx.globalAlpha = Math.min(1,fade * shine*1.6)
      const glint=p.fine??p
      glint.rect('#ffb666',left-width/3,top+1,width,p.fine ? .75 : 1)
      glint.rect('#fff2c7',left+width/4,top-1,Math.ceil(width/2),p.fine ? .5 : 1)
      if(p.fine) {
        glint.rect('#fffbd7',left+width*.45,top-1.5,.75,1.5)
        glint.rect('#ffd185a8',left+width*.63,top+1.75,width*.27,.25)
      }
    }
  }
  p.ctx.globalAlpha = 1
}

export function animate(p, world, shore, frame, landing, distant) {
  const {time:t, sky, shift, wind, date, storm, thunderstorm, flash, boltX}=frame
  const { w, h, x, y, horizon } = world
  const { rect, ctx, line } = p
  ctx.clearRect(0,0,w,h)
  const rand = random(9821)

  const { waterline, originX, originY } = world.layout
  const reflectionRow = waterline + date.drop
  const sea=seaState(frame)
  // Sample one native texel per scanline, keeping the wave period in world units.
  const scale=p.fine?4:1
  let ripple
  for (let row=0; shore && row<Math.min(h-y-reflectionRow,102); row+=1/scale) {
    if(Number.isInteger(row)) ripple=rand(-row,row)*.12
    const shift = Math.round((Math.sin(row*1.6+t*2)*(2+wind)+ripple)*sea.energy*scale)/scale
    ctx.globalAlpha = 0.62 * (1-row/103)
    ctx.drawImage(shore, 0, (originY+reflectionRow)*scale-1-Math.floor(row*1.44*scale),shore.width,1,
      x-originX+shift,y+reflectionRow+row,shore.width/scale,1/scale)
    if(landing) {
      const depth=reflectionRow+row-landing.waterline
      const source=(landing.waterline-landing.y)*scale-1-Math.floor(depth*1.44*scale)
      if(depth>=0 && source>=0) {
        ctx.drawImage(landing.canvas,0,source,landing.canvas.width,1,
          x+landing.x+shift,y+reflectionRow+row,landing.width,1/scale)
      }
    }
  }
  if(storm || thunderstorm) {
    ctx.globalAlpha=0.36*storm+0.48*thunderstorm
    rect(storm?'#0c3944':'#282243',0,horizon,w,h-horizon)
    ctx.globalAlpha=1
  }
  if(flash && boltX!=null) {
    ctx.save()
    ctx.globalAlpha=flash
    ctx.translate(w*boltX,horizon)
    ctx.scale(1,0.5)
    p.glow(0,0,124,'#cbdaffa8')
    ctx.restore()
  }
  waves(p,world,frame,sea,shore)
  // The moon path narrows towards the horizon. Let its amber light break
  // across the moving wave faces, even when the beam is pointing inland.
  const solar=sky.sunAlpha>0
  const disc=(sky.sunAlpha || sky.moonlight)*sky.direct
  const axis=solar ? w*sky.sunX : sky.moonX ?? w*moonFraction
  const shine=random(496)
  for(let row=4;disc && row<h-horizon;row++) {
    const pulse=Math.sin(t*2.6+row*0.64+shine(0,40)*0.1)
    const drift=shine(-6,6), glint=shine(-14,14), size=shine(1,5)
    if(pulse<0) continue
    const width=3+Math.min(16,row*0.14)
    const dx=Math.sin(row*0.22+t)*width*0.48+drift
    ctx.globalAlpha=disc*(0.42+0.58*pulse)*(1-sky.mist*0.72)
    const face=p.fine??p
    face.rect(solar?'#fffbd6':p.fine?'#bfdaef':'#ffb25f',axis+dx-width*.5,horizon+row,width*pulse+2,p.fine ? .75 : 1)
    face.rect(p.fine && !solar?'#dceaff':'#ffe1a3',axis+dx+glint,horizon+row,size,p.fine ? .5 : 1)
    if(p.fine) {
      const a=axis+dx-width*.5,b=horizon+row
      face.rect('#fff4ce99',axis+dx-1,b+.75,width*pulse*.4,.25)
      face.rect('#fffceb',a+pulse*width*.36,b-.25,width*pulse*.38,.5)
      face.rect(solar?'#ffb461aa':'#82aedeaa',a-size*.75,b+.5,size*.6,.25)
      face.rect('#fff4ddad',axis+dx+glint+size*.5,b-.5,.5,1.25)
      const tip=a+pulse*width*.64
      face.rect(solar?'#ffbc5494':'#9abff384',tip-width*.6,b+1,width*.9,.25)
      if(pulse>.84) {
        face.rect('#ffffe6',tip,b-.75,.25,1.75)
        face.rect(solar?'#ffdf8bae':'#c4e6ffaa',tip-2,b-.5,4,.25)
      }
    }
  }
  ctx.globalAlpha = 1
  if(!shore) return

  // The right pot rises five pixels above the masonry. Let smoke clear
  // its rim before the gust carries it sideways.
  const source=x+(chimney.x+3.25)*(world.layout.compact?.78:1)
  const gale=Math.max(storm,thunderstorm)*sea.energy
  const {cold,heat,visibility}=smokeAir(frame)
  const density=visibility*(.56+.26*cold-.29*heat+.08*(1-sky.daylight))
  const plume=snowTint(snowTint('#eecbce','#c2b9bc',heat),'#e1e9fa',cold)
  const body=snowTint(snowTint('#ddc4c9','#adadbc',heat),'#cdd9ee',cold)
  if(!world.windowBounds) for (let i=0; i<8; i++) {
    const age = (i*0.625+t*0.66)%5
    const {push,down}=smokeWind(frame,age/.66)
    const drift=push*age*(1.6*age+4)*Math.min(1,age)
    ctx.globalAlpha = (1-age/5)*density
    const top=y+chimney.y-5.5-age*(5-down)
    if(p.fine) {
      const r=2+age*(1+gale)
      p.oval(body+'ba',source+drift,top,r,1.75+age*.3)
      p.oval(plume+'aa',source+drift+r*.45,top-1,r*.7,1.25)
      p.oval('#ac9eb555',source+drift-r*.55,top+.75,r*.6,1)
    } else p.oval(plume,source+drift,top,2+Math.floor(age+gale*age),2)
    ctx.globalAlpha = 1
  }
  const gulls=frame.wildlife?.gulls??0
  if(!gulls) return
  ctx.globalAlpha=gulls
  const ebb=tideDrop(date.hours)/6
  const breeze=sprayDrift(frame,2,sea.drift)
  for(const [dx,dy,i] of [[-0.18,-62,0],[-0.22,-68,1],[-0.25,-58,2]]) {
    if(i>=(distant?.length??(date.season===3?2:3))) break
    const turn=t*.15+i*.6
    const dip=ebb**2*(.5+.5*Math.cos(turn))**2
    const left = Math.round(x-shift.x*.5+(dx-.16+.1*ebb)*w+Math.sin(turn)*16+breeze*12)
    const top = Math.round(y-shift.y*.5+dy+Math.cos(t*.5+i)*2+dip*42+sea.wind*6)
    if(distant!==undefined) {
      fly(p,left,top,distant[i],t+2*i,{flap:.3+.5*Math.max(0,Math.sin(turn*3)),
        bank:.6*Math.cos(turn),roll:.17*Math.sin(turn)},Math.cos(turn)<0?1:-1,.36)
      continue
    }
    const wing = Math.round(Math.sin(t*2.7+i)*1.15*(1-.65*Math.max(0,Math.sin(turn*4))))
    if(p.fine) {
      p.fine.oval('#202238',left,top,.875,.625)
      for(const s of [-1,1]) {
        const joint=top-2+Math.min(1,wing)
        p.fine.poly('#28254b',left,top,left+s*1.75,joint-.5,left+s*4.75,top-2+wing*2,
          left+s*2,joint+.5,left,top+.75)
        p.fine.line('#e4d7c6',left,top-.25,left+s*1.75,joint-.5,.5)
      }
      continue
    }
    for (const sign of [-1,1]) {
      line('#28254b',left,top,left+sign*2,top-2+Math.min(1,wing))
      line('#28254b',left+sign*2,top-2+Math.min(1,wing),left+sign*4,top-2+wing*2)
    }
  }
  ctx.globalAlpha=1
}


function breakers(p,inlet,waterline,frame,{surf,drift,foam,energy}) {
  const {time,date,particleStep:step=1}=frame
  const {rect,poly,line}=p
  const rand=random(844)
  for(const [side,[left,top,w]] of outcrop.entries()) {
    const x=inlet+left,y=waterline+top
    const impact=impactStrength(surf,time,side)
    const high=y-w, edge=y+date.drop
    // Expose the wet foot of the rock without shifting its summit.
    p.ctx.globalAlpha=1
    if(date.drop) {
      poly('#142635',x-w,y,x+w,y+2,x+w+2,edge+2,x-w-3,edge)
      line('#416271',x-w-2,edge-1,x-3,edge-1)
      line('#294453',x-w,y,x-5,y+2)
    }
    poly('#081420',x-w,y,x-5,high+2,x+3,high,x+w,y+3)
    poly('#37475b',x-w,y,x-5,high+2,x+2,high,x-7,y)
    line('#728392',x-w,y,x-5,high+2)
    if(p.fine) {
      poly('#253345',x-6,y,x+2,high,x+w*.55,y-w*.5,x+4,y)
      line('#90a7b3',x-5,high+2,x+2,high,.5)
      line('#5c7186',x+2,high,x-4,y-2,.5)
      strata(p.fine,x-4,high+2,x+3,high+1,-3,w-3,446+side,true)
      if(date.drop>2) strata(p.fine,x-w+1,y,x+w-2,y+2,0,date.drop,328+side,true)
      for(let j=0;j<4;j++) rect('#1a2c41',x-5-j,high+3+j*1.5,2+j*.25,.5)
    }
    p.ctx.globalAlpha=foam*(.45+.55*energy)
    for(let i=0;i<38;i++) {
      const t=(time*0.7+rand(0,100)/100)%1
      const dx=rand(-w-12,3)
      const up=4*t*(1-t)*impact
      const height=up*rand(5,26)
      const scatter=rand(-2,3)
      const width=rand(1,5), depth=rand(1,3), spray=rand(3,9)*Math.min(1,Math.max(0,(up-.28)*5))
      if(i%step) continue
      const blow=sprayDrift(frame,t/.7,drift)
      const a=x+dx+up*(5+blow*7)
      const b=edge-height-Math.max(0,dx+w)*0.36+scatter
      const sprayX=a+blow*spray
      if(p.fine) {
        p.fine.oval(i%3?'#456c85':'#8cb8c9',a,b,width*.6,depth*.62)
        p.fine.line('#ccedf2',a-width*.5,b,a,b-depth*.6,.75)
        p.fine.rect('#f2ffff',a,b-depth*.6,width*.46,.5)
        p.fine.rect('#8bcad6',a-width*.6,b+.5,width*.7,.25)
        p.fine.rect('#d7ffffbb',a+width*.53,b-depth*.25,.5,.5)
        if(spray) {
          p.fine.rect('#e2eff7',sprayX+2,b-spray,.75,.75)
          p.fine.rect('#c1e9fa',sprayX+3,b-spray*.76,.5,.5)
          p.fine.rect('#e1fdff',sprayX+blow*2,b-spray*1.22,.25,.5)
        }
        continue
      }
      rect(i%3?'#5c788f':'#a2bfce',a,b,width,depth)
      rect('#d3e2e8',a,b-1,2)
      if(spray) rect('#e2eff7',sprayX+2,b-spray)
    }
  }
  p.ctx.globalAlpha=1
}

// Foam breaks at the posts, then separates into smaller receding streaks.
// Broken highlights stay on their own board or course of stone. Rain,
// spray and the animated puddles still pass over them in the foreground.
export function landingLight(p,{end,lampPost},{sky,time,fixtureLights},{lamp,twilight,moon,sun,film,flash},pier,front) {
  const {rect,ctx,line}=p
  const post=lampPost-13
  const lit=key=>lightOn(fixtureLights,key)?lamp:0
  const skyLight=.16+.55*(moon+sun)+.28*flash
  const ambient=sun>moon?'#fff5ce':'#a0dcff'
  // One soft footprint per post. Repeated translucent line pixels would
  // accumulate to almost solid ink at this resolution.
  function postShadow(x,y,width,height,left,top,right,bottom) {
    if(!sky.shadowAlpha) return
    const dx=shadowAt(sky,x)*height,dy=sky.shadowY*height
    const length=Math.hypot(dx,dy)
    ctx.save()
    ctx.beginPath()
    // Only shade the exposed stone or planks on either side of the post.
    if(left<x) ctx.rect(4*left,4*top,4*(x-left),4*(bottom-top))
    if(right>x+width) ctx.rect(4*(x+width),4*top,4*(right-x-width),4*(bottom-top))
    ctx.clip()
    ctx.globalAlpha=sky.shadowAlpha*.48
    ctx.translate(4*(x+width/2),4*y)
    ctx.rotate(Math.atan2(dy,dx))
    pool(p,length/3,0,2*length/3+width/2,1+width*.24,'#172038ff')
    ctx.restore()
  }
  function glint(x,y,w,local) {
    const wave=Math.sin(x*.72+y+time*2)
    ctx.globalAlpha=Math.min(1,(.2+.8*film)*(local+skyLight)*(.79+.21*wave))
    rect(local>.25?'#fff2a1':ambient,x,y,w,.5)
    rect(local>.25?'#ffb233a6':'#84c1f59c',x+wave,y+.75,w*.6,.25)
  }
  for(const [x,y,length] of walls4) {
    for(let i=0;i<length;i+=8) {
      const a=x+i,b=y-(x>0?Math.round(i/4):0)
      const local=lit(x>0?'path':'foot')*Math.max(0,1-Math.hypot(a+4-(x>0?61:-19),b-(x>0?13:72))/38)
      ctx.globalAlpha=twilight*.35
      rect('#101b38',a,b+1,8,2.75)
      ctx.globalAlpha=local
      rect('#ff9b368c',a+.25,b+.5,7.5,2)
      glint(a+.75,b+.25,3.5+2*Math.sin(i),local)
    }
  }
  for(const {b,left,right,dy,postX} of lowerSteps) {
    const mid=(left+right)/2
    const source=b<32?9:b<61?15:-19
    const local=lit(b<32?'porch':b<61?'stairs':'foot')*Math.max(0,1-Math.hypot(mid-source,b-(b<32?17:b<61?42:81))/34)
    ctx.globalAlpha=.16+.48*twilight
    rect('#141a35',left,b+1.5,right-left,dy-1.5)
    const center=Math.min(right-6,Math.max(left+6,source))
    ctx.globalAlpha=local
    pool(p,center,b+.75,13,2.5,'#ffb039df')
    glint(center-4+2*Math.sin(b),b+.75,6+3*Math.cos(b),local)
    glint(left+.5,b+.25,3,local*.4)
    if(postX!==null) postShadow(postX-.75,b+1,3.25,9,left,b,right+3,b+dy+1)
  }
  for(let x=end;x<-24;x+=5) {
    const mid=x+4
    const distance=Math.min(lit('dock')?Math.abs(mid-post):Infinity,lit('foot')?Math.abs(mid+19):Infinity,
      pier && lit('end')?Math.abs(mid-end-3):Infinity)
    const local=lamp*Math.max(0,1-distance/27)
    ctx.globalAlpha=twilight*(.42-local*.3)
    rect('#0c1832',x,88,5,4.5)
    // Keep mooring posts, lobster pots and barrels in front of the shine.
    if((mid-end)%28<6 || (mid>-95 && mid<-34) || (mid>=lampPost && mid<lampPost+4)) continue
    ctx.globalAlpha=local
    line('#ffac379e',x+1,85.5,x+4,81,3)
    line('#ffe59a',x+1,86,x+4,81,.5)
    glint(x+1.25,86.75,3.25,local)
    if(film) glint(x+2,83+Math.sin(x),3,local)
  }
  for(let x=end;x<-34;x+=28) postShadow(x,83,5.5,11,end,81,-17,87)
  for(const mask of [front.stairs,front.gear,front.moorings]) clearBehind(p,mask,4)
  for(let x=end;x<-34;x+=28) {
    glint(x+.5,72.5,3.25,lit('dock')*Math.max(0,1-Math.abs(x-post)/26))
  }
}

// Below the last dry plank both the moving water and the landing recede
// behind the same ledge. Use the actual seasonal edge at either density.
export function maskPierWater(p,layout,front) {
  const {ctx}=p,scale=p.fine?4:1
  ctx.save()
  ctx.beginPath()
  ctx.rect(-layout.originX,layout.waterline+1,layout.originX,layout.height-layout.originY-layout.waterline-1)
  ctx.clip()
  clearBehind(p,{canvas:front.canvas,x:front.x??-layout.originX,y:front.y??-layout.originY},scale)
  ctx.restore()
}

export function pierPiles(p,layout,drop,foam) {
  const {ctx,rect}=p
  const {end}=layout,waterline=layout.waterline+drop
  // Both rows are fixed to the jetty. Stop the wet timber at the cliff
  // where it hides the inner piles, even at the lowest water.
  function piling(x,top) {
    const bottom=x<-109 ? waterline : Math.min(waterline,Math.floor(pierLedge(x+5)))
    if(bottom<top) return
    rect('#161e2e',x,top,6,bottom-top)
    rect('#504637',x+1,top,2,bottom-top)
    if(p.fine) {
      rect('#88674e',x+1,top,.5,bottom-top)
      rect('#302329',x+3.75,top,.75,bottom-top)
    }
    if(foam && bottom===waterline) {
      ctx.globalAlpha=foam
      rect('#9da6a1',x-2,waterline,7,p.fine?.5:1)
      if(p.fine) rect('#cadaef',x+3,waterline+.75,4,.25)
      ctx.globalAlpha=1
    }
  }
  for(let x=end;x<-18;x+=18) piling(x,layout.waterline)
  for(let x=end;x<-34;x+=28) piling(x,101)
}

export function shoreline(p,world,frame,front) {
  const {time,swell,sky,rain,date,particleStep=1}=frame
  const sea=seaState(frame)
  const {wind,surf,foam,energy}=sea
  const drift=sprayDrift(frame,.8,sea.drift)
  const {end}=world.layout
  const waterline=world.layout.waterline+date.drop
  const {ctx,rect,line}=p
  ctx.save()
  ctx.translate(world.x,world.y)
  const rand=random(721)
  const {inlet}=world.layout
  const rocks=inlet??-107, base=world.layout.waterline+(inlet===null?39:0)
  breakers(p,rocks,base,frame,sea)
  if(sea.gale) spray(p,rocks,base+date.drop,frame,sea)
  if(front?.bank) clearBehind(p,front.bank,p.fine?4:1)
  pierPiles(p,world.layout,date.drop,foam)
  for(let i=0;i<4;i++) {
    const row=waterline+2+i*6-Math.round(3*swell*energy)
    const start=end-31+i*5+Math.round(6*drift)
    for(let j=0;j<20;j++) {
      // Consume the same random values at every density, including for the lamp below.
      const alpha=rand(4,10), width=rand(1,7), tail=rand(1,4)
      if(j%particleStep) continue
      const x=start+j*5
      const lift=Math.sin(time*2.4+i+j*0.36)
      const y=row+Math.round(lift*(energy+2*wind))
      ctx.globalAlpha=foam*(0.12+surf*0.8)*alpha/10
      if(p.fine) {
        p.fine.rect('#68a6b8',x-1,y+.5,width+2,.75)
        p.fine.rect('#efffff',x,y,width*.75,.5)
        p.fine.rect('#c0eff9',x+width*.75+.5,y-.5,tail,.5)
        p.fine.rect('#97c5d6',x-1,y+2,tail,.5)
        p.fine.rect('#b7e3ed',x+tail*.5,y+1.25,width*.46,.25)
        p.fine.rect('#f5ffff',x+width*.74,y-.75,.5,.25)
        p.fine.rect('#316079',x+width*.75,y+1,width*.65,.5)
      } else {
        rect('#d5f4ff',x,y,width)
        rect('#97c5d6',x-1,y+2,tail)
      }
    }
  }
  for(let x=end;x<-110;x+=18) {
    ctx.globalAlpha=foam*(0.25+surf*0.72)
    rect('#b9e2f5',x-5,waterline,15,p.fine ? .5 : 1)
    for(let i=0;i<8;i++) {
      const arc=(time*0.96+rand(0,100)/100)%1
      const height=4*arc*(1-arc)*surf*rand(5,16)
      const spread=rand(-9,9)
      if(i%particleStep===0) {
        const dx=spread+sprayDrift(frame,arc/.96,sea.drift)*8
        if(p.fine) {
          p.fine.rect('#eafaff',x+2+dx*arc,waterline-height,1,.75)
          p.fine.rect('#c9f5ff',x+2+dx*arc*.7,waterline-height*.68,.5,.5)
        } else rect('#eafaff',x+2+dx*arc,waterline-height,2)
      }
    }
  }
  // The dock lamp has its own amber reflection even with the beacon out.
  const lamp=world.layout.lampPost-13
  const glow=waterLight(frame,sea)
  for(let i=0;i<18;i++) {
    ctx.globalAlpha=lightOn(frame.fixtureLights,'dock')?.6*glow.reflection*(1-i/18):0
    const x=lamp+Math.sin(i+time*2)*4*glow.ripple+i*.4*sea.drift-rand(1,6), width=rand(2,10)
    if(p.fine) {
      p.fine.rect('#ff993b',x,waterline+i,width,.5)
      p.fine.rect('#ffe593',x+width*.3,waterline+i+.5,width*.47,.25)
    } else rect('#ffb14f',x,waterline+i,width)
  }
  ctx.globalAlpha=1
  if(front) maskPierWater(p,world.layout,front)
  const water=moisture(frame)
  if(water.damp || water.film) wetShore(p,world.layout,frame,water)
  const lean=plantWind(frame), scale=p.fine?4:1
  for(const [x,y] of [[-98,43],[-67,65],[48,30]]) {
    for(let i=0;i<12;i++) {
      const left=x+i*3, base=y-(x>0?Math.round(i*0.75):0)
      const height=rand(2,4)
      const tip=left+Math.round(scale*lean*height*.8)/scale
      const top=base-height+Math.round(scale*rain*height*.38)/scale
      ctx.globalAlpha=frame.seasonStrength??1
      const stem=['#71924c','#a8a249','#bb6737','#869298'][date.season]
      const flower=['#ffe37c','#ff9585','#f8ae55','#e0ecf7'][date.season]
      if(p.fine) {
        line(stem,left,base,tip,top,.5)
        leafBlade(p.fine,left,base,left-1.5,base-1.75,.75,'#405938',stem)
        if(i%3===0) flowerHead(p.fine,tip,top,date.season,flower,1.25)
        else if(i%3===1 && date.season>0) seedHead(p.fine,tip,top,lean,stem,flower)
      } else {
        line(stem,left,base,tip,top)
        if(i%3===0) rect(flower,tip,top,2,2)
      }
      if(water.beads && i%2===0) {
        ctx.globalAlpha=water.beads*(frame.seasonStrength??1)*(.5+.5*sky.daylight)
        const bright=sky.direct>.55?'#f7ffed':'#bde6f8'
        rect(bright,tip,top-1,1,p.fine?.75:1)
        if(p.fine) p.fine.rect('#b8dfea',left-1.25,base-1.75,.5,.5)
        ctx.globalAlpha=1
      }
      if(frame.frost) {
        ctx.globalAlpha=frame.frost
        const thickness=p.fine ? .5 : 1
        line('#d6effb',left,base,tip,top,thickness)
        rect('#f2fdff',tip-1,top-1,2,thickness)
        rect('#c3d7de',left,base,4,thickness)
        ctx.globalAlpha=1
      }
    }
  }
  if(rain) {
    ctx.globalAlpha=rain*0.62
    for(let i=0;i<22/particleStep;i++) {
      const x=rand(end,-24)
      const age=(time*1.6+i*0.37)%1
      if(age<0.24) rect('#d4edff',x,85-age*12,2,p.fine ? .5 : 1)
    }
  }
  ctx.restore()
}

// Paint the pools on the planks before cutting out the posts and rails.
// The glass and its halo still shine in front of the masonry.
export function shoreLights(p,world,frame,ground=false) {
  const {ctx,rect}=p
  const {sky,time}=frame
  const lamp=world.layout.lampPost-13
  ctx.save()
  ctx.translate(world.x,world.y)
  const warmth=(1-sky.daylight*0.78)*(0.85+0.15*Math.sin(time*3))
  ctx.globalAlpha=warmth
  for(const [x,y,key] of [[lamp,54,'dock'],[15,22,'stairs'],[-19,60,'foot'],[9,-2,'porch'],[61,-10,'path']]) {
    if(!lightOn(frame.fixtureLights,key)) continue
    if(ground) {
      ctx.save()
      ctx.translate(x,y+(x===lamp?30:22))
      ctx.scale(1,0.25)
      p.glow(0,0,30,'#ffb75577')
      ctx.restore()
      continue
    }
    if(frame.fog) {
      ctx.globalAlpha=warmth*frame.fog
      p.glow(x,y,39,'#ffd99166')
      p.glow(x,y,25,'#ffc46844')
      ctx.globalAlpha=warmth
    }
    p.glow(x,y,16,'#ffb53755')
    p.glow(x,y,6,'#ffe9a688')
    if(p.fine) {
      p.fine.oval('#ffca54',x,y,1.5,2.5)
      p.fine.oval('#fff8d5',x,y,.75,2)
      lensFlare(p.fine,x,y+.25*Math.sin(time*4+x),5.5)
      rect('#fffcdf',x-.75,y-3,1.5,.5)
    } else rect('#fff8d5',x-1,y-2,3,5)
  }
  ctx.restore()
}


export function drawSignals(p,{horizon},{x,rows},count) {
  for(const [index,row] of rows.entries()) {
    if(index===1 && count===2) continue
    const y=horizon-row
    p.glow(x,y,8,'#26ff9c9b')
    p.oval('#63ffaf',x,y,1)
    if(p.fine) {
      p.oval('#edfff0',x,y,.5)
      p.fine.rect('#acffd9',x-2,y,4)
      p.fine.rect('#bdffe6a1',x,y-2.25,.25,4.75)
      p.fine.rect('#93ffd778',x-3.5,y+.5,7,.25)
    } else p.rect('#edfff0',x,y)
  }
}

export function signalReflection(p,{horizon},{x},frame) {
  const {time,date}=frame
  const glow=waterLight(frame)
  const edge=horizon+Math.round(date.drop*.6)
  for(let i=0;i<18;i++) {
    const dx=Math.sin(time*1.6+i*2.7)*(1+i/6)*glow.ripple+i*.55*glow.drift
    p.ctx.globalAlpha=(1-i/18)*(.25+.5*glow.reflection)
    if(p.fine) {
      p.rect('#55fda7',x+dx-2,edge+i+1,3+i%4,.5)
      p.rect('#a7ffe5',x+dx,edge+i+1.5,1.5,.25)
    } else p.rect('#55fda7',x+Math.round(dx)-2,edge+i+1,3+i%4)
  }
  p.ctx.globalAlpha=1
}
