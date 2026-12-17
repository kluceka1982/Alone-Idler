import { archX } from './anchors.js'
import { random, surface } from './pixels.js'

function cliffs(p, width, horizon, rand) {
  for (const side of [0, 1]) {
    const x = n => side ? width - 1 - n : n
    for (let layer = 0; layer < 3; layer++) {
      const length = width * ([0.37, 0.255, 0.135][layer] + rand(-4, 3) / 100)
      let noise = 0
      const color = ['#aa7399','#665688','#333867'][layer]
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

export function disc(crescent = false, phase = 0) {
  const p = surface(68,68)
  if (crescent && phase === 1) return p
  const offset = phase === 2 ? -5 : 5
  p.glow(34,34,33,'#ffdb9970')
  for (let y=-12; y<=12; y++) {
    for (let x=-12; x<=12; x++) {
      if (x*x+y*y <= 135 && (!crescent || phase === 3 || (x-offset)**2+(y+4)**2 > 115)) {
        p.rect(x*x+y*y > 107 ? '#ffda94' : '#fff3bb',34+x,34+y)
      }
    }
  }
  return p
}

export function landscape(width, height, horizon, day = false) {
  const p = surface(width, height)
  const { rect } = p
  const rand = random(2356)
  const sky = day ? [
    [0,'#1b406c'],[0.4,'#5089bc'],[0.7,'#89c7de'],[1,'#ffe1ac'],
  ] : [
    [0,'#111e31'],[0.35,'#253852'],[0.7,'#506581'],[0.91,'#b58680'],[1,'#efae76'],
  ]
  rect(p.gradient(0,horizon,sky), 0, 0, width, horizon)
  for (let i = 0; i < width * horizon / 430; i++) {
    const x = rand(0, width), y = rand(0, horizon * 0.7)
    if (y < horizon*0.32 && (x < width*0.32 || x > width*0.58)) continue
    p.ctx.globalAlpha = day ? 0 : 0.9
    rect(['#fff9e6','#9ea4e2','#f8dac6','#ffffff66'][rand(0,3)], x, y)
    if (rand(0, 13) === 0) {
      rect('#fff6de99', x - 1, y, 3)
      rect('#fff6de99', x, y - 1, 1, 3)
    }
  }
  p.ctx.globalAlpha = 1
  for (let i = 0; i < width / 8; i++) {
    rect('#ffd69a77', rand(0,width), horizon-rand(1,17), rand(4,26))
  }

  // Bands of reflected sky break up into cooler, longer ripples in the foreground.
  rect(p.gradient(horizon, height, day ? [
    [0,'#8bc2cd'],[0.08,'#5795b0'],[0.32,'#29567a'],[1,'#142d54'],
  ] : [
    [0,'#9f7775'],[0.05,'#566078'],[0.15,'#354861'],[0.36,'#1b3851'],
    [0.65,'#142d54'],[1,'#0c1936'],
  ]), 0,horizon,width,height-horizon)
  for (let y = 0; y < height-horizon; y++) {
    for (let i = 0; i < width/7; i++) {
      const x = rand(-16, width)
      const shine = Math.abs(x - width*0.68 + rand(-18,18)) < 22 || Math.abs(x - width*0.215 + rand(-18,18)) < 12
      const color = y < 25 && shine ? (day ? '#ccf6ff2e' : '#ffba965e') : rand() ? '#95bbee21' : '#101f5424'
      rect(color,x,horizon+y,rand(1, 4+Math.floor(y/8)),y>60 ? rand(1,2) : 1)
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
    const top=5+Math.floor(t*t/52)+rand(-2,2)
    const bottom=t<19 ? 14+Math.floor(24*(1-Math.sqrt(1-(i/19)**2))) : 52
    if(top>=bottom) continue
    p.rect(t>32?'#354159':'#273650',x+i,top,1,bottom-top)
    p.rect('#60657a',x+i,top,1,rand(1,5))
    if(t>=19 && !rand(0,3)) p.rect('#192e49',x+i,top+6,1,rand(6,23))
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
