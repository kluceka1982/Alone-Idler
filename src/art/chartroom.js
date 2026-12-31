import { knot } from './ground.js'
import { random, surface, weatherSurface } from './pixels.js'
import { sketch } from './charts.js'
import { panorama } from './album.js'
import { surveySubject } from '../game/surveys.js'
import { glass } from './interior.js'
import { createGlassRain, createWinterGlass, fogGlass } from './glass.js'
import { surfaceLight, windowReach, windowSlant } from './lighting.js'
import { binding, oak as joinery, stud } from './roomMaterials4.js'
import { compassRose } from './compass.js'
import { lightOn } from '../game/lights.js'
import { wickFlame } from './candlelight.js'

const ink='#201a25', dark='#42232a', oak='#8c492f', honey='#dc9050', gold='#efb457', light='#ffe7a9'

// Reuse the actual drawings, including the coast profile unique to each year.
// Only the four sheets facing the camera need a decoded image.
const pictures=new Map()
function sheets(state,page) {
  const visible=state.wall.slice(page*4,page*4+4)
  for(const key of pictures.keys()) if(!visible.includes(key)) pictures.delete(key)
  return visible.map(i=>{
    if(!pictures.has(i)) {
      const sheet=state.surveys[i],img=new Image(280,98)
      const drawing=sheet?panorama(sheet,surveySubject(i,sheet.side)):sketch(i)
      const svg=drawing.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="280" height="98" ')
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
      pictures.set(i,img)
    }
    return pictures.get(i)
  })
}

function bookcase(p,x,y,total) {
  const {rect}=p
  rect(ink,x-5,y-92,64,96)
  rect(dark,x-2,y-90,58,87)
  for(let i=0;i<3;i++) {
    const b=y-7-i*28
    rect(ink,x,b-24,54,24)
    if(p.fine) {
      for(let a=x+4;a<x+54;a+=7) {
        p.fine.rect('#130f1b',a,b-24,.75,24)
        p.fine.rect('#49343c',a+.75,b-21,.25,20)
      }
      rect('#100e1a79',x,b-24,54,4)
    }
    if(total<=i*10 && i===1) {
      for(let j=0;j<3;j++) {
        rect(oak,x+25+j%2*4,b-4-j*4,24,4)
        rect(gold,x+36+j%2*4,b-3-j*4,3,2)
        rect(light,x+26+j%2*4,b-4-j*4,23)
        if(p.fine) {
          const a=x+26+j%2*4,y=b-3-j*4
          rect('#eab876',a,y,19,1.75)
          rect('#945333',a+1,y+.75,13,.25)
          rect('#452329',a+18,y-1,4,3.75)
          rect(gold,a+19,y-.5,.5,2.5)
        }
      }
    }
    for(let j=0;j<10 && i*10+j<total;j++) {
      const a=x+2+j*5,h=16+(j*7+i)%7
      if(p.fine) {
        binding(p.fine,a,b,4.75,h,j+i)
        continue
      }
      rect(['#874034','#2d6060','#916643','#554158'][(j+i)%4],a,b-h,4,h)
      rect('#ffffff30',a,b-h,1,h)
      for(const v of [3,6,h-3]) rect(gold,a,b-v,4)
      rect(light,a+1,b-h+4,2,4)
    }
    rect(oak,x-3,b,60,4)
    rect('#130f1da0',x,b+4,54,2)
    rect(honey,x-3,b,60)
    if(p.fine) joinery(p.fine,x-3,b,60,3.5)
  }
  for(const a of [x-4,x+54]) {
    rect(oak,a,y-92,4,91)
    rect(honey,a,y-91,1,86)
    if(p.fine) {
      rect('#532628',a+2.75,y-90,.75,84)
      for(let j=0;j<20;j++) rect(j%2?'#7c3824':'#eba24c',a+1+(j%3)*.5,y-88+j*4,.25,2+j%5)
      for(const h of [-86,-62,-34,-6]) stud(p.fine,a+1.75,y+h,1)
    }
  }
  rect(dark,x-8,y-97,70,6)
  rect(honey,x-7,y-96,68,2)
  if(p.fine) joinery(p.fine,x-7,y-96,68,4)
  // Brass orrery
  rect(gold,x+18,y-99,18,2)
  p.line(gold,x+22,y-97,x+34,y-124,2)
  p.oval(ink,x+27,y-111,11)
  p.oval('#35626a',x+27,y-111,9)
  p.oval('#91a474',x+24,y-114,5,3)
  p.line(gold,x+16,y-116,x+37,y-106)
  p.line('#c1e0c3',x+21,y-117,x+24,y-119)
  p.rect('#c1e0c3',x+26,y-119,2)
  if(p.fine) {
    const globe=p.fine,a=x+27,b=y-111
    globe.oval('#193749',a,b,10)
    globe.oval('#326370',a-.5,b-.75,9.25)
    globe.oval('#51868a',a-2,b-2,7.25)
    globe.poly('#cbad64',a-8,b-4,a-4,b-8,a+1,b-7,a+2,b-5,a-2,b-4,a,b-2,a-4,b-1,a-4,b+2,a-7,b)
    globe.poly('#d4b674',a,b,a+4,b-2,a+7,b,a+4,b+2,a+3,b+6,a+1,b+7)
    globe.poly('#9c965e',a+2,b+1,a+6,b,a+3,b+4,a+2,b+6)
    for(let i=-6;i<=6;i+=3) {
      const r=Math.sqrt(81-i*i)
      globe.line('#feea9b70',a+i,b-r,a+i,b+r)
      globe.line('#feea9b70',a-r,b+i,a+r,b+i)
    }
    globe.line('#ffc972',a-5,b-7,a-2,b-8,.5)
    globe.line('#462332',a-11,b-5,a+10,b+5,1.75)
    globe.line(gold,a-11,b-5,a+10,b+5,1)
    globe.line(light,a-10,b-5,a+1,b+.25,.5)
    stud(globe,a+6,b-12,1.25)
    globe.rect(dark,a-8,b+12,16,2)
    globe.rect(gold,a-7,b+12,14,.75)
    for(const d of [-1,1]) globe.line(honey,a,b+9,a+d*5,b+12,1)
  }
}

function drawingTable(p,x,y,lit) {
  const {rect,line,poly,oval}=p
  const grain=p.fine??p,rand=random(593)
  oval('#21142196',x,y+45,102,13)
  for(const a of [x-80,x+68]) {
    rect(ink,a,y,12,48)
    rect(oak,a+2,y,7,46)
    rect(honey,a+2,y+5,2,39)
    rect(dark,a-2,y+40,16,6)
    if(p.fine) {
      for(let j=0;j<5;j++) rect(j%2?'#51232b':'#c57339',a+3+j,y+17+j%3,.5,21-j%4)
      rect('#dfa556',a-1,y+40,14,.75)
      rect('#7e3c2a',a-1,y+41,13,3)
      for(const dx of [1,10]) stud(grain,a+dx,y+42,1)
    }
  }
  rect(ink,x-90,y,180,17)
  rect(oak,x-88,y,176,15)
  for(const a of [x-84,x-27,x+30]) {
    rect(dark,a,y+4,53,10)
    rect('#a85933',a+1,y+5,51,7)
    rect(gold,a+24,y+7,5,3)
    grain.rect('#ffdf99',a+24,y+7,3,.75)
    grain.rect('#542828',a+24,y+10,6,.75)
    if(p.fine) {
      joinery(grain,a+1,y+5,51,7)
      for(const dx of [3,49]) stud(grain,a+dx,y+8,1)
      oval(ink,a+26,y+8.5,4,2.25)
      oval(gold,a+26,y+8.25,3.5,1.75)
      oval(dark,a+26,y+8.75,2.75,1)
      rect(light,a+24,y+7,4,.5)
    }
  }
  poly(ink,x-76,y-42,x+76,y-42,x+93,y+4,x-93,y+4)
  poly('#aa5c36',x-74,y-40,x+74,y-40,x+90,y,x-90,y)
  rect(honey,x-90,y,180,2)
  if(p.fine) joinery(grain,x-89,y,178,3)
  for(let i=0;i<6;i++) line(oak,x-74-2*i,y-39+7*i,x+74+2*i,y-39+7*i)
  for(let i=0;i<130;i++) grain.rect(i%2?'#ffcd773f':'#43212655',x+rand(-73,65),y-rand(1,39),rand(2,10))
  // West coast, broken soundings and a compass rose.
  poly('#f7cf8e',x-52,y-36,x+40,y-36,x+49,y-3,x-59,y-3)
  grain.line('#fff0bf',x-50,y-35,x+38,y-35,1)
  grain.line('#8f5c34',x-56,y-3,x+48,y-3,1)
  grain.line('#b180584d',x+3,y-34,x+4,y-4,1)
  grain.line('#fff7d697',x+4,y-34,x+5,y-4,1)
  poly('#997243',x-52,y-35,x-26,y-35,x-18,y-29,x-31,y-27,x-20,y-21,x-35,y-16,x-31,y-9,x-47,y-4,x-58,y-4)
  for(let i=0;i<105;i++) grain.rect('#55372355',x+rand(-47,36),y-rand(5,34),rand(1,3))
  for(let i=0;i<6;i++) grain.line('#99553766',x-48,y-32+5*i,x+38,y-32+5*i)
  for(let i=0;i<9;i++) grain.line('#99553766',x-43+i*9,y-34,x-43+i*9,y-5)
  grain.line('#412d2c',x-25,y-21,x-25,y-27)
  grain.poly('#843a2d',x-27,y-27,x-25,y-30,x-23,y-27)
  for(let i=0;i<=10;i++) rect('#a6432d',x-30+i*5,y-14-Math.sin(i*.42)*6,2)
  oval(oak,x+23,y-25,8,7)
  oval(light,x+23,y-25,7,6)
  line(dark,x+13,y-25,x+33,y-25)
  line(dark,x+23,y-34,x+23,y-16)
  if(p.fine) {
    compassRose(grain,x+23,y-25)
    for(let i=0;i<32;i++) {
      const a=x-17+(i*11%27),b=y-33+(i*7%25)
      rect('#995231',a,b,.5,.5)
      rect('#af7b4e',a+.75,b,.5,.25)
    }
    for(let i=0;i<17;i++) line('#63422bb5',x-45+i,y-32,x-48+i,y-28,.25)
  }
  for(const a of [-51,40]) {
    const b=a<0?-8:9
    line(oak,x+a,y-37,x+a+b,y-6,5)
    line(light,x+a,y-38,x+a+b,y-7,4)
    oval(dark,x+a+b+2,y-3,3,2)
    oval(gold,x+a+b+2,y-3,1)
    if(p.fine) {
      line('#c1874b',x+a+3,y-38,x+a+b+3,y-6,.75)
      line('#fff6c2',x+a+1,y-38,x+a+b+1,y-6,.75)
      oval('#ecc082',x+a+b+2,y-3,2,1.25)
      oval('#77432c',x+a+b+2,y-3,1,.75)
    }
  }
  for(const a of [50,56,62]) {
    line(dark,x+a,y-30,x+a+12,y-11,6)
    line(light,x+a,y-30,x+a+12,y-11,5)
    oval(oak,x+a+14,y-7,3,2)
    oval(dark,x+a+14,y-7,1)
    rect('#b34029',x+a+5,y-22,5,3)
    if(p.fine) {
      line('#fff6cd',x+a+1,y-29,x+a+12,y-11,.5)
      line('#cf8e54',x+a+4,y-29,x+a+15,y-11,.75)
      oval('#ffd789',x+a+14,y-7,2.25,1.5)
      oval('#8e4c33',x+a+14,y-7,1.5,.75)
      oval('#882737',x+a+8,y-21,1.5)
      oval('#ef6834',x+a+7.75,y-21.25,1)
      rect(light,x+a+7.25,y-22,.75,.5)
    }
  }
  for(const d of [-8,10]) {
    grain.line('#79442470',x-14,y-21,x+d-8,y-8,1)
    grain.line('#79442499',x+d-8,y-8,x+d-13,y-7,1)
  }
  for(const d of [-8,10]) {
    line(dark,x-8,y-24,x+d-8,y-8,2)
    line(gold,x-8,y-24,x+d-8,y-8)
  }
  oval(oak,x-8,y-24,3)
  oval(light,x-8,y-24,1)
  rect(ink,x-70,y-16,9,8)
  rect(gold,x-69,y-17,7,2)
  line(dark,x-65,y-15,x-73,y-39)
  line(light,x-69,y-27,x-73,y-39,2)
  // Oil lamp
  oval(ink,x+58,y-34,10,3)
  rect(gold,x+52,y-41,13,7)
  oval(lit?'#ae6933':'#34465a',x+58,y-50,7,10)
  oval(lit?light:'#59768a',x+58,y-50,5,9)
  rect(dark,x+52,y-60,13,3)
  rect(gold,x+55,y-63,7,3)
  grain.line('#fff8d5',x+54,y-54,x+54,y-47,.75)
  grain.rect('#fff0ad',x+53,y-40,5,1)
  if(p.fine) {
    stud(grain,x-7.5,y-23.5,2.25)
    for(const d of [-8,10]) {
      line(light,x-7.75,y-23,x+d-7.75,y-9,.5)
      line('#32303a',x+d-7,y-9,x+d-7,y-6,.75)
    }
    rect('#405564',x-69,y-15,7,5)
    rect('#9bb1a5',x-68,y-14,.75,3)
    oval(ink,x-66,y-16,3,1)
    for(let i=0;i<12;i++) {
      const a=x-72+i*.25,b=y-38+i
      line(honey,a,b,a-2,b+3,.5)
      line('#fff4c2',a,b,a+1.75,b+1,.75)
    }
    for(const d of [-1,1]) {
      line(dark,x+58+d*6,y-57,x+58+d*6,y-41,1.5)
      line(gold,x+58+d*6,y-57,x+58+d*6,y-41,.5)
      line('#8d401c',x+58,y-49,x+58+d*5,y-57,.5)
      line('#ab5728',x+58,y-49,x+58+d*5,y-41,.5)
    }
    for(const b of [-59,-42,-37]) {
      rect(dark,x+50,y+b,16,2)
      rect(honey,x+51,y+b,14,1.25)
      rect(light,x+52,y+b,8,.5)
      for(const a of [52,63]) stud(grain,x+a,y+b+.5,.625)
    }
    if(lit) oval('#ffb435',x+58,y-46,2.5,4)
    if(lit) oval('#ffffdf',x+58,y-47,1.25,3.5)
    rect('#fffcdf',x+53.5,y-55,.75,7)
    for(let i=0;i<5;i++) rect(dark,x+55+i*1.5,y-62,.75,2)
    rect(light,x+54,y-63,9,.5)
  }
}

export function chartLayout({w,h,skyInset=0}) {
  const x=Math.floor(w*.5),y=Math.floor(h*.64)
  const pane={x:Math.max(9,Math.floor((x-125)/2))+2,y:y-110,width:47,height:78,cols:2,rows:2,cameraScale:.48}
  const wallTop=Math.max(skyInset+5,y-119-Math.floor((h-284)*.19))
  const wallScale=Math.max(.5,Math.min(1,(y-54-wallTop)/65))
  // Keep the cabinet on the floor, beyond the right edge of the tabletop.
  const shelfScale=Math.min(1,(w-x-99)/70)
  const shelfX=Math.max(x+96,w-pane.x-59)
  const rollsX=Math.min(pane.x-2,x-141)
  return {x,y,pane,wallTop,wallScale,shelfScale,shelfX,rollsX,table:{x,y:y-7,width:158,height:43}}
}

let cache
function room(p,w,h,total,{x,y,pane,wallTop,wallScale,shelfX,shelfScale}) {
  const {rect,line,poly,oval}=p, rand=random(132)
  const grain=p.fine??p
  rect(p.gradient(0,h,[[0,'#2d1c28'],[.42,'#874837'],[1,'#291825']]),0,0,w,h)
  for(let a=0;a<w;a+=14) {
    rect('#22152288',a,0,2,y)
    rect('#d786463b',a+2,0,1,y)
    for(let i=0;i<9;i++) rect('#34132644',a+rand(4,12),rand(0,y),1,rand(6,29))
    for(let i=0;i<36;i++) {
      const u=a+rand(2,13),v=rand(0,y-18)
      grain.line(i%3?'#1e16252b':'#ffce7635',u,v,u+rand(-1,1),v+rand(2,18))
    }
    const knot=rand(18,y-16)
    oval('#33172765',a+7,knot,2,4)
    oval('#de794839',a+7,knot-1,1,2)
  }
  for(let b=y;b<h;b+=11) {
    rect(ink,0,b,w,2)
    rect('#bd6337',0,b+2,w,1)
    for(let a=rand(0,53);a<w;a+=59) {
      rect(ink,a,b,1,12)
      rect('#ffffff15',a+2,b+rand(4,9),rand(9,53))
      if(p.fine) {
        if(Math.sin(a+b)>.1) knot(grain,a+28+16*Math.sin(a),b+6.5+Math.cos(b),2+Math.cos(a))
        grain.line('#efae7085',a+1,b+2,a+49,b+2,.25)
        grain.line('#210f2294',a+1,b+10.5,a+56,b+10.5,.5)
        for(let i=0;i<16;i++) {
          const v=b+3+(i*5%29)/4
          grain.rect(i%3?'#1e101e66':'#e386503d',a+2+i*19%39,v,3+i*5%14,.25)
        }
        for(const z of [4,9]) {
          grain.oval('#21131d',a+2,b+z,.75)
          grain.rect('#ba784a',a+1.5,b+z-.5,.75,.25)
        }
      }
    }
  }
  for(const b of [30,y-37,y-11]) {
    rect(ink,0,b,w,10)
    rect(dark,0,b+1,w,7)
    rect(oak,0,b+1,w,2)
    if(p.fine) joinery(grain,0,b+1,w,7)
  }
  for(const a of [5,w-16,x-75,x+65]) {
    rect(ink,a,0,11,y)
    rect(dark,a+1,0,8,y-2)
    rect(oak,a+1,0,2,y-3)
    if(p.fine) {
      rect('#d2874a',a+1,0,.5,y-3)
      for(let j=0;j<y/3;j++) rect(j%2?'#9e563555':'#190e1c66',a+2+j*7%25/4,3*j,.5,2+j%7)
    }
    for(const b of [30,y-37]) {
      rect(ink,a,b-5,11,19)
      rect('#695047',a+1,b-4,9,16)
      if(p.fine) {
        rect('#d69b62',a+1,b-4,9,.5)
        rect('#a8764f',a+1,b-3,.5,14)
      }
      for(const d of [-2,9]) {
        if(p.fine) stud(grain,a+5,b+d,1.75)
        else {
          oval(dark,a+5,b+d,2)
          rect(gold,a+5,b+d-1,2)
        }
      }
    }
  }
  const a=pane.x-2, z=pane.y
  rect(ink,a-3,z-5,57,90)
  rect(honey,a,z-2,51,84)
  p.ctx.clearRect(pane.x,z,pane.width,pane.height)
  rect('#ffe1a3',a+1,z,1,78)
  rect('#381f26',a+49,z,2,78)
  rect(dark,a+24,z,3,78)
  rect(dark,a,z+36,51,3)
  rect(ink,a-6,z+78,63,6)
  rect(honey,a-6,z+78,63,2)
  if(p.fine) {
    joinery(grain,a-5,z+78,61,4)
    joinery(grain,a-2,z-5,56,4)
    rect('#eeab62',a+24,z,.5,78)
    rect('#995231',a+26,z,.5,78)
    rect('#eeab62',a,z+36,51,.5)
    rect('#874329',a,z+38,51,.5)
    for(const d of [0,48]) {
      for(const b of [6,64]) {
        rect(ink,a+d,z+b,3,7)
        rect('#4a655e',a+d+.25,z+b+.25,2.5,6.5)
        for(const h of [1,5]) stud(grain,a+d+1.5,z+b+h,.75)
      }
    }
    stud(grain,a+25.5,z+37,1.25)
  }
  p.ctx.save()
  p.ctx.translate(shelfX,y)
  p.ctx.scale(shelfScale,shelfScale)
  oval('#21142196',35,4,35,3)
  bookcase(p,8,0,total)
  p.ctx.restore()
  p.ctx.save()
  p.ctx.translate(x,wallTop)
  p.ctx.scale(wallScale,wallScale)
  for(const b of [0,37]) for(const i of [-1,1]) {
    rect(dark,34*i-28,b,56,3)
    if(p.fine) joinery(grain,34*i-28,b,56,2.75)
    for(const d of [-22,22]) {
      if(p.fine) stud(grain,34*i+d,b+1,1)
      else oval(gold,34*i+d,b+1,1)
    }
  }
  p.ctx.restore()
}

function furniture(p,x,y,a,lit) {
  const {rect,oval,line}=p,rand=random(58)
  oval('#130e2180',a+29,y+45,23,4)
  for(let i=0;i<6;i++) {
    const b=y-15+rand(0,19)
    line('#a46a42',a+15+i*4,b,a+21+i*3,y+28,5)
    line(light,a+16+i*4,b,a+22+i*3,y+28,3)
    oval(oak,a+17+i*4,b,2,1)
    if(p.fine) {
      const u=a+17+i*4,v=a+23+i*3
      line('#c18548',u+1,b,v+1,y+26,.75)
      line('#fff9cc',u-1,b,v-1,y+26,.5)
      oval('#ffdc97',u,b,2.25,1)
      oval('#9b5031',u,b,1.75,.625)
      rect('#ffe5a7',u-1,b-.25,1,.5)
      const m=u+(v-u)*.3
      rect(i%2?'#aa442d':'#3b6a65',m-1.75,b+7,4,2)
      rect('#ffcf7e',m-1.75,b+7,4,.5)
    }
  }
  rect(dark,a+13,y+15,32,31)
  for(let i=0;i<6;i++) rect(oak,a+14+i*5,y+16,4,27)
  for(const b of [16,38]) rect(oak,a+13,y+b,32,3)
  if(p.fine) {
    for(let i=0;i<6;i++) {
      const x=a+14+i*5
      rect(honey,x+.5,y+18,.5,21)
      rect('#502529',x+3,y+18,.75,21)
      for(let j=0;j<6;j++) rect('#622e26',x+1+j%2,y+20+j*3,.25,2)
    }
    for(const b of [16,38]) {
      rect(ink,a+12,y+b,34,4)
      rect('#48736f',a+12.5,y+b+.5,33,2.75)
      rect('#b4c8a9',a+13,y+b+.5,32,.5)
      for(let x=15;x<46;x+=7) stud(p.fine,a+x,y+b+1.5,1)
    }
  }
  drawingTable(p,x,y+12,lit)
}

function windowLight(p,{pane,x:desk,y:floor},frame,levels,h) {
  const {ctx}=p,{sun,moon,flash}=levels
  const y=pane.y+83
  const slope=.55*windowSlant(frame.sky,levels)
  const limit=floor+(h-floor)*windowReach(frame.sky)
  const warm=sun>moon+flash
  const rain=Math.min(1,frame.rain*1.6)
  const direct=Math.min(1,(sun+.62*moon)*(1-rain)+flash)
  ctx.save()
  ctx.globalAlpha=direct
  if(direct>0) {
    // Both muntins interrupt the light. The gap widens with distance.
    const color=p.gradient(y,limit,warm?
      [[0,'#ffe7a35c'],[.46,'#ffd5833a'],[1,'#ffd58200']]:
      [[0,'#c7e9ff59'],[.46,'#b4ddff38'],[1,'#a5cbff00']])
    const gap=floor+Math.round((limit-floor)*.36)
    for(const [a,b] of [[y,gap],[gap+5,limit]]) for(const offset of [0,25]) {
      const start=pane.x+offset
      const left=start+(a-y)*slope, end=start+(b-y)*slope
      p.poly(color,left,a,left+22,a,end+22,b,end,b)
      if(p.fine) {
        p.fine.poly(color,left+.75,a,left+2,a,end+2,b,end+.75,b)
        p.fine.poly(color,left+19,a,left+19.5,a,end+19.5,b,end+19,b)
      }
    }
    // Each foot blocks the beam along the same projection as the panes.
    const foot=floor+60, dx=(limit-foot)*slope
    for(const leg of [desk-80,desk+68]) {
      const edge=pane.x+(foot-y)*slope
      if(foot>=limit || leg+12<edge || leg>edge+47) continue
      p.poly('#15172f73',leg,foot,leg+12,foot,leg+dx+14,limit,leg+dx-2,limit)
    }
  }
  ctx.globalAlpha=.25+.34*levels.twilight+.24*rain
  p.glow(pane.x+24,y+rain*20,53+rain*21,warm?'#ffcd7863':'#79bced63')
  ctx.restore()
}

export function drawChartroom(front,world,c,state,page) {
  const {w,h,skyInset=0}=world, {ctx}=front
  const total=state.workshop?.bound.length??0
  const lit=lightOn(c.fixtureLights,'chartroom')
  const key=[w,h,!!front.fine,total,skyInset,lit].join()
  if(cache?.key!==key) {
    const make=front.fine?weatherSurface:surface,layout=chartLayout(world)
    const {x,pane,rollsX}=layout
    const base=make(w,h), desk=make(x+110,128), shade=make(x+110,128)
    room(base,w,h,total,layout)
    furniture(desk,x,56,rollsX,lit)
    // Shade the furniture without dimming the window and floor a second time.
    shade.ctx.drawImage(desk.canvas,0,0,x+110,128)
    shade.ctx.globalCompositeOperation='source-in'
    shade.rect('#101632',0,0,x+110,128)
    cache={key,base,desk,shade,layout,drops:createGlassRain(pane),winter:createWinterGlass(pane)}
  }
  const {base,desk,shade,layout,drops,winter}=cache,levels=surfaceLight(c)
  const {x,y,pane,wallTop,wallScale}=layout
  ctx.save()
  ctx.translate(pane.x,pane.y)
  ctx.beginPath()
  ctx.rect(0,0,pane.width,pane.height)
  ctx.clip()
  glass(front,pane,c,drops)
  if(c.fog) fogGlass(front,pane,c,false)
  winter(front,c)
  ctx.restore()
  ctx.drawImage(base.canvas,0,0,w,h)
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  const dim=Math.max(0,levels.twilight-.24*levels.moon)*(1-.65*levels.flash)
  ctx.globalAlpha=.66*dim
  front.rect('#101632',0,0,w,h)
  ctx.restore()
  windowLight(front,layout,c,levels,h)
  ctx.drawImage(desk.canvas,0,y-56,x+110,128)
  ctx.save()
  ctx.globalAlpha=.27*dim
  if(dim) ctx.drawImage(shade.canvas,0,y-56,x+110,128)
  ctx.globalAlpha=.14+.46*dim
  front.glow(x-60,y+47,78,'#101327cd')
  ctx.globalAlpha=Math.min(1,.6*levels.moon+levels.flash)
  front.glow(x-38,y-4,73,'#b1daff78')
  front.rect('#dcf4ff99',x-72,y+7,81,1)
  if(!lit) levels.lamp=0
  ctx.globalAlpha=lit?.36+.64*levels.lamp:0
  front.glow(x+58,y-38,56+Math.sin(c.time*3)*2,'#ffa32e9c')
  ctx.translate(x+33,y-6)
  ctx.scale(1,.38)
  front.glow(0,0,57,'#ffb434a1')
  ctx.restore()
  if(lit && front.fine) wickFlame(front.fine,x+58,y-33,11,c.time)
  else if(lit) front.oval('#fffad5',x+58,y-38,2,5)
  // Four light levels on brass. Keep paper, handwriting and frames clear.
  ctx.save()
  ctx.globalAlpha=Math.round(3*Math.min(1,levels.lamp+.48*levels.moon+levels.flash))/3
  for(const handle of [x-60,x-3,x+54]) {
    front.rect('#fff1af',handle,y+19,2)
    if(front.fine) front.fine.rect('#fffceb',handle+1,y+19,1,.5)
  }
  front.rect('#fff6c4',x-9,y-13,2)
  ctx.restore()
  ctx.save()
  ctx.translate(x,wallTop)
  ctx.scale(wallScale,wallScale)
  sheets(state,page).forEach((img,i)=>{
    const a=i%2?34:-34,b=Math.floor(i/2)*37
    front.rect('#170f206b',a-30,b+1,65,30)
    front.rect(ink,a-32,b-2,64,29)
    front.rect('#ca8440',a-31,b-1,62,27)
    front.rect('#ffdfa2',a-29,b+1,58,23)
    if(img.naturalWidth) front.ctx.drawImage(img,a-28,b+3,56,20)
    front.rect(light,a-30,b-1,60)
  })
  ctx.restore()
}
