import { lightOn, towerKeys } from '../game/lights.js'
import { chimney, cottageWindows, door, LAMP_Y } from './anchors.js'
import { cottage4, gallery4, galleryRail4, tower4 } from './buildings4.js'
import { clearBehind, random, surface, weatherSurface } from './pixels.js'
import { pool } from './lighting.js'
import { snowyGallery, snowyRoof } from './winter.js'

const ink = '#111724'
const brass = '#e39b53'
const stone = ['#e3c9a5','#c1af9b','#ac9d8b','#90857d','#6d7077','#4c5362']
const paint = ['#9e4c3b','#873931','#723233','#592b30','#482531','#34202a']
const towerWindows=[[-12,-82],[7,-52],[14,-23]]
export const darkWindows={study:false,bedroom:false}

// The bay and the cliffs see the same roofs from opposite sides.
// Keep the chimney cut-outs on a separate sheet, clear of the masonry.
const farViews=new Map()
let roofSnow,farSnow

export function distantLighthouse(p,lit,cover,pattern='1111') {
  if(p.fine) {
    const key=lit+pattern
    if(!farViews.has(key)) {
      const wall=surface(180*4,180*4)
      wall.ctx.translate(150*4,152*4)
      cottage4(wall,darkWindows)
      tower4(wall,pattern)
      gallery4(wall,lit)
      wall.ctx.translate(0,LAMP_Y*4)
      galleryRail4(wall,lit)
      farViews.set(key,wall.canvas)
    }
    p.ctx.drawImage(farViews.get(key),-150,-152,180,180)
    if(cover) {
      if(!farSnow) {
        farSnow=weatherSurface(180,180)
        farSnow.ctx.translate(150,152)
        snowyRoof(farSnow,false,false)
        snowyGallery(farSnow)
      }
      p.ctx.save()
      p.ctx.globalAlpha*=cover
      p.ctx.drawImage(farSnow.canvas,-150,-152,180,180)
      p.ctx.restore()
    }
    return
  }
  const {ctx}=p
  cottage(p,darkWindows)
  tower(p,pattern)
  gallery(p,lit)
  ctx.save()
  ctx.translate(0,LAMP_Y)
  galleryRail(p)
  ctx.restore()
  if(!cover) return
  if(!roofSnow) {
    roofSnow=surface(180,160)
    roofSnow.ctx.translate(150,144)
    snowyRoof(roofSnow,false,false)
    snowyGallery(roofSnow)
  }
  ctx.save()
  ctx.globalAlpha*=cover
  ctx.drawImage(roofSnow.canvas,-150,-144)
  ctx.restore()
}

export function facadeLight(p,{compact},{sky,light,wicks,time=0,rain=0,fixtureLights},{sun,moon,lamp,film,flash},garden) {
  const {ctx,rect,glow}=p
  // Follow the taper and bowed courses of the tower. The bright side
  // changes at noon, while the moon always shines from the left.
  const left=moon+sun*Math.max(0,sky.shadowX)
  const right=sun*Math.max(0,-sky.shadowX)
  for(const s of [-1,1]) {
    const incidence=s<0?left:right
    const rim=s<0 && moon>sun?'#a0d9ff':'#ffe6a3'
    for(let i=0;i<21;i++) {
      const y=-91+i*5,r=19.75+i*.46
      const x=s<0?-r:r-6
      ctx.globalAlpha=incidence*.28
      rect(rim,x,y,6,5)
      ctx.globalAlpha=(incidence*.6+flash*.35)*(.55+.45*film)
      rect(rim,x+(s<0?0:5.25),y,.75,4.75)
      rect(rim,x,y+1,3+i%4,.5)
    }
  }
  ctx.globalAlpha=lamp
  for(const [i,[left,y]] of towerWindows.entries()) {
    if(!lightOn(fixtureLights,towerKeys[i])) continue
    const x=left+2.5
    glow(x,y+3,15,'#ff912a63')
    pool(p,x,y+10,9,2.25,'#ffb445cb')
    rect('#fff2a1',x-5,y+9.5,10,.5)
    for(const s of [-1,1]) rect('#ffbf56',x+s*3.5,y,.5,8.5)
    if(film) {
      ctx.globalAlpha=.6*film
      rect('#ddf5f6',x-5.5,y+9.5,8,.25)
      rect('#a6c1df',x+4,y+9.5,1.75,.25)
      ctx.globalAlpha=lamp
    }
  }
  if(!lightOn(fixtureLights,'porch')) ctx.globalAlpha=0
  glow(9,1,24,'#ff932963')
  pool(p,7,17,18,4,'#ffad427e')
  ctx.save()
  if(compact) ctx.scale(.78,1)
  for(const [x,room] of cottageWindows) {
    ctx.globalAlpha=lamp*(wicks?.[room].brightness??1)
    if(!ctx.globalAlpha) continue
    glow(x+5.5,1,20,'#ff842553')
    pool(p,x+5.5,8,11,3,'#ffbd519d')
    rect('#ffe797',x-1,7.75,13,.75)
    for(const a of [x-2.5,x+13.25]) rect('#ffb050b3',a,-8,.5,15)
    for(const y of [12,16]) rect('#f79b4877',x-1,y,12,.5)
  }
  // The light layer already uses quarter pixels. Drops remain visible
  // on dark glass, independently of the room's candle.
  if(film) {
    for(const [x] of cottageWindows) {
      ctx.globalAlpha=film*.75
      rect('#d4e5e9',x-2,7.75,9,.25)
      rect('#b7e0ef',x+9.5,7.75,3,.25)
      if(!rain) continue
      for(let j=0;j<6;j++) {
        const u=(time*(.21+j*.04)+j*.377-x*.05)%1
        ctx.globalAlpha=rain*Math.sin(Math.PI*u)*.85
        const a=x+.75+j*1.75,b=-8+u*14
        rect('#7fb7d2',a,b,.25,1.25)
        rect('#fcfffe',a,b+1,.5,.5)
      }
    }
  }
  ctx.restore()
  if(garden) clearBehind(p,garden,4)

  // Only the near half of the sweep strikes the front rail.
  if(light.power && light.dz>0) {
    const x=light.dx*26
    ctx.globalAlpha=light.power*light.exposure*light.dz
    glow(x,LAMP_Y+12,21,'#ffac339f')
    for(let a=-27;a<=27;a+=.5) {
      const d=Math.abs(a-x)/(5+light.spread*33)
      if(d>=1) continue
      ctx.globalAlpha=light.power*light.exposure*light.dz*(1-d)
      const fall=Math.round(9*(a/28)**4)/4
      for(const h of [5.25,10.5,14.75]) rect('#fff4ae',a,LAMP_Y+h+fall,.5,.75)
    }
  }
}

// Keep pools of light around inhabited windows as the unlit masonry cools.
export function houseShade(house,layout,plot,scale=1,roomLights) {
  const {originX,originY,compact}=layout
  const {width,height}=house.canvas
  const shade=surface(width,height)
  const {ctx,rect,glow}=shade
  ctx.drawImage(house.canvas,0,0)
  ctx.globalCompositeOperation='source-in'
  rect('#08152a',0,0,width,height)
  ctx.scale(scale,scale)
  ctx.translate(originX,originY)
  ctx.globalCompositeOperation='destination-out'
  function pool(x,y,radius) {
    glow(x,y,radius,'#ffffffff')
    glow(x,y,radius*0.65,'#ffffffff')
  }
  for(const [i,[x,y]] of towerWindows.entries()) if(lightOn(layout.fixtureLights,towerKeys[i])) pool(x+2,y+4,18)
  if(lightOn(layout.fixtureLights,'porch')) pool(9,-2,32)
  if(lightOn(layout.fixtureLights,'middleWindow')) pool(-12,-34,29)
  if(compact) ctx.scale(0.78,1)
  for(const [x,room] of cottageWindows) if(roomLights?.[room]!==false) pool(x+5,-1,25)
  if(plot===2 && lightOn(layout.fixtureLights,'greenhouse')) pool(-128,3,44)
  return shade
}

function windowLight(p,x,y,w,h,lit=true) {
  const {rect,oval} = p
  const centre=x+Math.floor(w/2)
  oval('#736257',centre,y,Math.floor(w/2)+3,6)
  oval('#d7ba92',centre,y,Math.floor(w/2)+3,5)
  oval(ink,centre,y,Math.floor(w/2)+2,4)
  rect(ink,x-2,y,w+4,h+1)
  glazing(p,x,y,w,h,lit)
  rect(ink,x-3,y+h,w+6,2)
  rect('#ad8965',x-2,y+h,w+3)
}

export function glazing({rect,glow},x,y=-8,w=11,h=15,lit=true) {
  if(w===11) {
    rect(lit?'#ffbd50':'#455a77',x+2,y-3,7)
    rect(lit?'#ffe398':'#6286a2',x+4,y-4,3)
    rect('#542f29',x+5,y-4,1,2)
  }
  rect(lit?'#c16a31':'#152035',x,y-1,w,h+1)
  rect(lit?'#ffbc4c':'#23354e',x+1,y,w-2,h)
  rect(lit?'#ffe398':'#324965',x+1,y+1,w-2,h-2)
  rect(lit?'#ffeab0':'#455a77',x+1,y-2,w-2,2)
  rect(lit?'#fff4ab':'#6286a2',x+1,y+2,1,h-3)
  if(w>7) for(const dx of [2,w-3]) rect('#683326',x+dx,y-1,1,h)
  rect('#542f29',x+Math.floor(w/2),y-1,1,h+1)
  for(let i=2;i<h;i+=4) rect('#532f29',x,y+i,w)
  if(lit) glow(x+w/2,y+h/2,h+6,'#ffb03d35')
}

export function lantern(p,x,y,hanging=false,lit=true) {
  const {rect,glow,poly} = p
  if(lit) glow(x,y,23,'#ff93274c')
  rect(ink,x-4,y-4,9,10)
  poly(ink,x-6,y-4,x,y-9,x+7,y-4)
  rect(ink,x-1,y-10,3,3)
  if(hanging) {
    rect(ink,x,y-12,1,3)
    rect(brass,x-1,y-10,3,2)
    rect(ink,x,y-10)
    rect(brass,x,y+7)
  } else rect('#ffd9a1',x-1,y-9)
  rect('#38252b',x-3,y+5,7,2)
  rect('#ad522e',x-2,y-7,5)
  rect('#da8447',x-3,y-6,7)
  rect(brass,x-3,y-5,7)
  rect('#497870',x-4,y-4,9)
  rect(lit?'#ff932f':'#324965',x-3,y-3,7,7)
  rect(lit?'#fff4ab':'#486479',x-2,y-2,5,6)
  rect(lit?'#fffde3':'#90afa8',x,y-1,1,3)
  for(const i of [-2,2]) rect('#884427',x+i,y-3,1,7)
  rect('#efb85c',x-3,y+4,7)
  if(lit) glow(x,y,8,'#ffb53660')
}

export function tower(p,pattern='1111') {
  const {rect,line,poly,glow} = p
  const rand = random(864)
  for (let y=-95;y<20;y++) {
    const radius = 20+Math.floor((y+95)*0.092)
    rect(ink,-radius-1,y,2*radius+3)
    for (let x=-radius;x<=radius;x++) {
      const t = x/radius
      const shade = t < -0.91 ? 2 : t < -0.7 ? 1 : t < -0.29 ? 0 : t < 0.1 ? 1 : t < 0.46 ? 2 : t < 0.75 ? 3 : t < 0.92 ? 4 : 5
      const row = y+Math.round(3*t*t)+100
      const colors = row>=32 && row<58 ? paint : stone
      rect(colors[shade],x,y)
      const joint=(x+Math.floor(row/5)*7)%12===0
      if ((row%5===0 || joint) && rand(0,5)) rect(joint?'#1a192b86':'#201c2957',x,y)
      else if(row%5===1 && rand()) rect('#ffedd337',x,y)
      else if(!rand(0,18)) rect(rand()?'#24213588':'#ffe6b873',x,y,rand(1,2))
    }
  }
  rect('#16182777',-20,-95,41,7)
  for(let i=0;i<32;i++) {
    const y=rand(-88,13), x=rand(-19,18)
    line('#231d2e83',x,y,x-1,y+rand(1,3))
    rect('#fdd6a477',x-2,y+2)
  }
  for (const [i,[x,y]] of towerWindows.entries()) windowLight(p,x,y,5,9,pattern[i]==='1')
  rect(ink,-29,16,60,5)
  rect('#796967',-29,16,60)
  const x = door.x
  rect('#e2bd8c',x-9,-6,19,24)
  rect(ink,x-7,-5,15,24)
  rect('#632c27',x-6,-3,13,21)
  for(let i=-5;i<7;i+=3) rect('#391f24',x+i,-3,1,20)
  for(const y of [0,11]) rect('#281f25',x-6,y,13,2)
  rect(brass,x+3,7,2,2)
  rect('#e4bf87',x-10,18,21,2)
  poly(ink,x-15,-6,x,-17,x+16,-6,x+15,-4,x-15,-4)
  poly('#42566a',x-12,-6,x,-15,x+13,-6)
  line('#ffe3a2',x-13,-7,x,-16)
  line(brass,x,-16,x+13,-7)
  rect('#44736d',x-14,-6,29)
  p.oval(ink,x,-10,3)
  rect(brass,x,-12,1,5)
  rect('#ffe3a2',x-1,-11,3)
  for(const d of [-1,1]) line(brass,x,-8,x+d*2,-9)
  for(const a of [-10,9]) {
    rect('#594235',x+a,-4,2,6)
    rect('#f2cd88',x+a,-4,1,5)
  }
  for(let i=0;i<3;i++) {
    rect(ink,x-10-i,18+i*2,21+2*i,2)
    rect('#d0b694',x-10-i,18+i*2,20+2*i)
  }
  ivy(p,-24,18,44)
  rect(ink,4,-15,2,6)
  rect(ink,4,-15,8,2)
  rect(brass,5,-15,6)
  line(ink,5,-10,8,-13)
  lantern(p,9,-2,true,pattern[3]==='1')
  if(pattern[3]==='1') glow(8,3,26,'#ff9b3044')
}

export function gallery(p,lit) {
  const {rect,poly,oval,line} = p
  p.ctx.save()
  p.ctx.translate(0,LAMP_Y)
  rect(ink,-18,-12,37,29)
  rect(lit?'#9c401d':'#303547',-16,-10,33,23)
  if (lit) {
    oval('#f49726',0,1,15,10)
    oval('#ffd75d',0,1,10,9)
    oval('#fff9ca',0,0,5,7)
    for(let i=-6;i<=6;i+=3) rect('#fff9cf88',-14,i,27)
    for(const x of [-14,-9,8,13]) rect('#fff5b9aa',x,-8,1,11)
  }
  for(const x of [-16,-11,-5,5,11,16]) rect(ink,x,-11,1,25)
  for(const y of [-7,6]) rect('#5b3325',-17,y,35)
  poly(ink,-22,-12,-15,-20,-4,-25,4,-25,16,-20,23,-12)
  poly('#893e2d',-19,-13,-13,-20,0,-24,14,-19,20,-13)
  poly('#57303a',2,-24,13,-19,20,-13,7,-13)
  for(const x of [-14,-7,0,7,14]) {
    line(ink,x,-13,x*0.45,-22)
    if(x<=0) line('#f29b55',x+1,-14,x*0.45+1,-20)
  }
  line('#ffba69',-18,-14,-9,-21)
  rect(ink,-21,-13,43,3)
  rect(brass,-19,-12,22)
  rect(ink,-1,-38,3,15)
  oval(ink,0,-29,4,2)
  rect(brass,-3,-30,4)
  p.ctx.restore()
}

export function galleryRail({rect,poly}) {
  for(let x=-26;x<=26;x+=4) rect(ink,x,7,1,10)
  rect(ink,-27,6,55,2)
  rect(ink,-27,11,55)
  rect(ink,-28,15,57,4)
  rect('#63606a',-26,16,48)
  rect('#f5b367',-24,6,11)
  for(const x of [-23,-14,-8,1,10,19]) {
    rect('#32303a',x,12,4,3)
    rect('#8d7259',x,12,3)
    rect('#a48666',x,17)
  }
  for(let x=-23;x<25;x+=6) poly(ink,x,18,x+5,18,x+2,24)
}

function ivy(p,x,base,height) {
  const rand=random(480+x)
  for(let i=0;i<height;i++) {
    const a=x+Math.floor(4*Math.sin(i/6)+i/7)
    const y=base-i
    p.rect('#243029',a,y,2,2)
    const reach=rand(-9,6)
    if(!rand(0,5)) p.line('#192228',a,y,a+reach,y-6)
    const b=a+Math.round(reach*(1-i/height))
    p.rect('#142329',b,y,4,3)
    p.rect(rand()?'#415036':'#283a31',b,y,3,2)
    if(!rand(0,2)) p.rect('#97934e',b,y-1,2)
  }
}

export function cottage(p,roomLights) {
  const {rect,poly,line} = p
  const rand = random(67)
  rect(ink,-136,-28,122,50)
  rect('#a49281',-134,-24,114,43)
  for(let y=-23;y<19;y+=4) {
    for(let x=-133;x<-20;x+=9) {
      const a=x+(y%8)
      rect(['#c4b095','#baa993','#c3ad94'][rand(0,2)],a,y,8,3)
      rect('#695e57',a,y,1,rand(1,3))
      rect('#ffe2bb99',a+1,y,rand(1,5))
      if(rand()) rect('#3a323865',a+rand(1,6),y+2,2)
    }
  }
  rect('#31263377',-134,-25,114,8)
  poly(ink,-145,-21,-123,-47,-19,-50,-15,-21)
  for(let i=0;i<6;i++) {
    const y=-46+i*4
    for(let x=-121-i*3;x<-21;x+=8) {
      rect(rand()?'#364350':'#2a3646',x,y,8,3)
      rect(rand()?'#64717a':'#505c69',x,y,7)
      line('#151e2c',x+1,y,x-1,y+3)
      rect('#bcb4926b',x+2,y+2,rand(1,5))
      if(!rand(0,6)) rect('#bc946e',x,y,3)
    }
  }
  line('#b47e57',-123,-47,-19,-48)
  rect('#44736d',-144,-22,122)
  for(let x=-140;x<-22;x+=7) rect(brass,x,-22)
  for(const x of [-111,chimney.x]) {
    const y=x===chimney.x?chimney.y:-53
    rect(ink,x-5,y,11,18)
    for(let i=0;i<5;i++) {
      rect('#70635d',x-4,y+2+i*3,9,2)
      rect('#aa9276',x-4,y+2+i*3,6,2)
      rect('#503e38',x-3+(i%2)*3,y+2+i*3,1,2)
      rect('#e8c392',x-4+(i%2)*2,y+2+i*3,2)
    }
    for(const offset of [-4,2]) {
      rect(ink,x+offset,y-5,4,6)
      rect('#a35132',x+offset,y-4,2,4)
      rect('#eb8a51',x+offset,y-4,1,3)
      rect('#722e26',x+offset-1,y-2,4)
    }
    rect(ink,x-6,y,13,3)
    rect('#d18448',x-5,y+1,11)
    for(const a of [-4,0,4]) rect('#ffc875',x+a,y+1)
    rect(ink,x-6,y+16,13,2)
    rect('#839c98',x-5,y+16,9)
  }
  for(const [x,room] of cottageWindows) {
    for(const dx of [-8,13]) {
      rect(ink,x+dx,-10,6,19)
      rect('#793a33',x+dx+1,-9,4,17)
      for(let j=-7;j<9;j+=3) rect('#45242c',x+dx+1,j,4)
    }
    windowLight(p,x,-8,11,15,roomLights?.[room])
  }
  for(const x of [-131,-44,-38]) ivy(p,x,18,rand(29,46))
  for(const x of [-85,-60]) {
    rect(ink,x,8,3,12)
    rect('#a45b34',x+1,9,1,10)
    rect('#436763',x-1,19,5)
  }
  for(const [left,y,width] of [[-86,9,29],[-86,12,29],[-87,14,31]]) {
    rect(ink,left-1,y-1,width+2,4)
    rect('#9d4e2f',left,y,width,2)
    rect('#e39a51',left,y,width)
    for(const x of [-84,-59]) rect('#ffde93',x,y)
  }
  poly(ink,-75,11,-72,8,-69,11,-72,14)
  poly('#44736d',-74,11,-72,9,-70,11,-72,13)
  rect('#ffe4a0',-72,10,1,3)
  rect(brass,-73,11,3)
  for(const x of [-85,-58]) {
    rect(ink,x-1,12,4,2)
    rect('#78968b',x-1,12,3)
    rect(ink,x,13,2,3)
    rect(brass,x,14)
  }
}
