import { random } from './pixels.js'

const ink = '#171a37'
const gold = '#ffb452'
const light = '#fff197'
const slate = '#373555'

function windowLight(p,x,y,w,h) {
  p.rect(ink,x-1,y-1,w+2,h+2)
  p.rect('#ce5736',x,y,w,h)
  p.rect(gold,x,y+1,w,h-1)
  p.rect(light,x,y+1,w-1,h-2)
  if (w >= 5) p.rect('#9c4735',x+2,y,1,h)
  p.rect('#df9a6b',x-1,y+h,w+2)
  p.glow(x+1,y+2,7,'#ffb2395e')
}

export const LAMP_X = -12
export const LAMP_Y = -94

export function tower(p, lit) {
  const { ctx, rect, poly, line, oval } = p
  ctx.save()
  ctx.translate(LAMP_X, 0)
  const rand = random(864)
  const bricks = ['#e8c19c','#ffdfae','#dca993','#b2a1ab','#847799','#665f86']
  const paint = ['#f57650','#f04e3e','#d53e3d','#ab3545','#802b49','#562444']
  // Draw the taper and the curved lower edge of each painted stripe.
  for (let y = -81; y < -7; y++) {
    const radius = 10 + Math.floor((y+80)*0.084)
    rect(ink,-radius-1,y,radius*2+3)
    for (let x = -radius; x <= radius; x++) {
      const t = x/radius
      const shade = t < -0.8 ? 0 : t < -0.36 ? 1 : t < 0.06 ? 2 : t < 0.36 ? 3 : t < 0.78 ? 4 : 5
      const band = y + Math.round(2.4*t*t)
      const palette = band < -55 && band >= -68 || band < -25 && band >= -39 ? paint : bricks
      rect(palette[shade],x,y)
      if (rand(0,86) === 0) rect('#51245140',x-1,y,2)
    }
  }
  rect('#35204477',-10,-81,21,5)
  rect('#30213e55',-11,-76,23,2)
  for (const y of [-73,-51,-31]) {
    windowLight(p,-5,y,3,6)
    rect(ink,-6,y+6,5)
    rect('#463553',7,y+1,2,5)
  }
  rect(slate,-18,-12,37,5)
  rect('#867282',-18,-12,37)
  oval(ink,0,-18,5,5)
  rect(ink,-5,-18,11,10)
  rect('#883e36',-4,-18,8,10)
  for (let x=-3;x<=3;x+=2) rect('#55283a',x,-17,1,9)
  rect(gold,2,-14)
  windowLight(p,-2,-20,4,3)
  windowLight(p,-12,-19,3,4)
  // Iron gallery, lantern room and copper cap.
  poly(ink,-17,-84,18,-84,11,-78,-10,-78)
  rect('#513955',-14,-82,28,2)
  rect(ink,-18,-85,37,3)
  rect('#9e6670',-17,-84,34)
  rect(ink,-17,-90,35)
  for (let x=-16;x<=16;x+=4) rect(ink,x,-90,1,6)
  rect(ink,-11,-102,23,17)
  rect(lit ? '#eb631e' : '#363356',-9,-100,19,12)
  if (lit) {
    rect('#ffaf24',-8,-99,17,10)
    rect('#ffde56',-6,-99,13,9)
    rect('#fff4ab',-4,-99,9,10)
    rect('#fffde4',-2,-98,5,8)
  }
  for (const x of [-10,-6,6,10]) rect('#542538',x,-101,1,14)
  rect('#7e3a42',-9,-87,19)
  rect(ink,-13,-103,27,3)
  rect('#b75744',-11,-102,23)
  poly(ink,-13,-102,-9,-107,0,-112,10,-107,14,-102)
  poly('#d4453c',-11,-103,-6,-107,0,-110,9,-105,11,-103)
  poly('#77223d',1,-110,10,-104,10,-103,4,-103)
  line('#ff8c51',-8,-104,-1,-109)
  rect(ink,-1,-114,3,4)
  rect(ink,0,-121,1,8)
  rect('#ffa951',-1,-121,3,2)
  ctx.restore()
}

export function cottage(p) {
  const { rect, poly, line } = p
  rect(ink,11,-35,49,26)
  rect('#ab7c81',12,-34,47,23)
  for (let y=-30;y<-10;y+=3) rect('#795574',12,y,47)
  rect(ink,42,-53,7,18)
  rect('#a04b4c',43,-52,3,12)
  rect(ink,41,-54,9,3)
  rect('#ea8663',42,-54,7)
  poly(ink,8,-29,20,-46,52,-46,64,-29)
  poly('#922846',10,-31,21,-45,51,-45,61,-31)
  for (let y=-44; y<-31; y+=3) {
    const x = Math.floor((y+45)*0.72)
    rect('#ca3e40',21-x,y,30+x*2,2)
    for(let i=23-x;i<50+x;i+=5) rect('#9e2b45',i,y,1,2)
  }
  rect('#fb7950',20,-45,32)
  rect(slate,10,-30,52,2)
  for (const x of [15,39,50]) windowLight(p,x,-25,6,8)
  poly(ink,8,-29,22,-47,37,-29,35,-29,35,-10,10,-10,10,-29)
  poly('#f2b384',11,-29,22,-42,33,-29,33,-11,11,-11)
  for (let y=-27;y<-11;y+=3) rect('#c28574',11,y,22)
  line('#ea6040',9,-30,21,-45,2)
  line('#76263a',22,-45,35,-30,2)
  line('#ff9c54',9,-31,21,-46)
  windowLight(p,20,-35,5,5)
  rect(ink,14,-24,8,13)
  rect('#75303b',15,-23,6,12)
  windowLight(p,16,-22,4,5)
  windowLight(p,25,-24,5,7)
  rect(slate,9,-12,51,3)
  rect('#f8ae68',14,-12,8)
  rect('#aa5547',13,-11,10)
}
