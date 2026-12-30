import { random } from './pixels.js'
import { stud } from './roomMaterials4.js'

const ink='#100e19', gold='#efaf61', cream='#ffe59e'

function arc({line},c,x,y,w,h,from,to,size=.5) {
  const count=Math.ceil(Math.max(w,h)*Math.abs(to-from))
  let a=x+w*Math.cos(from),b=y+h*Math.sin(from)
  for(let i=1;i<=count;i++) {
    const t=from+i*(to-from)/count,u=x+w*Math.cos(t),v=y+h*Math.sin(t)
    line(c,a,b,u,v,size)
    a=u
    b=v
  }
}

// Coordinates relative to the study stove top.
export function ironwork(p,top) {
  const {rect,oval,line,poly}=p
  for(const [a,c] of [[-34,'#5d677c'],[-31,'#454857'],[-24,'#1b1b2b'],[-21,'#946345'],[-19,'#ffb255']]) {
    rect(c,a,-top,.5,top)
  }
  for(let i=10-top;i<0;i+=46) {
    rect(ink,-37,i,23,5)
    rect('#615656',-36,i+.5,21,.75)
    for(const a of [-33,-25,-18]) stud(p,a,i+2.25,.75)
  }
  for(const a of [-23,19]) {
    poly('#2b2129',a-2,78,a+8,78,a+6,82,a+4,89,a+1,89)
    line('#ee9850',a+8,78,a+4,88,.75)
    rect('#ffb15e',a+2,88,5,.5)
    stud(p,a+3,80)
  }
  for(const a of [-26,-15,25]) {
    rect('#14121e',a,6,2,66)
    rect('#9e7654',a+2,6,.5,66)
    rect('#c19463',a+2.5,35,.25,23)
    for(let i=11;i<72;i+=10) stud(p,a+1,i,.65)
  }
  for(const b of [0,73]) {
    rect('#161622',-34,b+3,68,2)
    rect('#ae7441',-32,b+4,63,.5)
    rect('#ffe1a3',-6,b+1,29,.5)
    for(let i=-30;i<=30;i+=5) stud(p,i,b+3,.6)
  }
  for(const [r,c] of [[20,'#514550'],[19,'#e39851'],[18,'#37212a'],[16.75,'#bf6839']]) {
    arc(p,c,6,29,r,r,Math.PI,2*Math.PI,.75)
    for(const d of [-1,1]) rect(c,6+d*r,29,.75,25)
  }
  for(let i=0;i<13;i++) stud(p,6-18*Math.cos(Math.PI*i/12),29-18*Math.sin(Math.PI*i/12),.65)
  for(const b of [18,48]) {
    rect(ink,-17,b-1,8,4)
    rect('#e29752',-16,b,6,.5)
    stud(p,-14,b+1)
  }
  rect(ink,-18,41,9,3)
  rect(gold,-17,41.25,8,.75)
  stud(p,-17,42,1.75)
  arc(p,cream,6,64,7,7,3.2,5.4)
  stud(p,6,64,1.5)
  // Hammered copper reflects the stove on one side and cool glass on the other.
  arc(p,ink,1,-17,13,16,Math.PI,2*Math.PI,2)
  arc(p,gold,1,-17,13,16,Math.PI,2*Math.PI,.75)
  rect('#672d1d',-6,-34,15,3)
  rect(gold,-5,-34,12,.5)
  for(const d of [-1,1]) stud(p,1+12*d,-17,1.25)
  const bands=['#3c1a21','#81321f','#592121','#6c271c','#a23e1b','#cf5820','#ee7927','#ffab40','#9e3216','#c4471c','#ffb03b','#fff5a9','#a7391c']
  for(let i=0;i<48;i++) {
    const b=-18+i/4,r=Math.sqrt(1-((b+10)/10)**2)*13
    for(let j=0;j<bands.length;j++) rect(bands[j],1-r+2*r*j/13,b,2*r/13+.25,.25)
    if(i>10 && i<36) rect('#ffe294',1-r+.5,b,.5,.25)
    if(i<11) rect('#ffb242',1-r,b,2*r,.25)
  }
  for(const b of [-21,-18,-6,-3]) {
    const r=b<-10?10:14
    rect('#542121',1-r,b,2*r,1.25)
    rect('#f1a045',1-r,b,2*r,.5)
    rect(cream,3,b,6,.5)
  }
  line('#ffe6a1',13,-10,20,-12,.5)
  line('#7b3021',15,-7,22,-9,.75)
  oval('#fff1b1',27,-20,2.25,.75)
  oval('#462231',27,-20,1.75,.25)
}

export function deskJoinery(p,{left,right,book,desk,scope,pane}) {
  const {rect,oval,line}=p
  for(const x of [left+10,right-16,right-74]) {
    for(const b of [30,51,61]) {
      const y=desk+b
      arc(p,'#d58a45',x+4,y,5,2,Math.PI,5.5,.75)
      rect('#f2a45b',x+1,y+2,3,.5)
      rect('#713522',x+1,y+3,6,1)
      rect('#2f1722',x+2,y+4,5,.75)
    }
    for(let i=0;i<6;i++) rect(['#a15e37','#663323','#422024'][i%3],x+i,desk+36,.5,11)
  }
  for(const x of [left+17,book+10]) {
    const y=desk+8
    for(const d of [1,3]) {
      rect('#bb7040',x+d,y+d,34-d*2,.5)
      rect('#321925',x+d,y+16-d,34-d*2,.75)
      rect('#d48649',x+d,y+d,.5,16-d*2)
      rect('#351d23',x+34-d,y+d,.5,16-d*2)
    }
    for(const a of [5,29]) stud(p,x+a,y+8,.75)
    oval(ink,x+17,y+9,6,3)
    oval('#844324',x+17,y+8,5.5,3)
    oval('#d88939',x+17,y+7,4.5,2)
    oval(cream,x+16,y+6.25,2.5,.5)
    rect('#52271b',x+11,y+8,12,1.5)
    rect(gold,x+11,y+8,12,.5)
    arc(p,gold,x+17,y+8,4,3.5,0,Math.PI,.75)
  }
  const b=pane.bottom
  rect('#3a1721',scope-17,b-3,36,2)
  rect('#e5903c',scope-16,b-4,33,.5)
  for(const a of [-18,-11,11,17]) {
    rect('#853f20',scope+a+1.25,b-8,1,8)
    for(const j of [7,5,2]) rect(j===2?gold:cream,scope+a,b-j,3,.5)
    stud(p,scope+a+1,b-4,.5)
  }
  oval('#9fb6bf',scope+21,b-4,1.25,3)
  oval('#244963',scope+21,b-4,.75,2.5)
  line('#dbfdff',scope+21,b-6,scope+21.5,b-4.5,.5)
}

export function ropeAndMap(p,l) {
  const {left,right,desk}=l
  const {rect,line,poly}=p
  const x=left-18,y=l.floor
  for(let i=0;i<4;i++) {
    const r=14-i
    arc(p,'#411d22',x,y-56-i*3,r,2.5,0,Math.PI)
    for(let a=-r;a<r;a+=1.75) {
      const t=y-57-i*3+Math.sqrt(1-(a/r)**2)*2
      line('#71341f',x+a,t+1,x+a+1,t-1,.5)
      line('#ffcc79',x+a+.5,t,x+a+1,t-1,.5)
    }
  }
  for(let i=-65;i<-10;i+=2) {
    const a=x+8+Math.sin(i/16)*3
    line('#583027',a,y+i,a+3,y+i+2,.5)
    line('#ffd286',a+1,y+i,a+3,y+i+1,.5)
  }
  for(let i=0;i<4;i++) {
    const a=l.tea+15,b=desk-i*5-2
    rect('#733e2d',a,b,17,.25)
    rect('#ffe0a2',a,b+.5,20,.25)
  }
  for(const a of [-1,1]) {
    const x=right-36
    line('#63321f',x-11,desk-10,x+a*9,desk-14,.25)
    line('#63321f',x-11,desk-10,x+a*15,desk,.25)
  }
  const a=right-36
  poly('#1d4058',a-9,desk-7,a+3,desk-13,a+7,desk-11,a+1,desk-8,a-7,desk-6)
}

export function enamel({rect,oval,line},x,y,d) {
  oval(ink,x+8*d,y-7,5,5)
  oval('#946140',x+8*d,y-7,3,3)
  line('#a2c6cb',x+11*d,y-10,x+12*d,y-8,.5)
  oval(ink,x,y-1,7,1.75)
  rect(ink,x-7,y-14,14,13)
  for(const [i,c] of ['#172238','#2e4c74','#486485','#253958','#172436','#587891'].entries()) {
    rect(c,x-6+i*2,y-13,2,12)
  }
  rect('#a9c5cd',x-4,y-11,.5,8)
  rect('#719eb7',x-4,y-2,9,.5)
  oval('#ffe1a3',x,y-14,7,1.75)
  oval('#52231a',x,y-14,5.75,1)
  rect('#d58245',x-4,y-14.5,5,.25)
  rect('#c6e2d5',x-5,y-12,10,.5)
  rect('#c9a56d',x-5,y-3.25,10,.5)
  for(const s of [-1,1]) {
    line('#f1d49a',x,y-4.25,x+2*s,y-6,.5)
    line('#f1d49a',x+2*s,y-6,x+2*s,y-6.75,.5)
  }
  line('#ffe3a3',x,y-9,x,y-4.75,.5)
  rect('#ffe3a3',x-1.25,y-8,3,.5)
  oval('#ffe3a3',x,y-9.75,.75)
  oval('#314669',x,y-9.75,.25)
  rect('#fff4bc',x-1,y-15,2,.25)
}

export function seaChart(p,w,h) {
  const {rect,poly,oval,line}=p
  const rand=random(812)
  for(const d of [1,2.25]) {
    for(const a of [d,w-d]) rect('#683921',a,d,.25,h-2*d)
    for(const b of [d,h-d]) rect('#683921',d,b,w-2*d,.25)
  }
  for(let i=0;i<100;i++) {
    const a=rand(4,w-5),b=rand(4,h-4)
    rect('#60382247',a,b,rand(1,8)/4,.25)
  }
  // Jagged inked soundings around the island, running south-west to north-east.
  for(let i=0;i<136;i++) {
    const t=i/4,x=w*(.25+t/68)+Math.sin(t/3)*3
    const width=3+Math.sin(t/2)*2
    const a=x-1+rand(-4,2)/4,b=width+2+rand(-2,4)/4
    rect('#2b2833',a,44-t,b,.25)
    rect('#476171',a+.5,44-t,b-1,.25)
    rect('#95a18b',a+.5,44-t,.5,.25)
    if(i%3===0) line('#814e32',a-2,45-t,a-1,44-t,.25)
  }
  for(const a of [2,w-3]) for(const b of [2,h-3]) stud(p,a,b,1)
  if(w<50) return
  const x=w-14,y=h-14
  oval('#ba8451',x,y,10)
  oval('#f5cc8d',x,y,9.5)
  for(let i=0;i<32;i++) {
    const a=Math.PI*i/16,dx=Math.sin(a),dy=Math.cos(a),r=i%8?5:9
    line('#502c26',x+dx*8.5,y+dy*8.5,x+dx*9.5,y+dy*9.5,.25)
    if(!(i%4)) {
      poly('#553231',x,y,x+dy*1.5,y-dx*1.5,x+dx*r,y+dy*r)
      line('#77482f',x-dy*1.5,y+dx*1.5,x+dx*r,y+dy*r,.25)
    }
  }
  stud(p,x,y)
}

export function plaid({rect,line}) {
  for(let i=0;i<72;i++) {
    const a=i/4,len=61+Math.sin(a/3)*3
    for(let j=0;j<len*4;j++) {
      const t=j/4,x=a-28-t/13,y=t-11
      const u=(a+.4*Math.sin(t/7))%9,v=(t+Math.sin(a/3)*2)%17
      const c=u<3?(v<5?'#ffe1a3':'#b88d70'):(v<5?'#be694b':'#882932')
      rect(c,x,y,.25,.25)
      if(j%3===0 || i%3===0) rect('#30193255',x,y,.25,.25)
      if(Math.abs(u-5)<.2 || Math.abs(v-7)<.3) rect('#f6cb86',x,y,.25,.25)
      if(u>6) rect('#180e26' + (u>8?'93':'44'),x,y,.25,.25)
    }
    if(i%4===0) {
      const b=a-28-len/13
      line('#713029',b,len-11,b-.5,len-5,.75)
      line(i%8?gold:cream,b,len-11,b-.5,len-5+i%3,.5)
    }
  }
}
