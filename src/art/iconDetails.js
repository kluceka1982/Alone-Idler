import { rivet, timber } from './architecture.js'
import { cord } from './buildSite.js'
import { coastShed } from './coastSheds.js'
import { brassVane, landingDeck, rainCask } from './coastFittings.js'
import { cliffCottage, observatoryBody } from './cliffBuildings.js'
import { compassRose } from './compass.js'
import { enamel } from './study4.js'

const ink='#111525',gold='#ec9c43',cream='#ffe7a2',teal='#458178'

// Use the finished buildings wherever their silhouette still reads at 32 px.
// The remaining icons keep the original outline and gain details inside it.
export function detailedIcon(p,name,paint) {
  const q=p.fine,{ctx,rect,line,oval,poly}=q
  switch(name) {
    case 'boathouse':
      coastShed(p,'boathouse',16,27,0)
      for(let i=0;i<6;i++) rect(i%2?'#84e1de':'#3e94ad',4+i*4,28+i%3,5,.75)
      return
    case 'depot':
      ctx.translate(16,28)
      ctx.scale(.8,.8)
      cliffCottage(p,'hut',5,0)
      timber(q,-14,0,1,0,3)
      timber(q,-12,-4,3,-4,3)
      cord(q,-8,-6,-8,2)
      return
    case 'smokehouse':
      ctx.translate(16,29)
      ctx.scale(.79,.79)
      cliffCottage(p,'smokehouse',5,0,true,{time:0})
      return
    case 'observatory':
      ctx.translate(16,30)
      ctx.scale(.35,.35)
      observatoryBody(p,0,0,5,0,0)
      return
    case 'vane':
      ctx.translate(16,77)
      brassVane(q,0,-1.27,()=>timber(q,0,-50,0,-71,1.5))
      return
    case 'barrel':
      ctx.translate(16,-7)
      ctx.scale(1.65,1.65)
      rainCask(q,0,1)
      return
    case 'landing': case 'pier':
      for(const x of [4,16,28]) {
        timber(q,x,27,x,10,3)
        for(let i=0;i<3;i++) line(i%2?gold:cream,x-2,10+i,x+1.5,9+i,.75)
        for(let i=0;i<3;i++) rect(i%2?'#68c4cd':'#4085a5',x-3+i,26+i,6,.75)
      }
      ctx.drawImage(landingDeck(),0,13,32,12)
      if(name==='landing') {
        cord(q,4,8,16,12)
        cord(q,16,12,28,8)
      }
      for(const x of [4,16,28]) rivet(q,x,20)
      return
    case 'tea':
      ctx.translate(12,27)
      ctx.scale(1.32,1.24)
      enamel(q,0,0,1)
      ctx.globalCompositeOperation='destination-out'
      oval(ink,9.25,-7,1.75,2.75)
      ctx.globalCompositeOperation='source-over'
      for(const a of [-2,2]) {
        line('#fdf4d7',a,-16,a+1,-18,.75)
        line('#bff1ff',a+1,-18,a,-20,.5)
      }
      return
  }
  ctx.save()
  paint(p)
  ctx.restore()
  switch(name) {
    case 'chartroom':
      for(let i=0;i<6;i++) {
        line('#9e653b80',6,8+i*3.5,25,8+i*3.5)
        line('#9e653b80',7+i*3.5,8,7+i*3.5,26)
      }
      for(const x of [3,26]) {
        rect('#ae632e',x+2,5,.75,24)
        for(const y of [6,28]) rivet(q,x+1.25,y)
      }
      compassRose(q,16,17)
      break
    case 'breakwater':
      for(const x of [7,17,2,12,22]) {
        const y=x%2?17:24
        poly('#454456',x+2,y-2,x+7,y-7,x+9,y-2)
        line('#d6ab72',x+1,y-4,x+2,y-8,.75)
        line('#232538',x+4,y-8,x+4.75,y-5,.5)
        for(let i=0;i<8;i++) rect(i%2?'#776862':'#b8aa87',x+2+i*.5,y-3-i%4,1,.5)
        rect('#979448',x+2,y-9,3,.75)
      }
      for(let i=0;i<12;i++) rect(i%3?'#7fcbd5':'#eaf8de',2+i*2,24+i%4,3,.5)
      break
    case 'fogBell':
      for(const x of [3,29]) timber(q,x,28,x,6,1.75)
      timber(q,2,5,30,5,2)
      for(const x of [3,29]) rivet(q,x,5)
      break
    case 'rowboat':
      timber(q,6,6,20,24,1)
      poly(ink,16,21,19,19,24,25,21,28)
      poly(teal,17,21,19,20,23,25,21,27)
      line(cream,18,21,22,25,.5)
      break
    case 'lookout':
      for(let i=0;i<5;i++) line(i%2?'#81412c':'#fdb259',16,2,7+i*4.5,7,.75)
      for(let i=0;i<4;i++) rect('#ffd260',10+i*3,8,.5,4)
      for(let i=0;i<4;i++) {
        rect('#a9583966',10,20+i*2.5,12,.5)
        rect('#87452577',12+i%2*4,20+i*2.5,.5,2.5)
      }
      for(const y of [12,18]) rect(gold,4,y,24,.5)
      for(let i=5;i<30;i+=6) rivet(q,i,18)
      break
    case 'binoculars':
      for(const x of [8,24]) {
        const a=x===8?11:21
        rect('#547181',a-3,5,1.25,8)
        rect('#ffd77c',a-4,8,7,.5)
        for(let j=0;j<5;j++) rect('#998274',a-3+j,6,.5,1.5)
        oval('#203344',x,21,5.75)
        oval('#447ba1',x,21,5)
        oval('#68c5cc',x-1,20,3.75)
        line('#fffddc',x-4,21,x,17,.75)
        line('#c4ffff',x,24,x+3,21,.5)
      }
      rivet(q,16,12.5)
      break
    case 'stars':
      for(let i=0;i<23;i++) {
        const a=i*2.4,r=4+i*.44
        rect(i%3?'#97bfe7':'#ffffff',16+Math.sin(a)*r,16+Math.cos(a)*r,.5,.5)
      }
      for(const [x,y,r] of [[11,12,7],[20,21,5],[23,8,3]]) {
        for(const d of [-1,1]) {
          line(cream,x-d*r*.6,y-r*.6,x+d*r*.6,y+r*.6,.5)
          poly('#fffdda',x,y-r,x+d*2,y,x,y+r)
        }
      }
      break
    case 'harmonica':
      for(let i=4;i<28;i+=4) {
        rect(gold,i-.5,15,.5,6)
        rect('#43617a',i,19,2,.75)
      }
      for(const y of [12,22]) {
        rect('#fffde0',4,y+.25,24,.5)
        for(const x of [4,28]) rivet(q,x,y+1)
      }
      break
    case 'walk':
      for(const [x,y] of [[2,3],[11,8]]) {
        rect('#e57e3d',x+2,y+5,.75,12)
        for(let j=0;j<4;j++) {
          line(cream,x+6,y+5+2*j,x+10,y+6+2*j,.5)
          rivet(q,x+6,y+5+2*j)
        }
        for(let j=1;j<17;j+=3) rect('#b26e37',x+j,y+19,2,.75)
        line('#ffc067',x+10,y+13,x+15,y+16,.5)
      }
      break
    case 'carve':
      line('#9bcae4',15,11,26,6,.75)
      line('#fbd475',6,23,13,14,.5)
      for(let i=0;i<3;i++) rivet(q,7+i*3,23-i*3.5)
      for(const x of [18,25]) {
        oval(gold,x,26,2,1.5)
        oval(ink,x+.5,26,1.25,.75)
      }
      break
    case 'shower':
      for(let i=0;i<3;i++) {
        const r=3+4*i
        for(let j=-r;j<r;j+=4) {
          rect('#732e26',15+j,5+i*3,3.75,2.5)
          rect(gold,15+j,6.75+i*3,3.5,.5)
        }
      }
      timber(q,3,14,29,14,1.5)
      for(let x=7;x<31;x+=7) {
        line('#c2f6ff',x,19,x-2,24,.5)
        oval('#8fd7e6',x-2,26,1.5,2)
        oval('#f5ffff',x-2.5,26,.5)
      }
      break
    case 'warm':
      for(const y of [5,25]) {
        rect('#794439',4,y,24,2.5)
        rect(gold,4,y,24,.75)
        for(const x of [6,16,26]) rivet(q,x,y+1)
      }
      for(const x of [8,15,22]) rect('#9e6d4a',x,10,.5,13)
      for(let j=0;j<11;j++) {
        const a=j*Math.PI/10
        oval(gold,16+9*Math.cos(a),17-9*Math.sin(a),.5)
      }
      break
    case 'paw':
      oval('#d8823b',16,23,8,5)
      oval('#ffc86a',16,22,7,5)
      oval('#ffdc81',16,20,5,4)
      line('#fff6c3',12,20,14,18,.75)
      for(const [x,y] of [[5,13],[12,7],[20,7],[27,13]]) {
        oval('#e89452',x,y,2.5,3)
        oval('#ffcc7c',x-.5,y-.5,2,2.25)
        oval('#fff1ba',x-1,y-1.5,.75)
      }
      break
    case 'write':
      for(let i=0;i<10;i++) {
        line('#ca8540',14+i,17-i,14+i,12-i*.8,.5)
        line('#f1b85c',14+i,19-i,17+i,16-i*.8,.5)
      }
      rect('#9ed1df',6,22,1,4)
      rect('#334462',11,22,1.5,4)
      oval(ink,9,19,4,1)
      break
    case 'letters':
      for(const x of [3,28]) {
        line('#bb7944',x,24,14,16,.5)
        line(gold,x,8,15,18,.5)
      }
      rect('#eaba68',4,24,23,.5)
      oval('#862939',16,17,4)
      oval('#df4b32',16,16.75,3)
      poly(cream,16,14,17,16,18.5,17,16,19,14,17)
      break
    case 'chart':
      for(let i=0;i<5;i++) {
        rect('#a0795070',4,8+i*3.5,24,.25)
        rect('#a0795070',5+i*5,8,.25,15)
        rect('#a72d22',9+i*3,21-i%2,.75,.75)
      }
      line('#71906a',5,20,15,13,1)
      line('#277d78',5,22,15,15,.75)
      line(ink,22,9,22,16,.5)
      break
    case 'watch':
      for(let i=0;i<19;i++) rect(i%2?'#70b3cb':'#edd891',5+i*7%20,20+i%7,2,.5)
      for(const x of [4,17]) {
        line('#daffffaa',x,11,x+4,5,.75)
        line('#daffffaa',x+2,11,x+6,5,.25)
      }
      rect(gold,15,4,.5,23)
      rect(gold,4,14,23,.5)
      rivet(q,16,15)
      break
    case 'doze':
      for(const x of [11,16,21]) {
        line('#ef8a48',x-3,10,x,13,.5)
        line('#ef8a48',x,13,x+3,10,.5)
        rivet(q,x,13)
      }
      for(const x of [6,25]) {
        oval('#933535',x,17,3)
        oval('#ed8b48',x,17,2.5)
        rivet(q,x,17)
      }
      for(let i=0;i<8;i++) rect(cream,9+i*2,20,.75,.75)
      break
    case 'seat':
      for(const y of [8,14,21]) {
        timber(q,4,y,28,y,3)
        for(const x of [7,24]) rivet(q,x,y)
      }
      break
    case 'pipe':
      oval('#653034',22,15,6,2)
      oval('#dd5330',22,15,4,1.5)
      for(let i=0;i<6;i++) rect(cream,19+i,14.5+i%2,.75,.5)
      rect('#923629',17,19,10,.5)
      rect('#ffc871',17,20,10,.5)
      line('#fff598',4,14,15,22,.5)
      break
    case 'read':
      for(const d of [-1,1]) {
        line('#995030',16,25,16+6*d,22,.5)
        rect('#dfa15b',d<0?4:26,6,1,16)
        for(let i=0;i<5;i++) line('#95432f',16+3*d,10+i*2.5,16+(i===4?7:10)*d,9+i*2.5,.5)
      }
      rect('#b9382a',18,7,1.5,21)
      break
  }
}
