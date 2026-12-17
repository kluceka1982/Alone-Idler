import { detailSurface, random } from './pixels.js'
import { lanternWindow, writingTable } from './detail4.js'

const ink='#121723'
const stone=['#f0d6ad','#d8bc99','#bba58e','#998d82','#756f6b','#505563','#373d4c']
const red=['#ad5140','#963c32','#80342e','#662e2b','#51262a','#3b2128','#291f2b']
const oak=['#331e21','#582d20','#824227','#a95d32','#d38246','#efab67']
const brass=['#261922','#4d271b','#80411d','#b06926','#e59937','#ffca63','#fff3b7']
const ivy=['#112129','#26352e','#455435','#848445','#c6ab58']

// Each stone course bends over the cylinder. Short, irregular cracks and
// chipped faces break up the mortar without changing the tower silhouette.
function masonry(p,scale) {
  const rand=random(1893)
  const unit=scale/2
  const full=scale===4
  const left=full?-64:-54, right=full?64:52
  for(let row=0;row<(full?24:13);row++) {
    for(let start=Math.round((left-rand(0,17))*unit);start<right*unit;) {
      const end=start+Math.round(rand(14,32)*unit), tone=rand(-1,1)*0.38
      for(let x=start;x<end;x++) {
        const t=x/((full?41+row*.92:49)*unit)
        const top=row*5*scale-Math.round(3*scale*(x/(49*unit))**2)
        const shade=Math.min(6,Math.max(0,Math.floor(1.45+6*(t+0.38)**2+tone)))
        for(let dy=0;dy<5*scale;dy++) {
          const y=top+dy
          if(y<0 || y>=(full?115:63)*scale) continue
          const radius=20*scale+(full?Math.floor(y*.092):Math.floor(y/scale*.092)*scale)
          if(x< -radius || x>=radius+scale || (!full && y>41*scale && x< -19*scale && y<51*scale)) continue
          const band=row>=5 && row<10
          const palette=band?red:stone
          const joint=(dy===0 || x===start || (dy===1 && x===start+1))
          p.rect(palette[shade],x,y)
          if(joint && rand(0,7)) p.rect(rand()?'#201c2b9c':'#29222c71',x,y)
          else if(dy===1 && rand(0,4)) p.rect('#fff1cd51',x,y)
          else if(!rand(0,full?50:19)) p.rect(rand()?'#181c2a75':'#ffe6b74e',x,y)
          if(band && !rand(0,full?136:45)) p.rect(stone[Math.min(6,shade+1)],x,y)
          if(scale>=3) {
            if(x===start+1 && dy>1) p.rect('#fff1bd48',x,y)
            if(dy===5*scale-1 || x===end-1) p.rect('#20152c41',x,y)
            if(!rand(0,full?121:62)) {
              p.rect('#27243480',x,y,2)
              p.rect('#fff2be78',x,y+1)
            }
          }
          if(full) {
            // Pitted limewash, a bevel on the lower face and chipped corners.
            if(dy===2 && x>start+2 && x<end-3) p.rect('#fff3cf25',x,y)
            if(dy>=17) p.rect('#26182d30',x,y)
            if(x-start+dy<4 || end-x+19-dy<4) p.rect('#2f1e2c89',x,y)
            if(!rand(0,125) && x<end-5) {
              p.rect('#31202b80',x,y,4)
              p.rect('#261b2480',x+1,y+1,2)
              p.rect('#ffdfaa9a',x+1,y+2,3)
            }
          }
          if(y<17*unit) p.rect(y<5*scale?'#15162799':'#1c203543',x,y)
        }
      }
      start=end
    }
  }
  for(const [a,b] of [[-26,65],[26,12],[3,86],[-9,31],[34,102],[-32,109]]) {
    const x=Math.round(a*unit),y=Math.round(b*unit)
    p.line('#302633',x,y,x-2,y+5)
    p.line('#302633',x-2,y+5,x+1,y+7)
    p.line('#302633',x+1,y+7,x-1,y+12)
    p.line('#ffe5af77',x+2,y+7,x,y+11)
    p.line('#3b3038',x-1,y+6,x-5,y+7)
  }
}

function leaves(p,x,y,dx,length) {
  const rand=random(871+dx)
  p.line(ivy[0],x,y,x+dx,y-length,2)
  for(let i=1;i<length;i+=rand(2,4)) {
    const a=x+dx*i/length+rand(-3,3), b=y-i
    const s=rand()?1:-1
    p.line(ivy[0],x+dx*i/length,b,a,b-1)
    p.poly(ivy[0],a-3,b-2,a+3,b-1,a+s,b+4,a-2,b+2)
    p.rect(ivy[rand(1,2)],a-2,b-1,4,2)
    p.rect(ivy[2],a,b,2,2)
    p.rect(ivy[rand(2,4)],a-2,b-2,2)
  }
}

function archedWindow(p,x,y) {
  const {rect,oval,line,glow}=p
  oval('#392b2c',x,y,13,14)
  oval('#c99e73',x,y,12,13)
  oval('#f2d5a2',x-1,y-1,11,12)
  rect('#826248',x-12,y,25,20)
  rect('#eacc9c',x-12,y,4,18)
  for(let i=-3;i<=3;i++) {
    const a=i*0.46
    line('#664e40',x+8*Math.sin(a),y-8*Math.cos(a),x+12*Math.sin(a),y-13*Math.cos(a))
  }
  oval(ink,x,y,9,10)
  rect(ink,x-9,y,19,19)
  oval('#a65321',x,y,5,6)
  rect('#a65321',x-5,y,11,17)
  oval('#ffbc4c',x,y,4,5)
  rect('#ffc451',x-4,y,9,16)
  rect('#fff4ab',x-3,y-2,3,17)
  rect('#ffe791',x+1,y,2,14)
  for(let i=0;i<16;i+=6) rect('#462421',x-5,y+i,11,2)
  rect('#342126',x,y-6,1,23)
  rect(ink,x-14,y+18,29,4)
  rect('#856854',x-13,y+18,27,2)
  rect('#ffe19b',x-13,y+18,19)
  glow(x,y+7,27,'#ff912a32')
}

// At 3× each wedge of the arch has a lit bevel and a recessed inner edge.
function fineWindow({rect,line,oval,glow},x,y) {
  oval('#37252a',x,y,20,21)
  rect('#40272b',x-20,y,41,31)
  for(let i=-19;i<=19;i++) {
    for(let j=-20;j<29;j++) {
      const r=Math.hypot(i,Math.min(j,0))
      if(r<13 || r>19.5) continue
      const sector=Math.round(Math.atan2(i,-j)*10/Math.PI)
      const side=i>0?2:0
      const color=r<14?'#574033':r>18.6?'#ebc899':stone[side+Math.abs(sector)%2]
      rect(color,x+i,y+j)
      if(j>=0 && j%10===0) rect('#604539',x+i,y+j)
    }
  }
  for(let i=-4;i<=4;i++) {
    const a=(i+.5)*Math.PI/10
    line('#654433',x+13*Math.sin(a),y-13*Math.cos(a),x+20*Math.sin(a),y-20*Math.cos(a))
  }
  oval(ink,x,y,13,14)
  rect(ink,x-13,y,27,29)
  for(let i=-8;i<=8;i++) {
    const rise=Math.floor(Math.sqrt(64-i*i))
    rect('#aa491a',x+i,y-rise,1,26+rise)
    if(Math.abs(i)<7) rect(i<0?'#ffe89a':'#ffc04a',x+i,y-rise+2,1,22+rise)
  }
  rect('#fff8d0',x-5,y-3,2,26)
  rect('#fff3bc',x+3,y+1,1,21)
  for(const dy of [0,9,18]) {
    rect('#542420',x-8,y+dy,17,2)
    rect('#ea8a29',x-7,y+dy+2,15)
  }
  rect('#381f20',x-1,y-9,3,36)
  rect(ink,x-22,y+28,45,6)
  rect('#96694a',x-21,y+28,43,3)
  rect('#ffdfa1',x-21,y+28,34)
  rect('#ffd482',x-15,y+29,21)
  rect('#32232b',x-17,y+34,35,2)
  glow(x,y+9,43,'#ff912a39')
}

export function towerWall4(p) {
  p.ctx.save()
  p.ctx.translate(0,-95*4)
  for(let y=0;y<460;y++) {
    const r=83+Math.floor(y*.092)
    p.rect(ink,-r,y,2*r+4)
  }
  masonry(p,4)
  // Fine branching splits in the red limewash, with a bright exposed lip.
  const rand=random(324)
  for(const [x,y,dir] of [[-60,114,1],[-28,148,-1],[9,96,-1],[74,113,-1],[-9,198,1],[-77,169,1],[15,249,-1]]) {
    for(let i=0;i<16;i++) {
      const a=x+rand(-8,9),b=y+rand(-1,17),w=rand(1,5)
      p.rect('#3019258a',a,b,w,rand(1,4))
      p.rect('#efc58d80',a,b+1,w)
    }
    for(const [a,b,c,d] of [[0,0,3,7],[3,7,0,12],[0,12,6,16],[6,16,5,24],[0,12,-7,15]]) {
      p.line('#2b1624c7',x+a*dir,y+b,x+c*dir,y+d,2)
      p.line('#efb5779a',x+a*dir+2,y+b,x+c*dir+2,y+d)
    }
  }
  lanternWindow(p,-38,52)
  lanternWindow(p,38,172)
  lanternWindow(p,66,288)
  for(const branch of [[-54,282,13,51],[-49,270,34,32],[-50,277,-13,28],[-39,241,16,16],[-26,250,6,20]]) {
    leaves(p,...branch)
  }
  p.ctx.restore()
}

export function towerDetail(scale) {
  const p=detailSurface(-25,-95,51,71,scale)
  p.ctx.translate(25*scale,0)
  masonry(p,scale)
  if(scale===3) {
    fineWindow(p,-29,39)
    fineWindow(p,29,129)
    leaves(p,-39,211,12,35)
    leaves(p,-37,205,28,21)
    leaves(p,-42,210,-7,16)
    leaves(p,-29,185,13,10)
  } else {
    archedWindow(p,-19,26)
    archedWindow(p,19,86)
    leaves(p,-26,141,7,23)
    leaves(p,-25,137,19,14)
    leaves(p,-28,140,-5,11)
  }
  return p
}

// Turned brass has narrow vertical reflections and dark rolled edges.
function metal(p,x,y,r,h) {
  for(let i=-h;i<=h;i++) {
    const width=Math.round(r*Math.sqrt(1-(i/(h+0.4))**2))
    p.rect(ink,x-width-1,y+i,2*width+3)
    if(Math.abs(i)===h) continue
    for(let j=-width;j<=width;j++) {
      const t=j/width
      const value=t<-.88?3:t<-.65?5:t<-.54?6:t<-.34?4:t<.2?2:t<.62?1:t<.8?4:2
      p.rect(brass[Math.min(6,value+(i<1-h/2?1:0))],x+j,y+i)
    }
  }
  p.rect(brass[5],x-r+3,y-1,3)
  p.rect(brass[6],x-Math.floor(r*.6),y-2,2,3)
}

function glass(p,x,y) {
  for(const s of [-1,1]) {
    const edge=s<0?'#fff5bf':'#fbbc59'
    p.line(edge,x+8*s,y-95,x+8*s,y-79)
    p.line(edge,x+8*s,y-79,x+17*s,y-60)
    p.line(edge,x+17*s,y-60,x+14*s,y-51)
    p.line('#ffe8a6bb',x+5*s,y-90,x+5*s,y-83)
    p.line('#ffecca99',x+8*s,y-74,x+13*s,y-62,2)
  }
  p.oval('#ffcd75',x,y-96,11,2)
  p.oval('#603725',x,y-96,8,1)
  p.rect('#fff6c3',x-9,y-97,9)
}

function lamp(p,x) {
  const y=-8
  glass(p,x,y)
  metal(p,x,y,25,6)
  metal(p,x,y-4,17,5)
  metal(p,x,y-11,6,9)
  metal(p,x,y-16,11,3)
  metal(p,x,y-29,21,11)
  metal(p,x,y-39,22,3)
  p.rect(ink,x-15,y-44,31,4)
  for(let i=-14;i<=14;i+=3) p.rect(brass[4],x+i,y-44,1,3)
  p.rect(brass[6],x-15,y-45,31)
}

function wood(p,x,width,scale) {
  const rand=random(254)
  for(let i=0;i<7*scale;i++) {
    for(let j=0;j<width;) {
      const run=Math.min(width-j,rand(3,26))
      const tone=i===0?5:i<3?rand(3,4):i>5*scale?1:rand(1,3)
      p.rect(oak[tone],x+j,i,run)
      j+=run
    }
  }
  for(let i=0;i<width-14;i+=rand(14,32)) {
    p.rect('#3e262399',x+i,4,11)
    p.rect('#f3a75d77',x+i,5,6)
    p.rect(oak[4],x+i-2,rand(6,10),rand(2,9))
  }
}

function ledger(p,span) {
  const rand=random(944)
  const {rect,line,poly}=p
  for(const s of [-1,1]) {
    poly(ink,0,-31,45*s,-34,56*s,3,0,4)
    poly('#833426',0,-30,43*s,-33,54*s,1,0,3)
    for(let i=0;i<52;i++) {
      const top=-31-Math.round(6*Math.sin(i/16)), bottom=top+31
      const x=i*s
      const first=Math.max(top,(i-52)*4)
      rect(i<3?'#ae6836':i<7?'#dca460':i<12?'#edc07c':'#ffe5ae',x,first,1,bottom-first+1)
      rect('#fff3c1',x,first)
      rect('#b77a43',x,bottom,1,3)
      rect('#f2c487',x,bottom+1)
    }
    for(let row=0;row<8;row++) {
      const last=row===7?rand(22,32):rand(34,37)+row
      for(let i=6;i<last;i+=rand(2,4)) {
        const y=-27+row*3-Math.round(5*Math.sin(i/16))
        rect(row===0?'#933d26':'#683826',s*i,y,rand(1,3),rand(1,2))
      }
    }
    line('#ffdf9f',s,-30,s,-2)
  }
  rect(ink,-1,-30,2,32)
  rect('#661d26',0,-3,5,29)
  rect('#be3930',1,-3,2,27)
  rect('#f37239',1,-3,1,13)
  poly('#d94c29',0,24,4,24,5,29,2,27,0,29)
  // The ink bottle sits just beyond the page, under the existing quill.
  rect(ink,55,-18,22,18)
  rect('#2f3240',57,-16,17,14)
  rect('#111626',62,-16,10,14)
  rect('#eab568',58,-14,2,8)
  rect('#ffe5a0',59,-14,2,3)
  rect('#ffcc6d',72,-10,1,7)
  rect(brass[3],57,-21,18,4)
  rect(brass[6],58,-21,11)
  rect(ink,60,-22,13,2)
  if(span<57) return
  for(let i=0;i<14;i++) {
    const x=67+1.6*i,y=-24-i*3
    const w=2+Math.sin(i/4)*4
    line('#f5cf8c',x,y,x-w,y-5)
    line('#fff0bc',x+1,y,x+w,y-2)
  }
  line('#6c4225',65,-21,89,-66)
  line('#ffe3a2',66,-21,90,-66)
}

function fineLamp(p,x) {
  const {oval,line,rect}=p
  for(const s of [-1,1]) {
    const rim=s<0?'#fff5b9':'#f8bc60'
    line(rim,x+12*s,-155,x+12*s,-130,2)
    line(rim,x+12*s,-130,x+26*s,-101,2)
    line(rim,x+26*s,-101,x+21*s,-79,2)
    line('#ffdd96',x+9*s,-148,x+9*s,-136)
    line('#fff0bdbb',x+13*s,-123,x+21*s,-102)
    line('#ffddb1aa',x+22*s,-98,x+20*s,-89)
  }
  oval('#fff1ad',x,-156,16,3)
  oval('#774223',x,-156,13,2)
  rect('#fffcd1',x-12,-158,14)
  for(const [y,r,h] of [[-12,38,9],[-18,25,7],[-28,9,13],[-36,16,5],[-55,32,17],[-70,33,5]]) {
    metal(p,x,y,r,h)
    rect('#ffdb76',x-r+3,y,Math.round(r*.68))
    rect('#45211c',x+2,y,Math.round(r*.76))
  }
  rect(ink,x-23,-80,47,7)
  for(let i=-21;i<=21;i+=4) rect(brass[4],x+i,-79,2,5)
  rect(brass[6],x-23,-80,47)
  for(const s of [-1,1]) {
    rect(ink,x+32*s,-59,6,5)
    rect(brass[5],x+32*s,-59,5)
  }
}

function fineLedger(p,span) {
  const {rect,poly,line}=p
  const rand=random(944)
  for(const s of [-1,1]) {
    poly(ink,0,-46,66*s,-52,84*s,5,0,6)
    poly('#823026',0,-44,65*s,-51,82*s,3,0,5)
    // Curve the paper and the written lines over the same spine.
    const curve=x=>Math.round(9*Math.sin(x/24))
    for(let i=0;i<78;i++) {
      const y=-47-curve(i), first=Math.max(y,(i-78)*4), x=s*i
      rect(i<5?'#bc7540':i<11?'#e4ad62':i<18?'#f7d390':'#ffe6b3',x,first,1,y+48-first)
      rect('#fff5cc',x,first)
      for(let j=0;j<4;j++) rect(j%2?'#ffcd81':'#a56638',x,y+47+j)
    }
    for(let row=0;row<9;row++) {
      const end=row===8?rand(28,46):rand(54,58)+row
      for(let i=9;i<end;) {
        const length=rand(3,9)
        for(let j=0;j<length;j++,i++) {
          const h=rand(1,3)
          rect(row===0?'#98391d':'#572d20',s*i,-39+row*5-curve(i)-h,1,h)
        }
        i+=rand(2,4)
      }
    }
    line('#fff1ae',3*s,-45,3*s,-3)
  }
  rect('#673b23',-1,-45,3,45)
  rect('#65151d',0,-6,7,45)
  rect('#b62a23',1,-5,4,43)
  rect('#ff9565',1,-5,1,28)
  poly('#d94c29',0,35,6,35,7,43,3,39,0,43)
  rect(ink,82,-28,34,28)
  rect('#292e38',85,-25,27,21)
  rect('#0b1525',92,-23,14,20)
  rect('#ffd280',87,-22,2,14)
  rect('#fff2b1',89,-22,3,4)
  rect('#eeb961',108,-15,2,10)
  metal(p,99,-30,15,4)
  p.oval(ink,99,-33,10,2)
  if(span<57) return
  for(let i=0;i<25;i++) {
    const x=101+1.25*i,y=-38-i*2.35,w=2+Math.sin(i/8)*7
    line('#f5cf8c',x,y,x-w,y-8)
    line('#fff4ca',x+1,y,x+w,y-4)
  }
  line('#774321',98,-32,134,-99,2)
  line('#fff3b9',100,-32,136,-99)
}

export function deskDetail({desk,book,lamp:lampX},scale) {
  const span=lampX-book
  const p=detailSurface(book-28,desk-55,span+43,70,scale)
  p.ctx.translate(28*scale,55*scale)
  wood(p,-25*scale,(span+39)*scale,scale)
  if(scale===4) {
    writingTable(p,span,metal)
  } else if(scale===3) {
    fineLamp(p,span*scale)
    fineLedger(p,span)
  } else {
    lamp(p,span*scale)
    ledger(p,span)
  }
  return p
}
