import { random, surface } from './pixels.js'

function cloud(p, x, y, size, colors, rand) {
  const [base, shade, rim] = colors
  for (let i = 0; i < size; i += 3) {
    const left = x + i
    const h = Math.round(Math.sin(Math.PI * i / size) * size * 0.15)
    const w = rand(6, 14)
    const top = y - h + rand(-2, 1)
    p.rect(base, left, top, w, y - top + 1)
    p.rect(shade, left, Math.max(top, y - rand(0, 4)), w, rand(2, 3))
    if (rand(0, 3)) p.rect(rim, left + rand(-4, 4), y + rand(0, 2), w)
  }
  for (let i = 0; i < 7; i++) p.rect(rim, x + rand(-10, size), y + rand(3, 7), rand(3, 16))
}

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

export function landscape(width, height, horizon, skyY, day = false) {
  const p = surface(width, height)
  const { rect, oval } = p
  const rand = random(2356)
  const sky = day ? [
    [0,'#1b406c'],[0.4,'#5089bc'],[0.7,'#89c7de'],[1,'#ffe1ac'],
  ] : [
    [0,'#111937'],[0.24,'#253771'],[0.47,'#55569e'],[0.65,'#996db1'],
    [0.8,'#e486a2'],[0.93,'#ffb386'],[1,'#ffce94'],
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
  const mx = Math.round(width * 0.215), my = skyY
  p.glow(mx, my, 33, '#ffdb9970')
  for (let y = -12; y <= 12; y++) {
    for (let x = -12; x <= 12; x++) {
      if (x*x+y*y <= 135 && (day || (x-5)**2 + (y+4)**2 > 115)) {
        rect(x*x+y*y > 107 ? '#ffda94' : '#fff3bb', mx+x, my+y)
      }
    }
  }

  const high = day ? ['#a4cee2','#c0dced','#e3e1ee'] : ['#5d5496','#795a9c','#ad6aa4']
  const mid = day ? ['#ccdaea','#dfdfea','#fff3df'] : ['#9864a1','#c0709f','#f38c9a']
  const low = day ? ['#f5d9c9','#ffdecc','#fff3df'] : ['#d77b9b','#f99096','#ffb18e']
  for (const [position, altitude, size, palette] of [
    [-0.05,0.52,0.18,high], [0.28,0.6,0.08,high],[0.8,0.46,0.23,high],
    [0.61,0.68,0.1,mid],[-0.06,0.73,0.29,mid],[0.78,0.73,0.21,mid],
    [0.19,0.82,0.14,low],[0.69,0.85,0.16,low],
  ]) cloud(p, Math.round(position*width), Math.round(horizon*altitude), Math.round(size*width), palette, rand)

  for (let i = 0; i < width / 8; i++) {
    rect('#ffd69a77', rand(0,width), horizon-rand(1,17), rand(4,26))
  }

  // Bands of reflected sky break up into cooler, longer ripples in the foreground.
  rect(p.gradient(horizon, height, day ? [
    [0,'#8bc2cd'],[0.08,'#5795b0'],[0.32,'#29567a'],[1,'#142d54'],
  ] : [
    [0,'#cc829e'],[0.05,'#77639d'],[0.15,'#39568a'],[0.36,'#213d71'],
    [0.65,'#142d54'],[1,'#0c1936'],
  ]), 0,horizon,width,height-horizon)
  for (let y = 0; y < height-horizon; y++) {
    for (let i = 0; i < width/7; i++) {
      const x = rand(-16, width)
      const shine = Math.abs(x - width*0.68 + rand(-18,18)) < 22 || Math.abs(x - mx + rand(-18,18)) < 12
      const color = y < 25 && shine ? '#ffba965e' : rand() ? '#95bbee21' : '#101f5424'
      rect(color,x,horizon+y,rand(1, 4+Math.floor(y/8)),y>60 ? rand(1,2) : 1)
    }
  }
  cliffs(p,width,horizon,rand)
  // Low offshore rocks.
  for (let i = 0; i < 9; i++) {
    const x = rand(0, Math.floor(width * 0.20)) + (rand() ? Math.floor(width * 0.80) : 0)
    const y = horizon+rand(9,53)
    if (Math.abs(x-width/2-139)<28 && y>horizon+18) continue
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
