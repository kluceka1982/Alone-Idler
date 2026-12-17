import { garden } from './garden.js'
import { random, surface } from './pixels.js'
import { tower, gallery, cottage, lantern } from './buildings.js'

const ink = '#0c1624'
const pines = [[38,9,65],[62,-4,90],[83,-9,80],[107,-22,105],[137,-33,82],[158,-35,105]]

function pine(p,x,y,h,rand) {
  const {rect,poly,line} = p
  line(ink,x,y,x-5,y-h+3,3)
  line('#584239',x,y,x-4,y-h+28)
  for(let i=0;i<h*0.68;i+=4) {
    const top = y-h+i
    for(const sign of [-1,1]) {
      const w = sign*rand(4,8+Math.floor(i/3))
      const left = x-5+Math.round(i/20)
      poly(ink,left,top,left+w,top+12,left,top+8)
      for(let j=0;j<Math.abs(w);j+=2) {
        const yy = top+Math.round(j*10/Math.abs(w))+rand(-2,1)
        rect('#122c33',left+sign*j,yy,4,rand(3,8))
        rect(rand()?'#224339':'#344e43',left+sign*j,yy,3,2)
      }
    }
  }
}

// Paint each tree once. The trunk stays rooted while the upper boughs bend.
function forest(layout,rand) {
  const trees=[]
  const right=layout.width-layout.originX
  function plant(x,y,h) {
    const tree=surface(96,h+12)
    pine(tree,48,h+5,h,rand)
    trees.push({x,y,h,tree})
  }
  for(let x=45;x<right+20;x+=9) plant(x,-8,rand(36,87))
  for(const [x,y,h] of pines) plant(x,y,h)
  const pixels=surface(right+48,layout.originY+20)
  let last
  function sway(wind) {
    const bend=Math.round(8*wind)
    if(last===bend) return false
    last=bend
    const ctx=pixels.ctx
    ctx.clearRect(0,0,pixels.canvas.width,pixels.canvas.height)
    for(const {tree,x,y,h} of trees) {
      const top=layout.originY+y-h-5
      for(let row=0;row<h+12;row+=4) {
        const shift=Math.round(bend*(h/110)*Math.max(0,1-row/(h*0.8))**2)
        ctx.drawImage(tree.canvas,0,row,96,4,x+shift,top+row,96,4)
      }
    }
    return true
  }
  return {pixels,sway}
}

function grass(p,x,y,w,rand) {
  for(let i=0;i<w;i++) {
    const top=y+rand(-2,1)
    p.rect('#1c3231',x+i,top,1,rand(3,8))
    p.rect(rand()?'#4c623c':'#334c36',x+i,top,1,rand(2,5))
    if(!rand(0,3)) p.rect(rand()?'#a89752':'#779349',x+i,top-1,2,2)
  }
}

function cliff(p,start,end,edge,bottom,rand) {
  const {rect,poly,line} = p
  for(let x=end;x>start;) {
    const w=rand(7,17), y=Math.round(edge(x)), lean=rand(8,21)
    poly(ink,x-w,y,x+2,y,x+2,bottom,x-w-lean,bottom,x-w-lean,y+38)
    const face=rand()?'#30394a':'#273244'
    poly(face,x-w,y,x,y,x-3,y+15,x-lean,bottom,x-w-lean,bottom,x-w-lean,y+35)
    poly('#172235',x-3,y+6,x+1,y,x-lean+3,bottom,x-w-lean+2,bottom)
    line('#586070',x-w,y+1,x-w-lean,y+36,2)
    for(let i=0;i<20;i++) rect(rand()?'#101e3066':'#82909744',x-rand(0,w)-7,rand(y+3,bottom),2,rand(2,7))
    grass(p,x-w,y,w+1,rand)
    x-=w-2
  }
}

function path(p,points,width) {
  const rand = random(92)
  for(let i=1;i<points.length;i++) {
    const [x,y]=points[i-1], [xx,yy]=points[i]
    for(let j=0;j<=yy-y;j++) {
      const left=Math.round(x+(xx-x)*j/(yy-y))-width/2
      p.rect('#292631',left-2,y+j,width+5,4)
      p.rect(j%3?'#947561':'#e0b17a',left,y+j,width,2)
      p.rect('#69534a',left+rand(1,width-4),y+j,rand(2,5))
      p.rect('#555260',left-4,y+j,4,3)
      p.rect('#928779',left-4,y+j,4)
      if(j%9===0) {
        p.rect(ink,left+width,y+j-7,2,10)
        p.rect('#ac8360',left+width,y+j-7,2,2)
      }
    }
  }
}

function barrel(p,x,y) {
  p.rect(ink,x-6,y-14,13,15)
  for(let i=-5;i<6;i+=2) p.rect(i<0?'#97603c':'#613f31',x+i,y-13,2,13)
  for(const i of [-11,-4]) p.rect('#262333',x-6,y+i,13,2)
  p.oval('#38292a',x,y-14,6,2)
  p.rect('#d19559',x-5,y-15,9)
}

function jetty(p,layout,pier) {
  const {rect,line,poly}=p
  const {end,waterline}=layout
  const rand=random(176)
  for(let x=end;x<-18;x+=18) {
    rect(ink,x,86,6,waterline-85)
    rect('#774c39',x+1,88,2,11)
    line(ink,x,99,x+12,88,2)
    rect('#9da6a1',x-2,waterline,7)
  }
  rect(ink,end,86,-end-14,7)
  rect('#714638',end,88,-end-15,2)
  for(let x=end;x<-17;x+=5) {
    poly(rand()?'#b27950':'#986247',x,88,x+4,81,x+9,81,x+5,88)
    rect('#e7ad6f',x,87,4)
    rect('#673e32',x+2,rand(82,86),3)
  }
  for(let x=end;x<-34;x+=28) {
    rect(ink,x,73,5,28)
    rect('#865138',x+1,74,2,22)
    rect('#dea465',x,73,5,2)
    for(const y of [76,78]) rect('#302430',x,y,5)
    if(x+28<-34) for(let j=0;j<28;j++) {
      const top=77+Math.round(4*Math.sin(j*Math.PI/28))
      rect('#352a29',x+j,top,1,2)
      rect('#d19455',x+j,top)
    }
  }
  const lamp=layout.lampPost
  rect(ink,lamp,44,4,41)
  rect('#9c683f',lamp+1,44,1,39)
  line(ink,lamp-14,44,lamp+2,44,2)
  line('#734832',lamp-10,46,lamp,55,2)
  rect(ink,lamp-13,45,1,7)
  lantern(p,lamp-13,54)
  if(pier) lantern(p,end+3,68)
  for(const x of [-55,-42]) barrel(p,x,82)
  for(const x of [-88,-77]) {
    rect(ink,x,72,13,11)
    for(let j=0;j<12;j+=3) rect('#945b36',x+j,72,1,10)
    for(let j=0;j<10;j+=3) rect('#c3854d',x,72+j,12)
  }
}

function woodlot(p,{x,y}) {
  const {rect,poly,oval}=p
  const rand=random(1898)
  p.ctx.save()
  p.ctx.translate(x,y)
  // Extend the natural slope above the switchback, clear of the lantern.
  const drop=Math.max(12,13-Math.round(x*0.34)-y)
  poly('#172233',-14,0,23,0,23,drop-3,-14,drop+7,-21,drop+6)
  for(let i=-13;i<22;i+=4) {
    const h=drop-Math.round(i*0.31)
    poly('#344052',i,0,i+4,0,i+1,h,i-5,h)
    p.line('#525361',i,2,i-4,h-1)
  }
  grass(p,-14,0,38,rand)
  oval('#544537',4,0,17,2)
  for(const [a,b] of [[-11,-2],[-6,-2],[-9,-6]]) {
    rect(ink,a-3,b-3,10,6)
    rect('#764631',a,b-2,6,4)
    rect('#ad7240',a,b-2,6)
    oval('#c88a50',a,b,2)
    rect('#6b402c',a,b)
  }
  // Stump with a cut face and a dark bark edge.
  rect(ink,9,-5,11,7)
  for(const a of [10,13,16]) rect('#804529',a,-4,2,5)
  oval(ink,14,-5,6,2)
  oval('#cc8847',14,-5,5,1)
  rect('#ffe1a0',10,-6,7)
  p.ctx.restore()
}

// Each cached plane shares the same local origin, including the reflection source.
export function island(layout,lit,pier,plot,building,season) {
  const {width,height,originX,originY,waterline}=layout
  const right=width-originX, bottom=height-originY
  const rand=random(759)
  function plane() {
    const p=surface(width,height)
    p.ctx.translate(originX,originY)
    return p
  }
  const land=plane(), house=plane(), glass=plane(), front=plane()
  const trees=forest(layout,rand)
  cliff(land,28,right,x=>10-Math.min(60,x*0.34),bottom,rand)
  woodlot(land,layout.clearing)
  path(land,[[right+12,-39],[93,-23],[138,-6],[28,22]],13)
  cliff(land,layout.compact?-122:-164,right,()=>21,waterline-7,rand)
  cliff(land,-92,right,()=>42,waterline-4,rand)
  cliff(land,-62,right,()=>64,waterline,rand)
  house.ctx.save()
  if(layout.compact) house.ctx.scale(0.78,1)
  cottage(house)
  if (plot || building) {
    house.ctx.translate(-154,-16)
    garden(house,plot,building,season)
  }
  house.ctx.restore()
  tower(house)
  gallery(glass,lit)
  for(const [x,y,length] of [[-98,43,94],[-67,65,68],[48,30,94]]) {
    for(let i=0;i<length;i+=8) {
      const row=y-(x>0?Math.round(i/4):0)
      for(let j=0;j<3;j++) {
        const left=x+i+(j%2)*4
        front.rect(ink,left,row+j*4,8,4)
        front.rect(rand()?'#4b4c52':'#57555a',left,row+j*4,7,3)
        front.rect(j?'#737076':'#b59a74',left,row+j*4,7)
      }
      if(!rand(0,2)) grass(front,x+i,row,7,rand)
    }
  }
  path(front,[[-8,21],[14,38],[42,50],[-19,84]],24)
  for(const [x,y] of [[61,13],[15,45],[-19,83]]) {
    front.rect(ink,x-1,y-22,3,23)
    front.rect('#a17043',x,y-22,1,20)
    lantern(front,x,y-23)
  }
  jetty(front,layout,pier)
  cliff(front,-109,right,x=>Math.max(33,91-x*0.32),bottom,rand)
  // Sloping foreground ledges continue past the lower edge in portrait views.
  for(let y=149;y<bottom;y+=rand(29,48)) {
    const start=-100+Math.floor((y-128)*0.58)
    cliff(front,start,right,x=>y-Math.floor((x-start)*0.23+7*Math.sin(x/17)),bottom,rand)
  }
  for(let y=121;y<bottom;y++) {
    const left=-128+Math.floor((y-121)*0.58+6*Math.cos(y/8))
    front.ctx.clearRect(-originX,y,originX+left,1)
  }
  for(let y=128;y<bottom+14;y+=7) {
    const x=-126+Math.floor((y-128)*0.58)+rand(-15,8)
    const size=rand(7,19)
    front.poly(ink,x-size,y,x-5,y-size+4,x+4,y-size+1,x+size,y)
    front.poly('#273548',x-size,y,x-5,y-size+4,x+4,y-size+1,x,y-3)
    front.line('#586878',x-size,y,x-5,y-size+4)
    for(let i=0;i<8;i++) front.rect('#a3b8c5',x-size+rand(-6,size),y+rand(0,3),rand(2,7))
  }
  return { land, house, glass, front, trees }
}

export function islandShadows(base,shore,layout) {
  const mask=surface(layout.width,layout.height)
  let lastMinute
  return (hour,sky) => {
    const minute=Math.floor(hour*60)
    if(minute===lastMinute) return false
    lastMinute=minute
    const ctx=shore.ctx
    ctx.clearRect(0,0,layout.width,layout.height)
    ctx.drawImage(base,0,0)
    if(!sky.shadowAlpha) return true
    mask.ctx.clearRect(0,0,layout.width,layout.height)
    function cast(x,y,w,h) {
      const dx=Math.round(h*sky.shadowX), dy=Math.round(h*sky.shadowY)
      x+=layout.originX
      y+=layout.originY
      mask.poly('#121d36',x-w,y,x+w,y,x+dx+w*0.6,y+dy,x+dx-w*0.6,y+dy)
    }
    for(const [x,y,h] of pines) cast(x,y,7,h)
    cast(0,17,28,150)
    cast(-84,18,53,64)
    ctx.save()
    ctx.globalCompositeOperation='source-atop'
    ctx.globalAlpha=sky.shadowAlpha
    ctx.drawImage(mask.canvas,0,0)
    ctx.restore()
    return true
  }
}
