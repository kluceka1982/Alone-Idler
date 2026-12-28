import { nearMoon } from './anchors.js'
import { random, surface, weatherSurface } from './pixels.js'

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
