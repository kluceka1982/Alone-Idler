import { leafBlade } from './foliage.js'
import { surface } from './pixels.js'
import { sideWind } from './wind.js'
import { at } from './roomKeeper.js'
import { easel, gramophone, homeIcon } from './home.js'
import { lanternPieces } from '../game/recipes.js'
import { detailIcon } from './lanternDecor.js'
import { towerPiece } from './lanternProps.js'
import { lectern, telescope } from './lanternInstruments.js'
import { roomGrid } from './roomArt.js'
import { stud, oak } from './roomMaterials4.js'

const ink='#100f19', edge='#e3a65c', brass='#a45b25', cream='#ffe59b'
const blue='#244565', sea='#4978a0', sky='#9abdd1'
const colours={ wood:'#b85939', fish:'#457e98', ships:'#866496', lit:'#d79637' }

function benchFrame(p,x,y,stage) {
  const {rect,oval,line,poly}=p
  oval('#130e1a88',x,y+35,32,2)
  if(stage>=2) for(const a of [x-26,x+19]) {
    rect(ink,a,y+4,8,32)
    rect('#713528',a+1,y+5,6,30)
    rect('#bc6636',a+1,y+5,3.75,29)
    rect('#efad57',a+1,y+5,.75,29)
    for(let i=0;i<14;i++) {
      const u=a+1.5+(i*7%16)/4,v=y+6+(i*13%20)
      line(i%2?'#50202a88':'#ffa95199',u,v,u+.25,v+2+i%4,.25)
    }
    rect(edge,a+1,y+5,6,.5)
    stud(p,a+4,y+8)
    rect(ink,a,y+29,8,5)
    rect('#406268',a+.5,y+29.5,7,3)
    rect('#97b9ad',a+1,y+29.5,6,.5)
    stud(p,a+4,y+31)
  }
  if(stage>=3) {
    line(ink,x-24,y+4,x+21,y+21,5)
    line('#974729',x-23,y+5,x+22,y+22,3.5)
    line(edge,x-23,y+5,x+22,y+22,.75)
    oak(p,x-25,y+21,51,5)
    for(const a of [-22,22]) stud(p,x+a,y+23)
  }
  if(stage===4) {
    oak(p,x-30,y-1,61,6)
    for(const a of [-23,-14,14,23]) stud(p,x+a,y+2)
  }
  for(let i=0;i<5-stage;i++) {
    const a=x-24+i%2*4,b=y+32-i*4
    oak(p,a,b,40,3)
    rect('#e29951',a+34,b,6,3)
    oval('#974727',a+37,b+1.5,2,.75)
    rect('#ffcf7e',a+36,b+1,2,.5)
  }
  // A toothed saw rests across the loose stock.
  const a=x-18,b=y+35.5-(5-stage)*4
  poly(ink,a,b-5,a+26,b-3,a+26,b,a,b)
  poly('#82929d',a,b-4.5,a+25,b-2.5,a+25,b-1,a,b-1)
  line('#c1d9d3',a,b-4.5,a+24,b-2.5,.5)
  for(let i=1;i<25;i+=1.5) rect('#dce5ce',a+i,b-1,.75,1)
  oval(ink,a,b-3,5,3.5)
  oval('#c56831',a,b-3,4,2.75)
  oval(ink,a-.5,b-3,2,1.5)
  stud(p,a+3,b-3,.75)
}

function materials(p,x,y,order,stage) {
  const {rect,oval,line}=p
  const cloth=['curtains','rug','hammock','drapes','runner','wovenMat','catPad','paddedSeat'].includes(order)
  const metal=['brassRail','scopeMount','lamp','gramophone'].includes(order)
  for(let i=0;i<=stage;i++) {
    const a=x+(i?i-5:-8),b=y-5-i*3.5,w=i?21:30
    if(cloth) {
      rect(ink,a-.5,b-.5,w+1,4)
      rect(i%2?blue:'#315e82',a,b,w,3)
      rect('#7daeb8',a,b,w,.5)
      for(let j=2;j<w-2;j+=1.5) rect('#f6cb83',a+j,b+1,.75,.5)
      oval(ink,a,b+1.25,2,2)
      oval(sky,a,b+1.25,1.5)
      oval(blue,a,b+1.25,.75)
      rect(cream,a-1,b+.25,.75,.5)
    } else if(metal) {
      rect(ink,a-.5,b-.5,w+1,4)
      for(const [j,c] of ['#ad5824',cream,'#f3ab43','#dc842c','#994126','#572725'].entries())
        rect(c,a,b+j*.5,w,.5)
      oval(ink,a+w,b+1.25,1.75)
      oval(edge,a+w,b+1.25,1.25)
      oval('#47222a',a+w,b+1.25,.75)
    } else {
      oak(p,a,b,w,2.75)
      rect('#d88846',a+w-4,b,4,2.5)
      oval('#743627',a+w-2,b+1.25,1.5,.75)
      rect(cream,a+w-3,b+.75,1.5,.25)
    }
  }
  const end=y-5-stage*3.5
  line(ink,x-10,y-4,x+4,end-2,2.5)
  line(cloth?sky:'#cb7534',x-9.5,y-3.5,x+4.5,end-1.5,1.5)
  line(cream,x-9.5,y-3.5,x+4.5,end-1.5,.5)
  if(cloth) {
    oval(ink,x+5,end-1,1.75)
    oval(cream,x+5,end-1,1.25)
    oval(blue,x+5,end-1,.5)
  } else {
    line(ink,x+1,end-5,x+7,end,3)
    line('#6c8291',x+1.5,end-4.5,x+7.5,end+.5,2)
    line('#c8daca',x+1.5,end-4.5,x+7.5,end+.5,.5)
  }
  for(let i=0;i<stage*3;i++) {
    const a=x-20+i*3,b=y+32+i%3
    line(ink,a,b,a+2,b-.75,1)
    line(cloth?sky:edge,a,b,a+2,b-.75,.5)
  }
}

export function workInProgress(p,{x,y},order,stage) {
  if(p.density===4) return order==='bench'?benchFrame(p,x,y,stage):materials(p,x,y,order,stage)
  const {rect,line,oval}=p
  if(order==='bench') {
    if(stage>=2) for(const a of [-26,19]) {
      rect(ink,x+a,y+4,8,32)
      rect(brass,x+a+1,y+5,5,30)
    }
    if(stage>=3) {
      rect(ink,x-26,y+20,51,7)
      rect(brass,x-25,y+21,49,5)
      line(edge,x-22,y+6,x+22,y+20,2)
    }
    if(stage>=4) {
      rect(ink,x-31,y-2,63,9)
      rect(brass,x-30,y,61,5)
      rect(edge,x-30,y-1,61)
    }
    for(let i=0;i<5-stage;i++) {
      const a=x-24+i%2*4,b=y+32-i*4
      rect(ink,a,b,40,5)
      rect(brass,a+1,b+1,38,3)
      rect(edge,a+1,b+1,38)
    }
    return
  }
  const cloth=['curtains','rug','hammock','drapes','runner'].includes(order)
  const colour=cloth?sea:brass, trim=cloth?sky:edge
  rect(ink,x-9,y-6,32,5)
  rect(colour,x-8,y-5,30,3)
  for(let i=0;i<stage;i++) {
    const b=y-6-i*3
    rect(ink,x-5+i,b-3,23,4)
    rect(colour,x-4+i,b-2,21,3)
    rect(trim,x-4+i,b-2,21)
    if(cloth) oval(cream,x-3+i,b-1,1)
  }
  line(ink,x-12,y-3,x+3,y-13,2)
  line(cream,x-12,y-3,x+3,y-13)
  for(let i=0;i<stage*3;i++) rect(trim,x-20+i*3,y+32+i%3,2)
}

function bench(p,x,y) {
  const {rect,line,oval}=p
  for (const a of [-26,19]) {
    rect(ink,x+a,y+3,8,33)
    rect('#79402a',x+a+1,y+4,5,30)
    rect(edge,x+a+1,y+8,1,25)
  }
  rect(ink,x-26,y+20,51,9)
  rect('#75402a',x-24,y+22,48,5)
  rect('#bf7136',x-24,y+22,48)
  rect(ink,x-31,y-2,63,9)
  rect('#91472a',x-30,y,61,5)
  rect(edge,x-30,y-1,61,2)
  rect(cream,x-24,y-1,30)
  for(const a of [-23,-14,12,22]) rect(ink,x+a,y+2,2,2)
  // Iron vise, brass screw and a horizontal plane.
  rect(ink,x+7,y-7,14,20)
  rect('#515165',x+9,y-6,10,16)
  rect(sky,x+8,y-6,12,2)
  line(ink,x+8,y+18,x+21,y+5,3)
  line(edge,x+9,y+19,x+22,y+6)
  oval(brass,x+15,y+13,3)
  oval(cream,x+15,y+12,1)
  rect(ink,x-24,y-7,24,6)
  rect('#ab582e',x-22,y-6,20,3)
  line(ink,x-14,y-11,x-10,y-5,4)
  line(sky,x-13,y-11,x-9,y-5)
  oval(edge,x-21,y-8,2)
  for(let i=0;i<4;i++) oval('#d69253',x-11+i*5,y+20-i%2,3,1)
  if(p.density===4) {
    for(const a of [-25,20]) {
      rect('#d4793d',x+a+1,y+8,.5,25)
      rect('#462127',x+a+4,y+11,.75,21)
      for(let j=0;j<9;j++) rect('#582927',x+a+2+j%2,y+9+j*2,.25,1.5+j%3)
      rect('#3f444c',x+a-1,y+30,7,3)
      rect('#8c9483',x+a-1,y+30,7,.5)
      stud(p,x+a+2.25,y+31.25,.875)
    }
    oak(p,x-24,y+22,48,5)
    for(const a of [-21,22]) stud(p,x+a,y+24,1.25)
    for(let i=0;i<7;i++) {
      const a=x-12+i*3,b=y+20-i%2
      oval('#a95b2c',a,b,2,1.5)
      oval('#ffca74',a,b-.5,1.5,1)
      oval('#8c3d25',a,b-.25,.75,.5)
    }
    for(let i=-26;i<4;i+=5) {
      rect('#613126',x+i,y+3+i%2,4,.5)
      rect('#ed9953',x+i,y+4,2,.25)
    }
    for(let i=-3;i<=8;i+=1.5) line('#262937',x+13,y+i,x+17,y+i+1,.5)
    rect('#b9cbcb',x+9,y-4,.75,12)
    stud(p,x+15,y+12,2)
    rect(cream,x-22,y-6,7,.5)
    rect('#ef8a41',x-22,y-3.5,20,.5)
    rect('#c68240',x-17,y-5.5,5,1.25)
    for(const a of [-19,-6]) stud(p,x+a,y-4.5,.75)
    line(cream,x+9,y+19,x+22,y+6,.5)
    for(const a of [9,22]) stud(p,x+a,y+28-a,1)
    rect('#e8f4e3',x+8,y-6,10,.5)
    for(let j=0;j<9;j++) rect('#60717e',x+9+j,y-5.25,.5,1)
  }
}

export function ship({line,poly,rect,density},x,y) {
  line(ink,x-14,y-6,x+13,y-6,2)
  poly('#853721',x-13,y-5,x+13,y-5,x+8,y-1,x-10,y-1)
  rect(edge,x-11,y-5,21)
  rect(ink,x-9,y-1,17,2)
  for (const [a,b] of [[-5,-26],[4,-23]]) {
    line(ink,x+a,y+b,x+a,y-6,2)
    line(edge,x+a,y+b,x+a,y-6)
    poly('#ca915c',x+a-1,y+b+2,x+a-8,y-8,x+a-1,y-7)
    poly('#ffdf9a',x+a-1,y+b+2,x+a-6,y-9,x+a-1,y-9)
  }
  poly('#ffedba',x+6,y-21,x+13,y-8,x+6,y-8)
  rect('#d45335',x-11,y-26,6,3)
  if(density===4) {
    for(const [a,b] of [[-5,-26],[4,-23]]) {
      for(let i=1;i<=4;i++) {
        const v=b+3+i*3
        line('#bd793d',x+a-1-i,y+v,x+a-1,y+v+.5,.25)
      }
      rect('#fff4c4',x+a+.25,y+b+1,.25,17)
      line('#ffa134',x+a+.5,y+b+5,x+a+5,y+b+5,.5)
    }
    for(let i=0;i<4;i++) line('#c1763e',x+6,y-19+i*3,x+7+i*1.5,y-17+i*3,.25)
    rect('#ffe1a3',x-10,y-25.5,4,.5)
    rect('#8b251c',x-11,y-23.75,6,.5)
    line('#854428',x-13,y-5,x+11,y-5,.5)
    for(const d of [-1,1]) {
      line('#eda85d',x+4,y-22,x+d*13,y-6,.5)
      line('#b57d49',x-4,y-24,x+d*13,y-6,.25)
    }
    for(let i=-9;i<9;i+=3) rect('#ffe5a4',x+i,y-4,1,.75)
    rect('#eea75a',x-10,y-2,18,.5)
  }
}

export function flowers(p,x,y) {
  const {rect,line,oval,density}=p
  for (let i=-3;i<=3;i++) {
    const a=x+i*4, b=y-16-(i*i+4*i+20)%7
    line('#41552d',x+i*3,y-6,a,b,2)
    oval('#7f9141',a-2,b+5,3,2)
    rect('#d0c063',a-3,b+4,2)
    oval(ink,a,b,4,3)
    oval(i%2?'#bd4554':'#ef925d',a,b,3,2)
    rect('#ffd590',a-1,b-2,2,2)
    if(density===4) {
      for(let j=0;j<5;j++) {
        const u=a+2*Math.cos(j*1.26),v=b+1.5*Math.sin(j*1.26)
        oval(i%2?'#ed7475':'#ffb475',u,v,1,.75)
        line('#cd564b',a,b,u,v,.25)
        rect('#ffe3ab',u-.5,v-.5,.75,.25)
      }
      oval('#ffc765',a,b,1)
      for(let j=0;j<7;j++) oval('#fff1aa',a+Math.cos(j*.9),b+.75*Math.sin(j*.9),.25)
      oval('#b34327',a,b,.5)
      leafBlade(p,a,b+6,a-5,b+4,1.75,'#617c39','#c4c56f')
    }
  }
  rect(ink,x-16,y-10,32,10)
  rect('#9a4832',x-14,y-9,28,8)
  rect('#dd8851',x-16,y-9,32,2)
  for(let i=-12;i<=12;i+=4) rect('#662c24',x+i,y-6,1,5)
  if(density===4) {
    rect('#ffd482',x-15,y-9,29,.5)
    rect('#582325',x-14,y-7,28,.75)
    rect('#e88542',x-14,y-1.5,28,.5)
    for(let i=-12;i<12;i+=4) {
      rect('#e37944',x+i+1,y-6,.5,4)
      rect('#742731',x+i+2.5,y-5,.25,2)
      oval(ink,x+i+.5,y-8,.625)
      rect(cream,x+i+.25,y-8.25,.5,.5)
    }
  }
}

export function curtain({rect,line,density},x,y,dir,h) {
  if(density===4) {
    for(let i=0;i<h;i+=.25) {
      const t=i/h,w=6+14*Math.abs(1-t*1.6)
      const trim=i>h-3 || Math.abs(t-.64)<.018
      for(let j=0;j<w;j+=.25) {
        const fold=3*j/w, u=fold%1
        const c=trim?(u<.4?'#ffe9a7':'#ba6534'):
          ['#13213c','#27466d','#5590ac','#81b3c1','#497b9b','#355879','#25416c','#162944'][Math.floor(u*8)]
        rect(c,x+j*dir,y+i,.25,.25)
        if(i%1===0) rect('#130e2a38',x+j*dir,y+i,.25,.25)
      }
    }
    for(let i=0;i<14;i++) line(i%2?edge:cream,x+i*dir,y+h-1,x+i*dir,y+h+i%3,.5)
    return
  }
  for(let i=0;i<h;i++) {
    const t=i/h
    const width=Math.round(6+14*Math.abs(1-t*1.6))
    for(let j=0;j<width;j++) {
      const colour=i>=h-3 || Math.abs(t-0.64)<0.018 ? edge :
        [ink,blue,sea,sea,blue,'#162a47'][Math.floor(j/width*18)%6]
      rect(colour,x+j*dir,y+i,1,1+(i===h-1?j%4:0))
    }
  }
}

export function windowDraft(frame) {
  if(!frame.motion) return 0
  const gust=Math.max(frame.storm,frame.thunderstorm,frame.seasonal?.leaves??0)
  return sideWind(frame)*(.48+.52*gust)
}

// Hang only the linen the keeper has put up. The top and the brass tie
// stay fixed, with a little more play in the free hem below the tie.
export function createCurtains(pane,density=1,upstairs=false) {
  const {x,y,width}=pane
  const height=pane.height+(upstairs?5:0)
  const inset=upstairs?4:5
  const cloth=density===4?roomGrid(20,height+3):surface(20,height+3)
  curtain(cloth,0,0,1,height)
  return (p,frame,withFlowers,side)=>{
    const {time}=frame
    const draft=windowDraft(frame)*(upstairs?.75:1)
    const ctx=p.ctx
    for(const dir of [1,-1]) {
      if(side && side!==dir) continue
      ctx.save()
      ctx.translate((x+(dir===1?0:width)-inset*dir)*density,(y-(upstairs?4:3))*density)
      ctx.scale(dir,1)
      if(!draft) ctx.drawImage(cloth.canvas,0,0)
      else for(let row=0;row<height+3;row+=3) {
        const t=row/height
        const loose=t<0.64 ? 2*Math.sin(Math.PI*t/0.64) : 11*(t-0.64)
        const wave=.65+.4*Math.sin(3.1*time-4*t+dir)+.2*Math.sin(5.3*time-7*t)
        const offset=Math.round(dir*loose*draft*wave*density)
        ctx.drawImage(cloth.canvas,0,row*density,20*density,3*density,offset,row*density,20*density,3*density)
      }
      ctx.restore()
    }
    if(withFlowers) flowers(p,x+width-21,pane.bottom)
  }
}

export function fittings(p,l,w,action) {
  const {pane,station,floor,narrow}=l
  const {rect,poly}=p
  bench(p,station.x,station.y)
  const right=pane.x-10, shelf=floor-119
  if (w.pieces.ship?.shown) {
    rect('#171523',right-29,shelf-67,29,30)
    if(action!=='rigging') ship(p,right-15,shelf-38)
  }
  if(w.pieces.gramophone?.shown) {
    rect('#171523',l.playerX-15,l.playerY-29,30,31)
    if(action!=='record') at(p,l.playerX,l.playerY,()=>{
      p.ctx.scale(.7,.7)
      gramophone(p)
    })
  }
  if(w.pieces.easel?.shown && action!=='paint') {
    if(narrow) rect('#171523',right-32,l.easelY-30,31,31)
    at(p,l.easelX,l.easelY,()=>{
      const size=narrow?.64:.84
      p.ctx.scale(size,size)
      easel(p)
    })
  }
  if (w.bound.length) {
    // Reserve the easel's place even while it is on the desk for painting.
    let shelf=floor-119
    if(narrow && l.h<350 && w.pieces.gramophone?.shown) {
      shelf-=w.pieces.easel?.shown?111:74
      if(shelf<=47) {
        // The tall bookcase stops short of the ceiling in the lowest rooms.
        shelf=Math.max(32,shelf)
        rect(ink,right-27,shelf,29,4)
        rect(edge,right-26,shelf+1,27)
      }
    }
    const count=Math.min(w.bound.length,narrow?3:6)
    for (let i=0;i<count;i++) {
      const x=right-8-i*8
      rect(ink,x-1,shelf-30,9,30)
      rect(i%2?'#7b3032':'#315065',x,shelf-29,7,29)
      for (const dy of [3,6,22,25]) rect(edge,x,shelf-dy,6)
      rect(cream,x+1,shelf-18,4,6)
      rect('#9b5031',x+2,shelf-16,2,2)
      if(p.density===4) {
        rect('#f6b35a',x+.5,shelf-28,.5,27)
        rect('#22152885',x+5,shelf-29,1.5,29)
        for(let j=0;j<=i;j++) rect(cream,x+1+j*.75,shelf-10,.5,2)
        rect(brass,x+1,shelf-19,4,.5)
      }
    }
  }
  if (w.pieces.curtains?.shown) {
    rect(ink,pane.x-10,pane.y-6,pane.width+20,5)
    rect(edge,pane.x-9,pane.y-5,pane.width+18)
    for (const side of [0,1]) {
      const dir=1-2*side
      const x=pane.x+side*pane.width
      p.oval(brass,x-10*dir,pane.y-4,3)
      p.oval(cream,x-11*dir,pane.y-5,1)
    }
  }
  const flags=w.plans.filter(plan=>plan.finished!==null).sort((a,b)=>a.finished-b.finished)
    .slice(-Math.floor((pane.width-44)/13))
  if (!flags.length) return
  const middle=pane.x+Math.round(pane.width/2)
  const top=x=>pane.y-2+Math.round(12*Math.sin((x-pane.x)*Math.PI/pane.width))
  const left=middle-Math.round(flags.length*6.5)
  const step=p.density===4?.25:1
  for(let x=pane.x;x<=pane.x+pane.width;x+=step) {
    const b=pane.y-2+Math.round(12*Math.sin((x-pane.x)*Math.PI/pane.width)/step)*step
    rect(edge,x,b,step,1)
    if(p.density===4) rect(x%2<1?cream:'#8b472c',x,b,step,.5)
  }
  flags.forEach(({kind},i)=>{
    const x=left+i*13, y=top(x+6)
    poly(ink,x,y,x+13,y,x+6,y+16)
    poly(colours[kind],x+1,y,x+12,y,x+6,y+13)
    rect(cream,x+5,y+3,3,3)
    if(p.density===4) {
      const {line}=p
      rect('#ffe4a280',x+1,y,11,.75)
      poly('#1a172b55',x+6,y+1,x+12,y+1,x+6,y+13)
      for(const d of [-1,1]) {
        stud(p,x+6.25+d*4.25,y+.75,.625)
        for(let j=0;j<6;j++) line(cream,x+6+d*(4-j*.6),y+2+j*1.5,x+6+d*(3.75-j*.6),y+2.75+j*1.5,.25)
      }
      poly(cream,x+6,y+2,x+7,y+4,x+9,y+5,x+7,y+6,x+6,y+9,x+5,y+6,x+3,y+5,x+5,y+4)
      rect(brass,x+5.5,y+4.5,1,1)
    }
  })
}

export function bedsideLamp({rect,oval,poly,line,density},x,y,lit=true) {
  oval(ink,x,y-2,10,3)
  oval(brass,x,y-3,9,2)
  rect(edge,x-7,y-4,14)
  rect(ink,x-3,y-17,7,13)
  rect(edge,x-2,y-17,2,13)
  oval(brass,x,y-8,5,3)
  rect(cream,x-3,y-10,3,2)
  oval(lit?cream:brass,x,y-16,6,4)
  poly(ink,x-9,y-30,x+9,y-30,x+15,y-14,x-15,y-14)
  poly(lit?'#d26929':'#63423b',x-8,y-29,x+8,y-29,x+13,y-15,x-13,y-15)
  poly(lit?'#ffb842':'#865849',x-5,y-29,x+4,y-29,x+9,y-16,x-10,y-16)
  poly(lit?cream:'#a5785c',x-3,y-28,x+1,y-28,x+3,y-16,x-5,y-16)
  rect(lit?'#fff4bb':brass,x-13,y-16,27,2)
  rect(edge,x-8,y-29,16)
  if(density===4) {
    for(let i=-8;i<=8;i+=2) line('#81331f77',x+i,y-29,x+i*1.55,y-16,.5)
    if(lit) rect('#fffeda',x-8,y-28,16,.5)
    rect(brass,x-13,y-14,27,.5)
    rect(cream,x-1,y-13,.5,9)
    for(let i=-12;i<=12;i+=2) {
      rect(brass,x+i,y-15.5,.75,.5)
      rect('#d78b41',x+i,y-13.75,.5,1.5)
      oval(lit?cream:edge,x+i+.25,y-12.25,.5,.625)
    }
    for(const z of [-11,-6,-4]) {
      rect('#5c3026',x-3,y+z,6,.75)
      rect(edge,x-3,y+z,4,.5)
    }
    oval('#fff2b0',x-2,y-9,1.25,.75)
    rect('#ffe1a6',x-6,y-2.5,7,.5)
  }
}

export function nightstand(p,x,y) {
  const {rect,oval}=p
  for (const dx of [-16,10]) {
    rect(ink,x+dx,y-9,7,10)
    rect('#814332',x+dx+2,y-9,3,8)
  }
  rect(ink,x-16,y-27,33,22)
  for (const top of [y-25,y-15]) {
    rect('#773b2d',x-14,top,29,8)
    rect('#bc6738',x-13,top,27,5)
    rect(edge,x-13,top,26)
    oval(ink,x,top+4,3,2)
    rect(cream,x-1,top+3,3,2)
  }
  rect(ink,x-18,y-31,37,6)
  rect('#af572c',x-17,y-30,35,3)
  rect(cream,x-17,y-30,32)
  if(p.density===4) {
    oak(p,x-17,y-30,35,4)
    for(const a of [-14,12]) {
      rect('#c77a3b',x+a,y-6,.5,4)
      rect(brass,x+a-.5,y-2,4,1)
      rect(edge,x+a-.5,y-2,2,.5)
    }
    for(const top of [y-25,y-15]) {
      oak(p,x-14,top,29,7)
      stud(p,x,top+3,1.75)
    }
  }
}

export function seascape({rect,oval,poly,line,density},x,y) {
  for (const [i,c] of [ink,brass,edge,ink,sky].entries()) rect(c,x-18+i,y-28+i,36-i*2,28-i*2)
  oval('#fff1ad',x+6,y-19,4)
  rect('#e99b68',x-14,y-15,28,4)
  rect('#396288',x-14,y-12,28,8)
  poly('#273046',x-14,y-17,x-8,y-14,x-2,y-8,x-14,y-7)
  for (let i=0;i<4;i++) rect(cream,x+4+i%2,y-12+i*2,5-i)
  line(ink,x-6,y-20,x-4,y-18)
  line(ink,x-4,y-18,x-1,y-20)
  if(density===4) {
    for(let i=0;i<8;i++) rect('#86c7cb',x-11+i*3,y-6-i%5,2,.5)
    for(const s of [-1,1]) {
      line('#ffe5a7',x+17*s,y-27,x+14*s,y-24,.5)
      line('#562441',x+17*s,y-1,x+14*s,y-4,.5)
    }
  }
}

const original={}, detailed={}
export function furnishingSource(key) {
  const fine=document.documentElement.classList.contains('art4')
  const icons=fine?detailed:original
  if (!icons[key]) {
    const p=fine?roomGrid(36,32):surface(36,32)
    if(lanternPieces.includes(key)) {
      if(detailIcon(p.ctx,key,fine?4:1)) return icons[key]=p.canvas.toDataURL()
      const k=(fine?4:1)*(key==='scopeMount'?.31:key==='lectern'?.54:.7)
      p.ctx.translate(18*(fine?4:1),27*(fine?4:1))
      p.ctx.scale(k,k)
      if(key==='lectern') lectern(p.ctx)
      else if(key==='scopeMount') telescope(p.ctx)
      else towerPiece(p.ctx,key,0,0)
    } else if(key==='curtains' || key==='drapes') {
      curtain(p,2,2,1,26)
      curtain(p,33,2,-1,26)
      p.rect(edge,0,1,36,2)
    } else if(key==='rug' || key==='runner') {
      const palette = key==='rug' ? [ink,edge,blue,sea,blue] : [ink,edge,'#783148','#cc6747','#783148']
      for (const [i,c] of palette.entries()) p.rect(c,i+1,i+5,34-i*2,22-i*2)
      for(const x of [10,18,26]) p.poly(cream,x,12,x+4,16,x,20,x-4,16)
      if(fine) {
        for(let x=2;x<35;x+=1.5) for(const y of [3,27]) p.rect(edge,x,y,.5,2)
        for(const x of [10,18,26]) p.oval(palette[2],x,16,1.5)
        for(const y of [8,23]) p.rect(cream,4,y,28,.5)
      }
    } else if(key==='bench') {
      p.ctx.scale(0.55,0.55)
      bench(p,32,15)
    } else if(['flowers','ship','lamp','picture','nightstand'].includes(key)) {
      const draw={flowers,ship,lamp:bedsideLamp,picture:seascape,nightstand}[key]
      draw(p,18,key==='nightstand' || key==='lamp' ? 31 : 29)
    } else homeIcon(p,key)
    icons[key]=p.canvas.toDataURL()
  }
  return icons[key]
}

export function furnishingIcon(key) {
  return '<img class="piece" data-piece-icon="'+key+'" alt="" src="'+furnishingSource(key)+'">'
}
