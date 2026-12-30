import { quarterGrid, random, surface } from './pixels.js'
import { fascia, rivet } from './architecture.js'
import { plantWind } from './wind.js'
import { winterDepth } from './winter.js'
import { moisture } from './moisture.js'

const ink = '#131d2b'
const colours=['#ffe166','#ff798c','#b296ec','#eff7ff']
export const flowers=['#ffdc62','#ff8790','#bb9cf5','#f1f8ff']

// The keeper's hand and the pressed specimen show the same flower.
export function blossom(p,x,y,season,closed=0) {
  if(closed>.5) {
    p.oval('#36563b',x,y+1,2,1.5)
    p.oval(flowers[season],x,y-1,1.5,2)
    return
  }
  const petals=[5,7,10,5][season]
  const radius=season===2?3:2
  for(let i=0;i<petals;i++) {
    const angle=i*2*Math.PI/petals
    p.oval(flowers[season],x+radius*Math.sin(angle),y-radius*Math.cos(angle),season===2?1:1.6)
  }
  p.oval(season===1?'#ffe09a':'#ef972f',x,y,1.5)
}

// Keep the roots in the soil. The glazed bed still follows daylight,
// but only exposed flowers carry snow or bend under rain and wind.
export function flowerPose(frame,glass=false) {
  const {sky,rain}=frame
  const {cover,rime}=glass?{cover:0,rime:0}:winterDepth(frame)
  const wet=glass?0:rain
  return {
    lean:glass?0:Math.round(10*plantWind(frame)*(1-.4*cover))/4,
    droop:Math.round(4*(2*wet+cover))/4,
    closed:Math.round(4*Math.max(1-sky.daylight,wet))/4,
    beads:glass?0:Math.round(16*moisture(frame).beads)/16,
    snow:Math.round(cover*8)/8,frost:Math.round(rime*8)/8,
  }
}

// The same timber bed remains visible under the glass in the second stage.
export function garden(p, stage, building = false, season = 0) {
  const { rect, oval, line, glow } = p
  const glass = stage === 2
  if (glass) {
    oval(ink,26,19,25,17)
    oval('#47707b',26,19,23,15)
    oval('#94b2a1',26,20,22,14)
    oval('#e3ab61',26,21,21,12)
    rect(ink,1,18,51,15)
    rect('#537677',3,18,47,13)
    rect('#ac8050',5,18,43,12)
    rect('#ffd57c',9,18,35,12)
    glow(26,21,23,'#fff59caa')
    for (const x of [7,15,34,41]) line('#d6fff5bb',x,14,x+4,10,2)
    line('#fff0bc',17,6,25,4)
    rect('#baf6ff',5,20,1,5)
    rect('#ffe7ac',43,20,2,4)
  }
  rect(ink,1,30,51,8)
  rect('#402736',3,30,47,5)
  if (stage) {
    // Icons include their flowers. In the scene they have a moving layer.
    if(season!==null) seedlings(p,season)
  } else {
    for (let x=10;x<48;x+=8) rect('#84553c',x,31,4)
    line('#efd59c',5,24,49,24)
  }
  gardenFront(p,glass || (building && stage===1))
  rect('#ad6038',2,33,49,3)
  rect('#efb667',2,33,49)
  for (const x of [4,24,47]) rect('#542f31',x,34,2,2)
}

function gardenFront({rect,line},framed) {
  if (framed) {
    for (const x of [2,13,26,39,50]) {
      const knee = 26 + Math.round((x-26)*0.82)
      const top = 26 + Math.round((x-26)*0.44)
      line(ink,x,16,knee,8,2)
      line(ink,knee,8,top,3,2)
      line('#bd8551',x,16,knee,8)
      rect(ink,x,17,2,16)
      rect('#a8653e',x,18,1,13)
    }
    rect(ink,14,2,26,2)
    rect('#eeb26a',15,2,24)
    rect(ink,23,0,8,2)
    rect(ink,0,16,54,3)
    rect('#da9651',1,16,52)
  }
  for (const x of [4,49]) {
    rect(ink,x-1,21,3,16)
    rect('#c7814e',x,22,1,14)
  }
}

const stems=[[8,26],[15,21],[22,25],[30,22],[37,25],[44,23]]
const stems4=[[28,101],[58,84],[85,97],[119,87],[149,100],[178,90]]

// Anchor the visiting bee to the middle bloom on each moving stem.
export function gardenBloom(layout,frame,index,fine) {
  const {lean,droop}=flowerPose(frame)
  const [x,y]=(fine?stems4:stems)[index]
  const tip=fine?(x+Math.round(lean*(125-y)/10))/4:x+Math.round(lean*(31-y)/9)
  return [(tip-154)*(layout.compact?.78:1),(fine?y/4:y)-16+droop]
}

function seedlings({ctx,rect,oval,line},season,{lean=0,droop=0,closed=0,frost=0,beads=0}={}) {
  for (const [x,y] of stems) {
    const a=x+Math.round(lean*(31-y)/9),b=y+Math.round(droop)
    line('#284436',x,30,a,b,2)
    for (const side of [-1,1]) {
      line('#213736',x,30,a+side*4,b+1,2)
      line('#56834b',x,29,a+side*3,b,2)
      rect(frost>.45?'#d9edf0':'#bccc63',a+side*3,b,2)
      oval('#36563b',x+side*2,30,4,2)
      rect('#75924c',x+side*3,28,2,2)
    }
    const bud=closed>.5
    oval(season===3?'#466280':'#762534',a,b,bud?1:2,2)
    rect(colours[season],a-1,b-1,bud?2:3,2)
    if(bud) rect(colours[season],a,b-2)
    else rect('#ffdd77',a,b-1)
    if(beads) {
      ctx.globalAlpha=beads
      rect('#e2faff',a+(x%2?3:-3),b)
      rect('#f6fff3',a-1,b-1)
      ctx.globalAlpha=1
    }
  }
}

// Quarter-pixel garden. The empty frame and the glazed roof use the same ribs.
function roofEdge(y) {
  return Math.round(47+51*Math.sqrt(1-((64-y)/54)**2))
}

function panes({rect,line,gradient,glow}) {
  const warmth=gradient(10,125,[[0,'#80583f'],[.35,'#f4af53'],[.65,'#ffd57b'],[1,'#975035']])
  for(let y=10;y<125;y++) {
    const r=roofEdge(Math.min(64,y))
    rect(warmth,106-r,y,r*2)
    for(const side of [-1,1]) {
      const x=106+side*r
      rect('#31475cbb',side===1?x-15:x,y,15)
      rect('#83b1b680',side===1?x-8:x,y,8)
    }
  }
  glow(111,77,64,'#fff6aca6')
  for(const x of [30,56,89,116,150,178]) {
    const y=x<50 || x>165?54:39
    line('#fff5bca8',x-6,y+5,x+7,y-9,3)
    line('#fff8d5a6',x+2,y+5,x+11,y-4)
    rect('#fffde37d',x-6,75,3,23)
  }
}

function ribs(p,glass) {
  const {rect,line,oval}=p
  const metal=glass?'#cf8746':'#92705a'
  for(const t of [-1,-.77,-.44,0,.44,.77,1]) {
    for(let y=10;y<66;y++) {
      const x=106+t*roofEdge(y)
      rect(ink,x-2,y,5,3)
      rect(metal,x-2,y,1,2)
    }
    const x=106+t*98
    rect(ink,x-2,66,5,67)
    rect(metal,x-2,69,1,59)
    for(const s of [-1,1]) {
      if(Math.abs(t+s*.1)>1) continue
      line(ink,x,82,x+s*10,68,2)
      line(metal,x,80,x+s*8,68)
    }
    rect('#533735',x-3,119,8,7)
    rect('#edb765',x-2,120,5)
  }
  for(const [x,y,w] of [[56,9,101],[19,36,175],[1,63,211],[5,123,202]]) {
    rect(ink,x,y,w,6)
    rect(metal,x+1,y+1,w-2,2)
    if(glass) rect('#ffe4a0',x+4,y+1,w*.62)
    else for(let a=x+4;a<x+w-5;a+=14) {
      rect('#dfad7a',a,y+1,7,1)
      rect('#523431',a+3,y+3,6,1)
      rect('#ffce80',a+1,y+2,2,2)
    }
  }
  if(glass) {
    const q=quarterGrid(p)
    fascia(q,26.5,16.25,26.25,5.75)
    for(const t of [-1,-.77,-.44,0,.44,.77,1]) {
      const x=106+t*98
      rect('#f1aa54',x-1,70,2,47)
      rect('#ffe1a0',x-1,71,1,25)
      for(const y of [71,116]) {
        rect(ink,x-4,y-2,9,6)
        rect('#90502b',x-3,y-1,7,3)
        rivet(q,x/4,y/4)
      }
      rivet(q,(106+t*roofEdge(38))/4,9.5)
    }
    fascia(q,26.5,31.25,25,5.75)
  } else {
    const q=quarterGrid(p)
    for(const t of [-1,-.77,-.44,0,.44,.77,1]) {
      const x=106+t*98
      rect('#d59c62',x-1,70,1,46)
      for(const y of [65,119]) rivet(q,x/4,y/4)
      rivet(q,(106+t*roofEdge(38))/4,9.5)
    }
  }
  for(const x of [61,84,107,130,153]) {
    rect(ink,x,1,3,10)
    oval(ink,x+1,2,3)
    rect('#ffd478',x,0,2,2)
  }
  rect(ink,62,3,93,3)
  rect('#c78945',62,3,92)
}

function seedlings4({ctx,rect,oval,line,poly},season,{lean,droop,closed,frost,beads}) {
  const rand=random(1290)
  const flower=colours[season]
  for(const [x,y] of stems4) {
    for(let i=-1;i<=1;i++) {
      const base=x+i*rand(8,14),top=y+(i?rand(6,16):0)
      const a=base+Math.round(lean*(125-top)/10)
      const b=top+4*droop
      line(ink,x,125,a,b,3)
      line('#58602c',x+1,125,a+1,b)
      // Sample the same leaves in each pose, even as the stem bows.
      for(let row=120;row>top;row-=rand(6,9)) {
        const u=(125-row)/(125-top)
        const c=x+(a-x)*u,j=row+4*droop*u
        const s=rand()?1:-1,d=c+s*rand(7,14),tip=j-rand(3,10)
        const mid=(c+d)/2
        poly('#172e2a',c,j+3,c,j-3,mid,tip-2,d,tip,d-s*2,tip+6,mid,j+3)
        oval(rand()?'#527843':'#30533c',mid,(j+tip)/2,4,3)
        line('#95ac55',c,j-1,d-s*2,tip+1)
        rect(frost>.4?'#d9edf0':'#d5ce6d',d-s*3,tip,3)
        if(beads && !i) {
          ctx.globalAlpha=beads
          oval('#8fc8dc',d-s,tip+1,2,2)
          rect('#f4ffff',d-s-1,tip-1,2,2)
          ctx.globalAlpha=1
        }
      }
      if(i && rand()) continue
      const spread=4-Math.round(3*closed)
      oval('#762534',a,b,spread+2,5)
      for(const [dx,dy] of [[-spread,-2],[0,-5],[spread,-2],[1,2]]) oval(flower,a+dx,b+dy,closed>.5?2:3,2)
      const radius=Math.round(2*(1-closed))
      rect('#d1571e',a-radius,b-2,2*radius+1,4)
      if(radius) rect('#fff6a1',a-radius,b-2,radius+1,2)
      if(beads) {
        ctx.globalAlpha=beads
        rect('#f6fff3',a-1,b-6,2,2)
        ctx.globalAlpha=1
      }
    }
  }
}

function gardenFront4(p,framed,glass) {
  if(framed) ribs(p,glass)
  for(const x of [13,193]) {
    p.rect(ink,x,84,10,62)
    p.rect('#9c5331',x+2,86,6,55)
    p.rect('#ffc171',x+2,86,2,52)
    p.rect('#dca66c',x+1,84,8,3)
  }
}

export function garden4(p,stage,building) {
  const {rect,line,oval}=p
  const glass=stage===2
  const rand=random(563)
  if(glass) panes(p)
  rect(ink,4,119,205,33)
  rect('#432632',7,121,199,24)
  for(let i=0;i<100;i++) rect(rand()?'#975b3c':'#2c2029',rand(9,199),rand(119,132),rand(1,6),2)
  if(!stage) {
    line('#614336',17,97,197,97,3)
    line('#ffdd99',17,96,197,96)
    for(let x=22;x<195;x+=5) line('#bc8247',x,96,x+2,98)
    for(let a=32;a<194;a+=31) {
      rect(ink,a-1,110,7,18)
      rect('#975438',a,111,5,17)
      rect('#eebd83',a,111,5,2)
      rect('#d98943',a+1,113,1,12)
      rect('#f1d38f',a,115,5,2)
    }
  }
  gardenFront4(p,glass || (stage===1 && building),glass)
  for(const y of [130,140]) {
    rect('#8c4629',7,y,198,9)
    rect('#e89754',7,y,196,2)
    rect('#542c2a',7,y+8,198)
    for(let i=0;i<14;i++) rect('#542c2a99',rand(8,178),y+rand(3,7),rand(5,25))
  }
  for(const x of [16,100,191]) {
    rect(ink,x,129,8,22)
    rect('#72514a',x+1,130,2,18)
    for(const y of [133,144]) oval('#f8c071',x+4,y,1)
  }
}

// Cache only the small moving strip, independent of the house and its shadow.
let canopy,stamp
export function drawGarden(p,{x,y,layout},frame,stage,building) {
  if(!stage) return
  const scale=p.fine?4:1, glass=stage===2, season=frame.date.season
  const pose=flowerPose(frame,glass)
  const key=[scale,stage,building,season,...Object.values(pose)].join()
  if(stamp!==key) {
    if(canopy?.canvas.width!==54*scale) canopy=surface(54*scale,38*scale)
    const {ctx,rect}=canopy
    ctx.clearRect(0,0,54*scale,38*scale)
    if(p.fine) seedlings4(canopy,season,pose)
    else seedlings(canopy,season,pose)
    if(pose.frost || pose.snow) {
      ctx.globalAlpha=Math.max(pose.frost*.65,pose.snow)
      for(let i=4;i<49;i+=5) {
        const depth=1+Math.round(pose.snow*(i%3+1))
        rect('#b1cdda',i*scale,(32-depth)*scale,5*scale,depth*scale)
        rect('#f1fbff',i*scale,(32-depth)*scale,5*scale,scale)
      }
      ctx.globalAlpha=1
    }
    // Reveal the original timber and braces through the moving strip.
    // This also keeps frost and snow on the plants behind the frame.
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    if(p.fine) gardenFront4(canopy,glass || building,glass)
    else gardenFront(canopy,glass || building)
    ctx.restore()
    stamp=key
  }
  // Leave the roof and the timber lip on the static building layer.
  const width=layout.compact?.78:1
  const height=p.fine?14.25:15
  p.ctx.drawImage(canopy.canvas,0,18*scale,54*scale,height*scale,x-154*width,y+2,54*width,height)
}
