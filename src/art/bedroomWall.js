import { shelfRows } from './bedroomLayout.js'
import { plank } from './study.js'
import { random } from './pixels.js'
import { binding, ivyLeaf, stud } from './roomMaterials4.js'

const ink='#100e1d', gold='#ffc065', pearl='#ffe3a2'

function ivy(p,x,y,length,rand) {
  const {rect,oval,line}=p
  let a=x
  for(let i=0;i<length;i+=4) {
    const b=a+rand(-2,2), s=rand(0,1)?1:-1
    line('#838046',a,y+i,b,y+i+4)
    a=b
    if(p.density===4) {
      ivyLeaf(p,a,y+i,s,i)
      ivyLeaf(p,a,y+i+2,-s,i+1)
      continue
    }
    oval('#172031',a+s*3,y+i+1,4,3)
    oval(rand(0,1)?'#2c5748':'#436940',a+s*3,y+i,3,2)
    rect('#9fa350',a+s*3-1,y+i-2,3)
    rect('#5c843e',a+s*4,y+i+2,2,2)
  }
}

function garland({rect,oval,glow,density,line},x,end,y,sag,sleeping) {
  const count=Math.max(2,Math.round((end-x)/16))
  const step=density===4 ? .25 : 1
  const drop=i=>y+step*Math.round(sag*(1-(2*i-1)**2)/step)
  for(let a=x;a<=end;a+=step) {
    const b=drop((a-x)/(end-x))
    rect(ink,a,b,step,density===4?1.75:3)
    rect('#986042',a,b,step,density===4 ? .5 : 1)
  }
  for(let i=1;i<count;i++) {
    const a=Math.round(x+(end-x)*i/count), b=drop(i/count)+6
    rect(ink,a-1,b-5,3,4)
    if(!glow) {
      oval('#384253',a,b,2,3)
      rect('#8491a1',a-1,b-1,1,2)
      continue
    }
    oval('#e89332',a,b,2,3)
    glow(a,b,sleeping?8:17,'#ff912a48')
    glow(a,b,sleeping?4:6,'#ffbe4390')
    oval('#fff1ab',a,b,1,2)
    rect('#fffeda',a,b-1,1,2)
    if(density===4) {
      rect('#eab260',a-1,b-5,2,.5)
      rect('#ab5b26',a-1,b-4,2,.75)
      line('#fffef3',a-1,b-1,a,b+1,.5)
      line('#fffef3',a,b+1,a+1,b-1,.5)
      rect('#fff9ce',a-1.5,b-1,.25,1.5)
      rect('#fee797aa',a-3,b+.25,6,.25)
      rect('#ffffcd',a+.75,b+.5,.25,1.25)
      rect('#ffbe4a',a-.5,b+2.25,1.25,.5)
    }
  }
}

export function candle({rect,oval,glow,density,wicks,flames},x,y,h,sleeping,key) {
  wicks.push({x,y:y-h-2,key})
  if(!flames[key].brightness) glow=null
  oval('#7d3b2b',x,y-1,7,2)
  rect(gold,x-6,y-2,12)
  rect('#c5733c',x-3,y-h,7,h-2)
  rect(pearl,x-3,y-h,5,h-3)
  rect('#fff7c0',x-2,y-h,2,5)
  rect(ink,x,y-h-2,1,3)
  if(!glow) {
    rect('#b9a98e',x-3,y-h,5,h-3)
    rect('#d7cdb5',x-3,y-h,1,h-3)
    return
  }
  if(density!==4) oval('#ff9c20',x,y-h-5,2,4)
  glow(x,y-h-5,sleeping?14:26,'#ff882d68')
  glow(x,y-h-5,sleeping?5:8,'#ffd344b8')
  if(density!==4) rect('#ffffdc',x-1,y-h-7,2,5)
  if(density===4) {
    oval('#fff1b1',x,y-h,3.5,.75)
    rect('#fff6c2',x+1,y-h,.75,h*.6)
    oval('#f3cf83',x+1.25,y-h*.4,1,1.25)
    rect('#9e4825',x-4,y-2,10,.5)
    rect('#fffacc',x-4,y-1.5,4,.5)
  }
}

// A shelf of logbooks, with a little trailing ivy over the brackets.
function shelf(p,x,end,y,rand,row,sleeping,keys) {
  const {rect,oval,line,glow}=p
  for(const a of [x+6,end-9]) {
    rect(ink,a,y,5,16)
    rect('#934628',a+1,y+6,3,8)
    rect(gold,a+1,y+9,2,2)
  }
  rect('#0c0d2080',x+2,y,end-x,11)
  plank(p,x,y,end-x,6)
  const booksEnd=row%3===0 ? end-54 : row%3===1 ? end-8 : end-48
  for(let i=x+3;i<booksEnd;) {
    const h=rand(14,24),w=rand(5,9)
    if(p.density===4) {
      binding(p,i,y,w,h,rand(0,5))
      i+=w
      continue
    }
    rect(ink,i-1,y-h-1,w+1,h+1)
    rect(['#9b412d','#305368','#467055','#a36432','#653347'][rand(0,4)],i,y-h,w-1,h)
    rect('#ffd9996e',i,y-h,1,h)
    for(const k of [3,h-5,h-3]) rect('#efb664',i,y-k,w-1)
    rect('#f1c47d',i+1,y-h+8,w-3,3)
    i+=w
  }
  if(row%3===1) return
  if(row%3===2) {
    for(let i=0;i<3;i++) {
      const a=end-34+i*12,b=y-rand(9,15)
      const glass=['#386865','#34516c','#486842'][i]
      rect(ink,a-3,b-9,7,10)
      rect(glass,a-2,b-7,5,9)
      rect(gold,a-3,b-8,6,2)
      oval(ink,a,b+3,6,6)
      rect(ink,a-6,b+3,13,y-b-3)
      oval(glass,a,b+3,4,5)
      rect(glass,a-4,b+3,9,y-b-4)
      rect('#abd0b9',a-3,b+1,2,6)
      rect('#efb873',a-2,b-2,2,2)
    }
    return
  }
  candle(p,end-37,y,rand(10,17),sleeping,keys[0])
  if(keys[1]) candle(p,end-24,y,8,sleeping,keys[1])
  const pot=end-9
  rect(ink,pot-9,y-14,18,14)
  rect('#924333',pot-7,y-11,14,10)
  rect('#db743d',pot-8,y-13,16,3)
  line('#f5a657',pot-5,y-7,pot-5,y-3,2)
  for(let i=0;i<15;i++) {
    const a=pot+rand(-10,10),b=y-rand(15,24)
    oval('#192e2a',a,b,4,3)
    oval('#54813a',a,b-1,3,2)
    rect('#bbbc55',a-2,b-3,3)
  }
  ivy(p,end,y-17,rand(29,48),rand)
  if(keys.some(key=>p.flames[key].brightness)) glow?.(end-33,y-16,sleeping?25:56,'#ff9b2729')
}

function painting(p,x,y,rand) {
  const {rect,line,poly,oval,gradient}=p
  rect('#06071a73',x-39,y-24,85,58)
  for(const d of [-1,1]) line(ink,x,y-37,x+d*28,y-26,2)
  oval(gold,x,y-37,1)
  for(const [i,c] of [ink,ink,'#a7532a','#72351e','#f3ac4e','#ffda7c','#602637',ink].entries()) {
    rect(c,x-42+i,y-28+i,85-i*2,57-i*2)
  }
  rect(gradient(y-20,y+4,[[0,'#34385c'],[0.48,'#bd5860'],[1,'#ffa14c']]),x-34,y-20,69,25)
  oval('#ffed99',x+12,y-4,9)
  for(let i=0;i<16;i++) rect('#ffcc818a',x+rand(-34,19),y-rand(1,17),rand(3,14))
  rect('#29425d',x-34,y+4,69,17)
  for(let i=0;i<59;i++) rect('#68a3a2a3',x+rand(-33,27),y+rand(4,19),rand(1,6))
  for(let i=0;i<16;i++) rect(i%3?'#ffc271':'#ff8454',x+rand(6,14),y+4+i,rand(3,11))
  poly('#323047',x-34,y-7,x-24,y-6,x-7,y+6,x-34,y+6)
  poly('#161c32',x-34,y,x-13,y+9,x-3,y+20,x-34,y+20)
  rect(ink,x-1,y-9,1,20)
  poly(pearl,x-2,y-9,x-2,y+7,x-12,y+7)
  poly('#ea8344',x+1,y-6,x+8,y+7,x+1,y+7)
  poly(ink,x-11,y+9,x+11,y+9,x+6,y+13,x-7,y+13)
  if(p.density===4) {
    for(const d of [-1,1]) {
      for(const s of [-1,1]) {
        line('#f8bd73',x+d*41,y+s*27,x+d*35,y+s*21,.5)
        stud(p,x+d*38,y+s*24)
      }
      line('#362235',x,y-8,x+d*11,y+9,.25)
      line('#ffcf8c',x,y+10,x+d*8,y+10,.5)
    }
    for(let i=0;i<60;i++) rect(i%2?'#b8ddcf':'#f9b772',x+rand(-9,27),y+rand(56,79)/4,rand(2,14)/4,.25)
  }
  for(const [a,b] of [[-19,-12],[-11,-15],[22,-10]]) {
    line(ink,x+a-3,y+b,x+a,y+b+2)
    line(ink,x+a,y+b+2,x+a+3,y+b)
  }
}

function compass(p,x,y) {
  const {oval,poly,line}=p
  for(const [r,c] of [[18,ink],[16,'#a3532c'],[14,gold],[13,'#23293d'],[11,'#3f4b52']]) oval(c,x,y,r)
  for(let i=0;i<8;i++) {
    const angle=Math.PI*i/4, dx=Math.cos(angle),dy=Math.sin(angle)
    const r=i%2?7:12
    poly(i%2?'#ce7440':pearl,x-dy*3,y+dx*3,x+dx*r,y+dy*r,x+dy*3,y-dx*3)
    line('#c07639',x,y,x+dx*r,y+dy*r)
  }
  oval(ink,x,y,3)
  oval(gold,x,y,1)
  if(p.density===4) {
    for(let i=0;i<64;i++) {
      const a=i*Math.PI/32,dx=Math.sin(a),dy=Math.cos(a),r=i%4?12:10
      line(i%4?gold:pearl,x+dx*r,y+dy*r,x+dx*13,y+dy*13,.5)
      if(i%16===8) stud(p,x+15*dx,y+15*dy,.75)
    }
    stud(p,x,y,1.5)
  }
}

export function bedroomWall(p,layout,picture,sleeping) {
  const {w,bed,pane,stove,floor,scale}=layout
  const rand=random(456)
  const end=pane.x+pane.width, foot=bed+Math.round(153*scale)
  const centre=Math.round((end+foot)/2), y=floor-Math.round(111*scale)
  const rows=shelfRows(layout)
  const draw=({x,end,y,row,keys})=>shelf(p,x,end,y,rand,row,sleeping,keys)
  for(const row of rows) if(row.section!=='above') draw(row)
  if(picture) painting(p,centre,y,rand)
  else compass(p,centre,y)
  for(const row of rows) if(row.section==='above') {
    if(row.row===2 && picture) compass(p,centre,row.y-10)
    else draw(row)
  }
  if(picture && pane.x-stove>=30 && floor-90*scale>78) compass(p,stove,54)
  if(w-foot>18 && w-foot<=55) {
    const a=foot+Math.round((w-foot)/3)
    p.line(ink,a,0,a,y-32,2)
    p.line('#ad794a',a,10,a,y-32)
    for(const d of [-1,1]) p.line('#d39450',a,y-34,a+12*d,y-13)
    p.oval(ink,a,y-10,15,7)
    p.oval('#985039',a,y-11,13,6)
    p.rect(gold,a-13,y-13,26)
    for(let i=-1;i<=1;i++) ivy(p,a+i*8,y-17,rand(24,44),rand)
  }
  if(pane.y>100) shelf(p,pane.x-3,end-3,pane.y-27,rand,2,sleeping)
  if(!p.flames.garland.brightness) p={...p,glow:null}
  garland(p,0,pane.x,10,21,sleeping)
  garland(p,pane.x,end,pane.y-14,15,sleeping)
  garland(p,end,w,12,Math.min(32,Math.round((w-end)*0.13)),sleeping)
  for(const a of [pane.x-9,end+9]) {
    for(let i=-1;i<=1;i++) ivy(p,a+i*6,pane.y-14,rand(16,40),rand)
  }
}
