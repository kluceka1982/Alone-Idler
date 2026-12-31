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
function masonry(p) {
  const scale=4
  const rand=random(1893)
  const unit=scale/2
  const left=-64, right=64
  for(let row=0;row<24;row++) {
    for(let start=Math.round((left-rand(0,17))*unit);start<right*unit;) {
      const end=start+Math.round(rand(14,32)*unit), tone=rand(-1,1)*0.38
      for(let x=start;x<end;x++) {
        const t=x/((41+row*.92)*unit)
        const top=row*5*scale-Math.round(3*scale*(x/(49*unit))**2)
        const shade=Math.min(6,Math.max(0,Math.floor(1.45+6*(t+0.38)**2+tone)))
        for(let dy=0;dy<5*scale;dy++) {
          const y=top+dy
          if(y<0 || y>=115*scale) continue
          const radius=20*scale+Math.floor(y*.092)
          if(x< -radius || x>=radius+scale) continue
          const band=row>=5 && row<10
          const palette=band?red:stone
          const joint=(dy===0 || x===start || (dy===1 && x===start+1))
          p.rect(palette[shade],x,y)
          if(joint && rand(0,7)) p.rect(rand()?'#201c2b9c':'#29222c71',x,y)
          else if(dy===1 && rand(0,4)) p.rect('#fff1cd51',x,y)
          else if(!rand(0,50)) p.rect(rand()?'#181c2a75':'#ffe6b74e',x,y)
          if(band && !rand(0,136)) p.rect(stone[Math.min(6,shade+1)],x,y)
          if(x===start+1 && dy>1) p.rect('#fff1bd48',x,y)
          if(dy===5*scale-1 || x===end-1) p.rect('#20152c41',x,y)
          if(!rand(0,121)) {
            p.rect('#27243480',x,y,2)
            p.rect('#fff2be78',x,y+1)
          }
          // Pitted limewash, a bevel on the lower face and chipped corners.
          if(dy===2 && x>start+2 && x<end-3) p.rect('#fff3cf25',x,y)
          if(dy>=17) p.rect('#26182d30',x,y)
          if(x-start+dy<4 || end-x+19-dy<4) p.rect('#2f1e2c89',x,y)
          if(!rand(0,125) && x<end-5) {
            p.rect('#31202b80',x,y,4)
            p.rect('#261b2480',x+1,y+1,2)
            p.rect('#ffdfaa9a',x+1,y+2,3)
          }
          if(y<17*unit) p.rect(y<5*scale?'#15162799':'#1c203543',x,y)
        }
      }
      // Pockets in the mortar, streaks of lime and patches of worn paint.
      const pits=random(427+row*821+start)
      for(let i=0;i<12;i++) {
        const a=pits(start+3,end-7),dy=pits(2,16)
        const b=row*20+dy-Math.round(12*(a/98)**2)
        if(b<0 || b>451 || Math.abs(a)>73+b*.092) continue
        const n=pits(1,5)
        p.rect('#2c1e3059',a,b,n)
        p.rect('#ffe5ae69',a+1,b+1,n-1||1)
        if(i===0) {
          p.rect('#35263754',a,b,2,4)
          p.rect('#ffe4b660',a+1,b,1,5)
        }
        if(row>=5 && row<10 && i%5===0) {
          p.rect('#39172894',a,b,n+1,2)
          p.rect('#e1ad75a3',a,b+1,n)
          p.rect('#efd7a7a4',a+1,b+2,2)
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

export function towerWall4(p,pattern='1111') {
  p.ctx.save()
  p.ctx.translate(0,-95*4)
  for(let y=0;y<460;y++) {
    const r=83+Math.floor(y*.092)
    p.rect(ink,-r,y,2*r+4)
  }
  masonry(p)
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
  for(const row of [5,10]) for(let x=-90;x<=90;x++) {
    const y=row*20-Math.round(12*(x/98)**2)
    if(Math.abs(x)>78+y*.092) continue
    p.rect('#371f2e93',x,y-2,1,3)
    p.rect('#ffdea478',x,y-3)
    if(x%27===0) p.rect('#33212b91',x,y-3,2,4)
  }
  lanternWindow(p,-38,52,pattern[0]==='1')
  lanternWindow(p,38,172,pattern[1]==='1')
  lanternWindow(p,66,288,pattern[2]==='1')
  for(const branch of [[-54,282,13,51],[-49,270,34,32],[-50,277,-13,28],[-39,241,16,16],[-26,250,6,20]]) {
    leaves(p,...branch)
  }
  p.ctx.restore()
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

export function deskDetail({desk,book,lamp:lampX},action) {
  const scale=4
  const span=lampX-book
  const p=detailSurface(book-28,desk-55,span+43,70,scale)
  p.ctx.translate(28*scale,55*scale)
  wood(p,-25*scale,(span+39)*scale,scale)
  writingTable(p,span,metal,action)
  return p
}
