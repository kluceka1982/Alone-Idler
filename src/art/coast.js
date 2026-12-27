import { archX, nearMoon } from './anchors.js'
import { quarterGrid, random, surface, weatherSurface } from './pixels.js'

function cliffs(p, width, horizon, rand) {
  for (const side of [0, 1]) {
    const x = n => side ? width - 1 - n : n
    for (let layer = 0; layer < 3; layer++) {
      const length = width * ([0.37, 0.255, 0.135][layer] + rand(-4, 3) / 100)
      let noise = 0
      const color = ['#7b8490','#535f75','#344358'][layer]
      for (let i = 0; i < length; i++) {
        const t = 1 - i / length
        if (i % 3 === 0) noise = noise * 0.76 + rand(-2, 2)
        const height = Math.round(t * (17 + 6 * Math.sin(i / 10 + layer) + 8 * Math.cos(i / 26)) + noise)
        const y = horizon - height
        p.rect(color, x(i), y, 1, height + layer * 2)
        if (layer && height > 2 && rand(0, 3) === 0) {
          const h = rand(2, layer * 5 + 2)
          p.poly(color, x(i)-3,y+2, x(i),y-h, x(i)+3,y+2)
        }
      }
    }
  }
}

export function disc(crescent = false, phase = 0, p = surface(68,68)) {
  p.ctx.clearRect(0,0,68,68)
  if (crescent && phase === 1) return p
  const offset = phase === 2 ? -5 : 5
  p.glow(34,34,33,'#ffdb9970')
  if(p.fine) {
    const rand=random(992)
    for(let y=-12;y<=12;y+=.25) for(let x=-12;x<=12;x+=.25) {
      const r=x*x+y*y
      if(r>135 || (crescent && phase!==3 && (x-offset)**2+(y+4)**2<=115)) continue
      const edge=r>121?'#ffcd83':r>106?'#ffe1a0':'#fff3bb'
      const basin=Math.sin(x*.88+y*.5)+Math.cos(y*1.1-x*.24)+rand(-4,4)*.08
      const tone=crescent && basin>1.3?'#ebd3a0':!crescent && r<92-y*3?'#fff9cf':edge
      p.fine.rect(tone,34+x,34+y)
    }
    return p
  }
  for (let y=-12; y<=12; y++) {
    for (let x=-12; x<=12; x++) {
      if (x*x+y*y <= 135 && (!crescent || phase === 3 || (x-offset)**2+(y+4)**2 > 115)) {
        p.rect(x*x+y*y > 107 ? '#ffda94' : '#fff3bb',34+x,34+y)
      }
    }
  }
  return p
}

export function star(p,x,y,color,bright) {
  const {rect}=p
  if(p.fine) {
    rect(color,x,y,.75,.75)
    if(bright) {
      rect('#fff6de99',x-1.25,y+.25,3.25,.25)
      rect('#fff6de99',x+.25,y-1.25,.25,3.25)
      rect('#fffdf3',x+.25,y+.25,.5,.5)
    }
  } else {
    rect(color,x,y)
    if(bright) {
      rect('#fff6de99',x-1,y,3)
      rect('#fff6de99',x,y-1,1,3)
    }
  }
}

export const nightSkyColours=[
  [0,'#0e1b2b'],[0.35,'#1c2e41'],[0.7,'#41576b'],[0.91,'#7c7e85'],[1,'#e3a673'],
]

// Draw in the same logical coordinates in a pane and in its open panorama.
// Always consume the same random values, even as the moon passes a star.
export function starField(p,{w,horizon},{sky,time}) {
  if(!sky.stars) return
  const seed=sky.starSeed??0
  const rand=random(2356+seed)
  p.ctx.globalAlpha=.9*sky.stars
  for(let i=0;i<w*horizon/430;i++) {
    const x=rand(0,w),y=rand(0,horizon*.7)
    if(y<horizon*.32 && (x<w*.32 || x>w*.58)) continue
    const color=['#fff9e6','#9ea4e2','#f8dac6','#ffffff66'][rand(0,3)],bright=rand(0,13)===0
    if(!nearMoon(sky,x,y)) star(p,x,y,color,bright)
  }
  const twinkle=random(3040+seed)
  for(let i=0;i<24;i++) {
    const x=twinkle(1,w-1),y=twinkle(2,Math.floor(horizon*.36))
    if((y<horizon*.32 && (x<w*.32 || x>w*.58)) || nearMoon(sky,x,y)) continue
    p.ctx.globalAlpha=sky.stars*(1-sky.mist)*(.36+.36*Math.sin(i*17+time*1.4))
    star(p,x,y,'#fff6de',true)
  }
  p.ctx.globalAlpha=1
}

export function landscape(width, height, horizon, day = false, fine=false, seaSeed, target) {
  const p = target??(fine?weatherSurface(width,height):surface(width,height))
  p.seaSeed=seaSeed
  const { rect } = p
  let rand = random(2356)
  const sky = day ? [
    [0,'#1b406c'],[0.4,'#5089bc'],[0.7,'#89c7de'],[1,'#ffe1ac'],
  ] : nightSkyColours
  rect(p.gradient(0,horizon,sky), 0, 0, width, horizon)
  for (let i = 0; i < width / 8; i++) {
    const x=rand(0,width),y=horizon-rand(1,17),span=rand(4,26)
    rect('#ffd69a77',x,y,span,fine ? .5 : 1)
    if(fine) rect('#ffe5ac55',x+span*.45,y+.75,span*.7,.25)
  }

  // Bands of reflected sky break up into cooler, longer ripples in the foreground.
  if(seaSeed!==undefined) rand=random(seaSeed)
  rect(p.gradient(horizon, height, day ? [
    [0,'#8bc2cd'],[0.08,'#5795b0'],[0.32,'#285773'],[1,'#102842'],
  ] : [
    [0,'#596978'],[0.05,'#425365'],[0.15,'#273b50'],[0.36,'#172f44'],
    [0.65,'#102637'],[1,'#091927'],
  ]), 0,horizon,width,height-horizon)
  for (let y = 0; y < height-horizon; y++) {
    for (let i = 0; i < width/7; i++) {
      const x = rand(-16, width)
      const color = rand() ? '#91b2c51c' : '#0815253d'
      const span=rand(1,4+Math.floor(y/8)), depth=y>60?rand(1,2):1
      if(fine) {
        const top=horizon+y+(i%4)*.25
        rect(color,x,top,span*.75,depth*.5)
        rect(color,x+span*.75,top-.25,span*.45,depth*.5)
        if(span>4) rect(color,x+1.25,top+depth*.5,span*.5,.25)
      } else rect(color,x,horizon+y,span,depth)
    }
  }
  return p
}

export function headlands(width, mapped) {
  const p = surface(width,56)
  if (mapped) {
    const end = Math.round(width*0.42)
    for(let i=0;i<end;i++) {
      const peak = 17 + 6*Math.sin(i/8) + 4*Math.sin(i/3) + 2*Math.sin(i*2)
      const h = Math.round(peak*Math.min(1,(end-i)/30))
      p.rect('#575775',i,50-h,1,h)
      p.rect('#a08289',i,50-h,1,2)
      p.rect('#404968',i,50-Math.round(h*0.4),1,Math.round(h*0.4))
    }
  }
  cliffs(p,width,50,random(725))
  const rand = random(328)
  const x = archX(width)
  for(let i=-49;i<=49;i++) {
    const t=Math.abs(i)
    const top=5+Math.floor(t*t/52+4*Math.sin(i/8))+rand(-2,2)
    const bottom=t<19 ? 14+Math.floor(24*(1-Math.sqrt(1-(i/19)**2))) : 52
    if(top>=bottom) continue
    p.rect(t>32?'#384859':'#29394c',x+i,top,1,bottom-top)
    p.rect('#536174',x+i,top,1,rand(1,4))
    if(t>=21 && !rand(0,3)) {
      p.line('#1d2c3d',x+i,top+4,x+i-3,Math.min(50,top+rand(9,24)),2)
      p.line('#455467',x+i-1,top+3,x+i-3,top+9)
    }
  }
  return p
}

// Eroded shelves on the distant headlands. Keep the centre of the arch
// open at the three signal bearings and leave the mapped range conditional.
export function headlands4(width,mapped) {
  const p=quarterGrid(surface(width*4,56*4))
  const {rect,poly,line}=p
  const rand=random(725)
  if(mapped) {
    const end=Math.round(width*.42)
    for(let i=0;i<end;i+=.25) {
      const peak=17+6*Math.sin(i/8)+4*Math.sin(i/3)+2*Math.sin(i*2)
      const h=peak*Math.min(1,(end-i)/30)
      rect('#575775',i,50-h,.25,h)
      rect('#ad8c8d',i,50-h,.25,rand(1,6)/4)
      rect('#404968',i,50-h*.4,.25,h*.4)
    }
  }
  for(const s of [-1,1]) {
    for(let layer=0;layer<3;layer++) {
      const length=width*([.37,.255,.135][layer]+rand(-4,3)/100)
      const color=['#758299','#4e6178','#314458'][layer]
      let noise=0
      for(let i=0;i<length;i+=.25) {
        if(i%1===0) noise=noise*.87+rand(-4,4)/4
        const h=Math.max(0,(1-i/length)*(17+6*Math.sin(i/10+layer)+8*Math.cos(i/26))+noise)
        const x=s>0?i:width-.25-i,y=50-h
        rect(color,x,y,.25,h+2*layer)
        if(h>4 && !rand(0,9)) {
          const height=rand(3,layer*5+5)/2
          poly(color,x-1,y+1,x,y-height,x+1,y+1)
          rect(color,x-.5,y-height*.6,1,.75)
        }
      }
    }
  }
  const cx=archX(width)
  let wear=0
  for(let i=-49;i<=49;i+=.25) {
    const t=Math.abs(i)
    if(i%1===0) wear=wear*.6+rand(-5,5)/4
    const top=5+t*t/52+4*Math.sin(i/8)+wear
    const foot=t<19?14+24*(1-Math.sqrt(1-(i/19)**2))+wear*.4:52
    if(top>=foot) continue
    const x=cx+i
    rect(t>32?'#354657':'#26394e',x,top,.25,foot-top)
    rect('#516479',x,top,.25,rand(6,14)/4)
    rect('#8992a1',x,top,.25,.5)
    rect('#17293c',x,foot-1.5,.25,1.5)
    if(t>21 && i%4===0) {
      const b=Math.min(50,top+rand(9,24))
      poly('#17273b',x,top+3,x-1,top+5,x-3,b,x-1,b-5)
      line('#455a70',x-1,top+4,x-3,b,.5)
    }
  }
  return p
}

export function offshoreRocks4(width) {
  const p=quarterGrid(surface(width*4,56*4))
  const rand=random(615),chips=random(260)
  for(let i=0;i<9;i++) {
    const x=rand(0,Math.floor(width*.20))+(rand()?Math.floor(width*.80):0)
    const y=rand(9,53)
    if(Math.abs(x-width*.105)<24 && y>18) continue
    const r=rand(4,10),top=y-Math.floor(r*.58)
    p.oval('#17295788',x,y+1,r+5,1)
    p.poly('#15283e',x-r,y,x-3,top,x+2,top-1,x+r,y)
    p.poly('#495978',x-r,y,x-3,top,x+2,top-1,x-1,y-1)
    p.poly('#26354b',x-1,y,x+2,top,x+r-1,y)
    p.line('#ae9280',x-3,top,x+2,top-1,.5)
    for(let j=0;j<12;j++) {
      const u=x+chips(-r-3,r),v=y+chips(0,10)/4
      p.rect(j%2?'#9fb5bc':'#59849c',u,v,chips(3,14)/4,.5)
    }
  }
  return p
}

export function offshoreRocks(width) {
  const p = surface(width,56)
  const { oval, rect } = p
  const rand = random(615)
  for (let i = 0; i < 9; i++) {
    const x = rand(0, Math.floor(width * 0.20)) + (rand() ? Math.floor(width * 0.80) : 0)
    const y = rand(9,53)
    if (Math.abs(x-width*0.105)<24 && y>18) continue
    const size = rand(4, 10)
    oval('#17295788',x,y+1,size+5,1)
    const top = y-Math.floor(size*0.58)
    p.poly('#20294e',x-size,y+1,x-3,top,x+2,top-1,x+size,y+1)
    p.poly('#48446b',x-size,y,x-3,top,x+2,top-1,x-1,y-2)
    rect('#8c7290',x-3,top,5)
    rect('#131f42', x-size,y,2*size+1)
    rect('#88a9cd',x-size-2,y+1,size+2)
    rect('#6581ae',x+2,y+2,size)
  }
  return p
}
