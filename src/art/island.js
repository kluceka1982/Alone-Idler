import { random, surface } from './pixels.js'
import { tower, cottage, LAMP_X } from './buildings.js'

const dark = '#111a36'
const pines = [[-80,6,26],[-70,3,42],[-58,0,34],[-50,-5,52],[-36,-6,33],[64,-1,35],[74,4,25]]

function pine(p, x, y, height, rand) {
  p.rect(dark,x-1,y-height+3,3,height)
  for (let i=0; i<5; i++) {
    const top = y - height + Math.round(i*height*0.13)
    const half = Math.floor(height*(0.09+i*0.025))
    const base = top + Math.round(height*0.34)
    p.poly('#102440',x,top,x-half-1,base,x+half+1,base)
    p.poly('#1e4750',x,top,x-half,base-1,x+1,base-5)
    for (let k=0;k<half;k++) {
      p.rect('#337061',x-k,top+Math.floor(k*(base-top)/half),2,2)
      p.rect('#102440',x+rand(-half,half),base-1,2,rand(1,4))
    }
  }
}

function boulder(p,x,y,w,h,rand) {
  const top = y-h
  const side = x+Math.floor(w*0.64)
  const mid = top+Math.floor(h*0.4)
  p.poly(dark,x,y,x+1,mid,x+3,top,side,top-1,x+w,mid,x+w+2,y)
  p.poly(rand()?'#343658':'#292e50',x+1,y-1,x+2,mid,x+4,top,side,top,side-2,y-2)
  p.poly('#1a2143',side,top+1,x+w-1,mid,x+w,y-2,side-4,y)
  p.poly('#525070',x+2,mid,x+3,top,side,top-1,side+1,top+2)
  p.line('#86718a',x+3,top,side-1,top-1)
  p.line('#1d2345',x+4,mid+1,x+3,y-2)
}

function grass(p,x,y,w,rand) {
  for (let i=0; i<w; i++) {
    const top = y + rand(-1,1)
    p.rect('#19394a',x+i,top,1,rand(4,8))
    p.rect(rand()?'#237054':'#27604c',x+i,top,1,rand(2,5))
    p.rect(rand()?'#7fa948':'#509a55',x+i,top,1,2)
    if (!rand(0,4)) p.rect('#aed054',x+i,top-2,1,3)
    if (!rand(0,8)) p.rect(rand()?'#ffbf57':'#ff8466',x+i,top-2,2)
  }
}

function jetty(p, level) {
  const end = level ? 121 : 107
  for (let x=53; x<end; x+=13) {
    p.rect(dark,x,21,4,19)
    p.rect('#753e41',x,22,2,14)
    p.rect('#d57d4c',x,21,4,2)
    p.rect('#c6865a',x,25,4)
  }
  p.rect(dark,47,26,end-45,6)
  p.rect('#8e4b40',47,27,end-45,2)
  for (let x=48; x<end; x+=5) p.rect('#db8553',x,26,4)
  for(const x of level ? [66,92,118] : [92]) {
    p.rect(dark,x,11,2,15)
    p.rect(dark,x-2,10,6,7)
    p.rect('#ffb238',x-1,11,4,5)
    p.rect('#fff591',x,11,2,4)
    p.glow(x+1,13,11,'#ff952e96')
  }
}

export function island(lit, pier) {
  const p = surface(288,192)
  const rand = random(759)
  p.ctx.translate(144,134)
  p.poly(dark,-98,40,-87,14,-68,6,-54,-9,59,-10,76,5,84,38,47,42,-40,44)
  for (let x=-92;x<74;) {
    const w=rand(12,21)
    const edge = Math.max(0,Math.abs(x)-53)
    boulder(p,x,41,w,rand(29,40)-Math.floor(edge*0.44),rand)
    x+=w-2
  }
  for(let x=-104;x<80;) {
    const w=rand(8,21)
    boulder(p,x,rand(40,44),w,rand(7,22),rand)
    x+=w-3
  }
  for(const [x,y,h] of pines) {
    pine(p,x,y,h,rand)
  }
  p.rect('#213644',-53,-10,114,14)
  grass(p,-55,-10,116,rand)
  tower(p,lit)
  cottage(p)
  for(const [x,y,w] of [[-91,14,24],[-80,6,27],[-67,0,28],[-50,-6,30],[24,-9,43],[46,-4,30],[69,4,13]]) {
    grass(p,x,y,w,rand)
  }
  // Winding, stone-edged path down to the landing.
  p.poly('#a26558',-17,-10,20,-10,11,-6,-9,-6,-18,-1,-41,0,-33,-6,-20,-6)
  grass(p,-9,-5,41,rand)
  for (const x of [-4,5,14,17,28,40,52]) {
    for (let k=0;k<rand(4,11);k++) {
      p.rect('#204758',x,1+k,2,2)
      p.rect(k%2?'#35705b':'#43825b',x+k%2,1+k)
    }
  }
  for (let i=0;i<16;i++) {
    const x = i<6 ? -39+i*5 : -11+(i-6)*6
    const y = -5+i*2
    p.rect(dark,x,y,15,4)
    p.rect('#955a54',x,y,14,2)
    p.rect('#e69a6a',x,y,13)
    p.rect('#564158',x-1,y+1,2,3)
    if(i%3===0) grass(p,x-7,y+1,6,rand)
  }
  for (const x of [-81,-73,-65,-57,-49,-41]) {
    const y = -Math.floor((x+81)*0.35)+4
    p.rect(dark,x,y-6,2,8)
    p.rect('#cc7d53',x,y-6,2)
    if(x<-41) p.line('#593747',x,y-4,x+8,y-7)
  }
  jetty(p,pier)
  for (const [x,y,w,h] of [[-111,43,12,6],[-91,45,16,10],[-70,42,18,7],[-58,46,12,6],[-30,45,18,10],[9,43,16,7],[32,46,16,5],[50,44,12,7],[65,43,10,4]]) {
    boulder(p,x,y,w,h,rand)
    p.rect('#81a5c2',x-2,y,w+2)
  }
  return p
}

export function islandShadows(base, shore) {
  const mask = surface(base.width,base.height)
  mask.ctx.translate(144,134)
  let lastMinute
  return (hour,sky) => {
    const minute = Math.floor(hour*60)
    if (minute === lastMinute) return false
    lastMinute = minute
    const ctx = shore.ctx
    ctx.clearRect(0,0,base.width,base.height)
    ctx.drawImage(base,0,0)
    if (!sky.shadowAlpha) return true

    // Project the silhouettes onto the ground from each object's foot.
    // Use one opaque mask so overlapping shadows never darken twice.
    mask.ctx.clearRect(-144,-134,base.width,base.height)
    function cast(x,y,points) {
      const shape = []
      for (const [offset,height] of points) {
        shape.push(Math.round(x+offset+height*sky.shadowX), Math.round(y+height*sky.shadowY))
      }
      mask.poly('#121d48',...shape)
    }
    for (const [x,y,h] of pines) {
      const r = h*0.2
      cast(x,y,[[-1,0],[1,0],[r,h*0.1],[r*0.5,h*0.45],[r*0.7,h*0.45],
        [0,h],[-r*0.7,h*0.45],[-r*0.5,h*0.45],[-r,h*0.1]])
    }
    cast(LAMP_X,-7,[[-16,0],[16,0],[10,73],[18,73],[18,78],[10,78],[10,94],
      [0,105],[-10,94],[-10,78],[-18,78],[-18,73],[-10,73]])
    cast(35,-7,[[-25,0],[25,0],[29,22],[16,39],[14,39],[14,47],[7,47],
      [7,39],[-14,39],[-27,22]])
    ctx.save()
    ctx.globalCompositeOperation = 'source-atop'
    ctx.globalAlpha = sky.shadowAlpha
    ctx.drawImage(mask.canvas,0,0)
    ctx.restore()
    return true
  }
}
