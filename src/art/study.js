import { random, surface } from './pixels.js'

const ink='#100f19', edge='#e3a65c', brass='#a45b25', cream='#ffe59b'
const wood='#643421'

export function roomLayout(w,h) {
  const narrow=w<410
  const floor=h-25, desk=floor-76
  const left=narrow?76:Math.round(w*0.26)
  const right=w-(narrow?24:Math.round(w*0.14))
  const chair=left+Math.round((right-left)*0.25)
  const pane={
    x:narrow?54:left+3, y:narrow?Math.min(66,h-252):27,
    width:narrow?w-109:Math.round(w*0.42), bottom:desk-27,
  }
  pane.height=pane.bottom-pane.y
  pane.cols=narrow?3:7
  pane.rows=Math.max(3,Math.round(pane.height/53))
  const stove=narrow?36:Math.round(w*0.121)
  const book=chair+Math.min(49,Math.round((right-left)*0.26))
  const lamp=right-Math.min(87,Math.round((right-left)*0.2))
  const scope=pane.x+Math.round(pane.width*0.23)
  const mapX=pane.x+pane.width+12
  const chart={x:mapX,y:desk-104,w:Math.min(w<530?62:80,w-mapX-7),h:narrow?55:64}
  return {w,h,narrow,pane,chart,second:right-11,desk,floor,stove,chair,book,left,right,lamp,scope,tea:left+14}
}

function local(p,x,y,draw) {
  p.ctx.save()
  p.ctx.translate(x,y)
  draw(p)
  p.ctx.restore()
}

function plank(p,x,y,w,h) {
  const {rect}=p
  rect(ink,x-1,y-1,w+2,h+3)
  rect(wood,x,y,w,h)
  rect('#b57143',x,y,w,2)
  rect('#e8ac63',x,y,w,1)
  rect('#382028',x,y+h-2,w,2)
  for(let i=3;i<w-6;i+=13) {
    rect('#351d22',x+i,y+2,8,1)
    rect('#8c492a',x+i+5,y+h-3,4)
  }
}

function walls(p,l,rand) {
  const {w,h,floor,pane}=l
  const {rect,line,poly}=p
  rect(ink,0,0,w,h)
  for(let row=0;row<floor;row+=16) {
    for(let x=-rand(0,27);x<w;) {
      const width=rand(20,34)
      rect('#1b1b2a',x,row,width-1,15)
      rect(['#383741','#323342','#292c3a','#40404b'][rand(0,3)],x+1,row+1,width-3,12)
      rect('#56515a',x+2,row+1,width-6)
      rect('#252534',x+1,row+11,width-4,2)
      for(let j=0;j<20;j++) rect(rand()?'#090f212e':'#d99b6d2b',x+rand(2,width-5),row+rand(1,12),rand(1,3))
      x+=width
    }
  }
  rect(p.gradient(0,floor,[[0,'#080c19b0'],[0.4,'#10142710'],[1,'#090815ad']]),0,0,w,floor)
  for(let i=0;i<4;i++) {
    const x=(i+1)*w/5
    poly(ink,x-28,0,x-6,23,x+8,23,x-8,0)
    line('#683e2b',x-24,0,x-5,21,4)
    line('#b47845',x-25,0,x-6,21)
  }
  for(let x=0;x<w;x+=3) {
    const y=15-Math.round(13*((x-w/2)/(w/2))**2)
    rect(ink,x,y,3,7)
    rect('#58352a',x,y,3,4)
    rect('#98572e',x,y+3,3)
  }
  rect('#342129',0,floor-12,w,h)
  for(let x=-50;x<w+50;x+=24) {
    const dx=Math.round((x-w/2)*0.24)
    poly('#59352e',x,floor-11,x+23,floor-11,x+dx+27,h,x+dx,h)
    line('#a3643e',x,floor-11,x+dx,h)
    for(let i=0;i<9;i++) {
      const a=rand(0,24), b=rand(0,21)
      line('#2c1e2b88',x+b+dx*a/36,floor-11+a,x+b+dx*(a+9)/36,floor-2+a)
    }
  }
  const rug=Math.round(w*0.23)
  for(let i=0;i<31;i++) {
    const x=rug-Math.floor(i/2)
    rect(['#120f19','#c1864d','#59242b','#9c5330','#241421'][Math.min(i,4)],x,floor-4+i,w-x*2)
    if(i>4) {
      for(let j=x+5;j<w-x-4;j+=6) rect((i+j)%3?'#76332c':'#ad6437',j,floor-4+i,3)
    }
  }
  for(let x=rug+20;x<w-rug-12;x+=45) {
    for(const [r,c] of [[17,'#a86644'],[14,'#742b28'],[9,'#301c2c'],[5,'#c98448']])
      poly(c,x-r,floor+11,x,floor+11-r/2,x+r,floor+11,x,floor+11+r/2)
  }
  const {x,y,width,height,bottom}=pane
  rect(ink,x-6,y-6,width+12,height+12)
  rect('#5b4035',x-4,y-4,width+8,height+8)
  rect('#271b22',x-2,y-2,width+4,height+4)
  p.ctx.clearRect(x,y,width,height)
  const cols=pane.cols
  for(let i=1;i<cols;i++) {
    const a=x+Math.round(i*width/cols)
    rect(ink,a-2,y,i%3===0?5:3,height)
    rect('#986345',a-2,y,1,height)
    rect('#5d7186',a,y,1,height)
  }
  const rows=pane.rows
  for(let i=1;i<rows;i++) {
    const top=y+Math.round(i*height/rows)
    rect('#171923',x,top,width,3)
    rect('#8b96a0',x,top,width)
  }
  plank(p,x-7,bottom,width+14,6)
}

function shelves(p,l,rand) {
  const {rect,line,oval}=p
  const right=l.pane.x-10, left=l.narrow?1:26
  const low=l.floor-119
  for(let y=low;y>47;y-=37) {
    rect('#14121f',left,y-36,right-left,36)
    for(let x=left+4;x<right-8;x+=7) {
      const h=rand(17,29)
      rect(ink,x-1,y-h-1,8,h+1)
      rect(['#6e2922','#47303c','#284344','#813c26'][rand(0,3)],x,y-h,6,h)
      rect('#e58a4066',x,y-h,1,h)
      for(const a of [y-h+2,y-h+5,y-4]) rect('#cf8b45',x,a,5)
      rect('#e7c585',x+1,y-h+9,3,2)
    }
    plank(p,left-2,y,right-left+5,5)
    rect(wood,right-3,y+5,3,7)
  }
  if(!l.narrow) {
    const x=right-16,y=low-38
    rect('#151521',x-17,y-30,34,30)
    for(const i of [-14,0,14]) line(edge,x,y-25,x+i,y-5,2)
    for(let a=-14;a<=14;a++) rect(brass,x+a,y-3-a*a/31,2,3)
    oval(ink,x,y-24,4)
    oval(edge,x,y-24,2)
    for(let i=0;i<4;i++) {
      const top=low-112, x=right-8-i*10
      rect(ink,x-4,top-12,9,13)
      rect('#304241',x-3,top-11,6,11)
      rect('#203033',x-1,top-19,3,10)
      rect(edge,x-2,top-19,5)
      rect('#d7b172',x-3,top-10,1,7)
    }
  }
  for(let i=0;i<3;i++) {
    let x=right-29+i*6
    for(let j=0;j<8+i*4;j++) {
      x+=rand(-2,2)
      const y=19+j*4
      line('#66703a',x,y,x,y+5)
      p.poly(j%2?'#536032':'#69703b',x,y,x+6,y-2,x+7,y+4,x+2,y+2)
      rect('#ad9951',x+2,y,3)
    }
  }
}

function stove(p,l) {
  const {rect,oval,line,poly}=p
  const {floor,stove:x,narrow}=l
  const top=floor-91
  rect(ink,x-36,0,20,top)
  rect('#282838',x-32,0,11,top)
  rect('#635054',x-23,0,2,top)
  for(let i=10;i<top;i+=46) {
    rect(ink,x-37,i,23,5)
    rect('#4c4648',x-36,i,21)
    rect(edge,x-20,i,4,2)
  }
  local(p,x,top,()=>{
    rect('#211923',-35,90,74,7)
    rect('#756257',-36,90,73,3)
    for(const a of [-23,19]) {
      rect(ink,a,72,6,19)
      rect('#985632',a+4,75,1,14)
      rect(ink,a-2,88,10,3)
    }
    rect(ink,-30,0,60,78)
    rect('#32303b',-27,3,55,72)
    rect('#20202b',-25,4,9,69)
    rect('#665455',-15,4,2,69)
    for(const y of [0,73]) {
      rect(ink,-34,y,68,6)
      rect('#655152',-33,y+1,65,2)
      rect(edge,-13,y+1,45)
    }
    for(const [r,c] of [[20,ink],[18,'#8e5c40'],[16,ink]]) {
      oval(c,6,29,r,r)
      rect(c,6-r,29,2*r+1,26)
    }
    rect(brass,-13,43,5,3)
    oval(ink,6,64,8)
    oval(brass,6,64,6)
    for(let i=0;i<6;i++) line('#241924',6,64,6+Math.cos(i*Math.PI/3)*6,64+Math.sin(i*Math.PI/3)*6)
    // Copper kettle and bail
    oval(ink,1,-11,15,12)
    oval('#9e4823',1,-11,13,10)
    oval('#de7729',6,-11,7,9)
    rect('#ffdb78',10,-16,2,9)
    rect('#573032',-14,-5,30,4)
    rect(edge,-12,-5,27)
    poly('#bd692a',10,-10,19,-12,25,-20,29,-20,21,-8,12,-7)
    line(cream,19,-12,25,-20)
    rect(ink,-10,-22,22,3)
    rect(edge,-8,-22,18)
    oval(brass,1,-24,3,2)
    for(let i=0;i<16;i++) rect(edge,1+Math.cos(i/5)*12,-17-Math.sin(i/5)*15,2,2)
    rect(wood,-7,-34,17,4)
    if(!narrow) {
      rect(ink,-50,64,35,34)
      rect('#78402b',-47,68,29,28)
      for(const a of [70,90]) rect('#d48346',-48,a,31,2)
      for(let i=0;i<14;i++) oval(i%2?'#292232':'#12111a',-46+i*2,65-Math.round(Math.sin(i/4)*6),4,4)
    }
  })
}

function chart(p,l,rand) {
  const {rect,poly,line,oval}=p
  const {x:start,y,w,h}=l.chart
  local(p,start,y,()=>{
    rect(ink,-2,-2,w+5,h+6)
    rect('#ce9e69',0,0,w,h)
    rect('#e4bb83',2,2,w-4,h-4)
    for(let a=6;a<w;a+=9) rect('#67452a44',a,1,1,h-2)
    for(let a=6;a<h;a+=9) rect('#67452a44',2,a,w-4)
    for(let i=0;i<7;i++) line('#75462855',w*0.7,h*0.7,rand(1,w-1),rand(0,h-1))
    for(const [t,c] of [[3,'#967244'],[1,'#304151'],[0,'#557276']]) {
      for(let i=0;i<34;i++) {
        const x=w*(0.25+i/68)+Math.sin(i/3)*3
        rect(c,x-t,44-i,3+t*2+Math.floor(Math.sin(i/2)*2),3)
      }
    }
    for(const x of [2,w-3]) for(const y of [2,h-3]) oval(ink,x,y,1)
    if(!l.narrow) {
      oval('#65432c',w-14,h-14,10)
      oval('#eac486',w-14,h-14,9)
      for(let i=0;i<8;i++) line('#603c32',w-14,h-14,w-14+Math.cos(i*0.785)*9,h-14+Math.sin(i*0.785)*9)
      rect('#251e26',-5,31,25,31)
      rect('#edc481',-4,32,23,29)
      poly('#553434',3,56,6,40,9,40,12,56)
      rect(ink,4,39,7,2)
      rect('#876246',1,56,14,2)
    }
  })
  for(let x=start+6;x<start+w;x+=16) {
    const top=Math.max(30,y-53)
    line('#b47735',x,top-7,x,top+9,2)
    for(let i=0;i<12;i++) {
      const a=rand(-7,7), end=top+rand(17,36)
      line('#946333',x,top+4,x+a,end)
      for(let j=0;j<5;j++) rect(rand()?'#dfa550':'#8a6939',x+a+rand(-2,2),end-j*3,2,2)
    }
    rect(edge,x-3,top+4,8,2)
  }
}

function steps(p,l) {
  const {w,h,narrow}=l
  const {rect,line,poly}=p
  const post=w-(narrow?6:15)
  if(!narrow && w>480) {
    const x=w-67
    poly(ink,x-3,76,x+5,76,x+16,110,x+11,164,x-10,170,x-8,105)
    poly('#aa561d',x,77,x+11,110,x+9,162,x-9,167,x-6,106)
    poly('#d58625',x,78,x-4,116,x-10,164,x-13,147)
    line(edge,x-5,101,x-10,149,2)
    rect(ink,x-2,110,2,41)
  }
  rect(ink,post-5,0,16,h)
  rect('#363346',post-3,0,5,h)
  rect('#b37539',post-3,0,1,h)
  for(let i=0;i<17;i++) {
    const y=h-i*19, x=post-Math.round((narrow?15:45)*Math.cos(i*0.33))
    line(ink,x,y,x,y-53,3)
    line('#aa754b',x,y,x,y-53)
    const next=post-Math.round((narrow?15:45)*Math.cos((i+1)*0.33))
    line(ink,x-2,y-53,next-2,y-72,6)
    line('#a36b40',x-2,y-53,next-2,y-72)
    poly(ink,x-4,y-4,w,y-8,w,y+5,x-4,y+1)
    line('#b88456',x-4,y-4,w,y-8,2)
    rect(ink,post-6,y-7,17,6)
    rect('#67524e',post-6,y-7,15)
  }
}

export function study(l) {
  const p=surface(l.w,l.h), rand=random(1893)
  walls(p,l,rand)
  shelves(p,l,rand)
  chart(p,l,rand)
  stove(p,l)
  furniture(p,l,rand)
  steps(p,l)
  return p
}


function furniture(p,l,rand) {
  const {left,right,desk,floor,chair,book,lamp,scope,tea,pane,narrow}=l
  const {rect,poly,oval,line}=p
  // Telescope on the sill.
  local(p,scope,pane.bottom,()=>{
    rect(ink,-20,-7,42,8)
    rect('#794528',-19,-6,39,5)
    rect('#f1b86d',-19,-6,38)
    for(const x of [-18,-11,11,17]) {
      rect(ink,x-1,-9,5,10)
      rect(brass,x,-8,3,8)
      rect(cream,x,-8,1,6)
    }
    rect('#5b8190',20,-6,2,5)
  })
  // Table, turned legs and drawer pulls.
  for(const x of [left+10,right-16,right-74]) {
    rect(ink,x-2,desk+2,12,74)
    rect(wood,x,desk+2,8,72)
    rect('#b77041',x,desk+2,2,70)
    for(const dy of [22,30,51,61]) {
      oval(ink,x+4,desk+dy,6,3)
      rect('#91532f',x,desk+dy-2,9,2)
      rect(edge,x,desk+dy-2,3)
    }
  }
  rect(ink,left+3,desk+5,right-left-7,22)
  for(const x of [left+17,book+10]) {
    rect('#48272a',x,desk+8,34,16)
    rect('#78402b',x+2,desk+10,30,12)
    oval(ink,x+17,desk+16,6,4)
    oval(brass,x+17,desk+15,5,3)
    rect(cream,x+15,desk+13,5)
  }
  plank(p,left,desk,right-left,7)
  for(let x=left;x<right;x+=4) {
    rect('#301b21',x,desk+rand(2,5),rand(1,3))
    if(!rand(0,4)) rect('#eeb878',x,desk+1,2)
  }
  // Reed basket and a ball of wool.
  const basket=right-44
  rect(ink,basket-19,floor-28,38,28)
  for(let y=0;y<8;y++) for(let i=0;i<6;i++) {
    rect('#865033',basket-17+i*5+y%2*2,floor-26+y*3,5,2)
    rect('#c78948',basket-17+i*5+y%2*2,floor-26+y*3,3)
  }
  oval(ink,basket,floor-29,19,4)
  oval('#823536',basket+5,floor-31,7,6)
  for(let i=-1;i<=1;i++) line('#d7825b',basket+1+i*3,floor-34,basket+7+i*3,floor-28)
  if(!narrow) {
    // A coil of rope on the barrel beside the stove.
    const bx=left-18
    rect(ink,bx-14,floor-58,28,58)
    for(let i=-12;i<=12;i+=4) {
      rect(i<3?'#713c22':'#43262a',bx+i,floor-56,3,54)
      rect('#99562e',bx+i,floor-56,1,54)
    }
    for(const dy of [-52,-33,-9]) {
      rect('#171923',bx-14,floor+dy,30,5)
      rect('#735753',bx-13,floor+dy,25)
      for(let j=-11;j<11;j+=5) rect(edge,bx+j,floor+dy+1)
    }
    for(let j=0;j<4;j++) {
      oval('#402626',bx,floor-56-j*3,15-j,3)
      oval('#b97940',bx,floor-57-j*3,14-j,2)
      rect('#e7ab60',bx-9,floor-58-j*3,10)
    }
    for(let dy=-66;dy<-10;dy+=3) {
      const x=bx+7+Math.sin(dy/16)*3
      rect('#492623',x,floor+dy,5,4)
      rect('#b3743b',x+1,floor+dy,3,3)
      rect('#ffc775',x+2,floor+dy,2)
    }
  }
  // Spindle chair and checked blanket.
  local(p,chair,desk,()=>{
    for(const x of [-16,13]) {
      line(ink,x,45,x*1.4,87,5)
      line('#a5683a',x,45,x*1.4,87)
    }
    line(edge,-19,73,18,73)
    plank(p,-22,43,46,6)
    for(let i=0;i<6;i++) {
      const x=-23+i*7
      line(ink,x,-9,x+5,43,4)
      line('#a46637',x+1,-9,x+6,43)
    }
    for(let i=-26;i<=16;i++) {
      const y=-12+Math.round(((i+6)/7)**2)
      rect(ink,i,y,1,6)
      rect('#9e542d',i,y+1,1,3)
      rect(edge,i,y+1)
    }
    for(let i=0;i<18;i++) {
      const len=61+Math.round(Math.sin(i/3)*3)
      for(let j=0;j<len;j++) {
        const stripe=i%9<3, cross=j%17<6
        rect(stripe?(cross?'#ebbc85':'#b4896a'):(cross?'#a4674d':'#7a2c31'),i-28-Math.floor(j/13),j-11)
      }
      if(i%2===0) rect('#d7a268',i-32,len-11,1,6)
    }
  })
  // Brass oil lamp.
  local(p,lamp,desk-4,()=>{
    oval(ink,0,0,13,3)
    oval(brass,0,-1,11,2)
    rect(edge,-8,-2,15)
    rect(brass,-2,-18,5,16)
    oval(ink,0,-14,11,6)
    oval('#915321',0,-15,10,5)
    rect(cream,3,-18,3,6)
    rect(edge,-10,-20,21,2)
    for(const sign of [-1,1]) {
      const shape=[[4,-48],[4,-39],[9,-29],[7,-21]]
      for(let i=1;i<shape.length;i++) {
        const [x,y]=shape[i-1],[a,b]=shape[i]
        line('#fce0a4',x*sign,y,a*sign,b)
      }
    }
    rect(cream,-5,-48,11)
    rect(ink,-7,-22,15,2)
  })
  if(!narrow) {
    for(let i=0;i<4;i++) {
      rect(ink,tea+11,desk-5-i*5,25,5)
      rect('#c19166',tea+13,desk-4-i*5,22,3)
      rect(i%2?'#842f26':'#364245',tea+10,desk-5-i*5,26)
    }
    local(p,right-36,desk,()=>{
      poly('#c59560',-30,-2,-20,-16,28,-15,19,2)
      for(let i=0;i<34;i++) rect('#544233',rand(-18,17),rand(-13,-3),2)
      line(ink,8,1,23,-14,2)
      line(edge,9,1,24,-14)
    })
  }
  // Blue enamel cup.
  oval(ink,tea-8,desk-8,5,5)
  oval('#987058',tea-8,desk-8,3,3)
  rect(ink,tea-6,desk-14,13,14)
  rect('#26395a',tea-5,desk-12,11,11)
  rect('#84a8b7',tea+4,desk-12,1,10)
  oval(cream,tea,desk-14,7,2)
  oval('#632e1d',tea,desk-14,5,1)
  // Open log and quill.
  local(p,book,desk,()=>{
    rect('#842323',0,0,2,13)
    for(const sign of [-1,1]) {
      poly(ink,0,1,sign*27,1,sign*22,-17,0,-16)
      poly('#ddad73',0,-1,sign*25,-1,sign*20,-17,sign*7,-18,0,-15)
      poly('#ffe1a3',0,-3,sign*24,-3,sign*20,-17,sign*6,-18,0,-15)
      for(let i=0;i<5;i++) {
        const a=sign*rand(14,19)
        line('#965737',sign*3,-5-i*2,a,-6-i*2)
        rect('#f6d292',sign*rand(6,13),-6-i*2,2)
      }
    }
    rect(ink,28,-11,10,10)
    rect(edge,29,-11,8)
    poly('#fae3af',32,-10,34,-23,45,-34,41,-21)
    line('#654232',33,-10,44,-32)
  })
}
