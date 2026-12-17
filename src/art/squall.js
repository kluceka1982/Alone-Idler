import { random, surface } from './pixels.js'

// A low, ragged shelf over the water. Keep its silhouette legible even
// without flashes, motion or sound.
function shelf(width,horizon,electric) {
  const p=surface(width,horizon)
  const rand=random(electric?637:941)
  p.rect(p.gradient(0,horizon,electric ? [
    [0,'#1d1b3a'],[0.65,'#493f68'],[0.9,'#a791b3'],[1,'#c7c1d9'],
  ] : [
    [0,'#162b40'],[0.65,'#2c5060'],[0.92,'#72929c'],[1,'#b3c2c3'],
  ]),0,0,width,horizon)
  // Long billows overlap above a few torn wisps on the leading edge.
  for(let i=0;i<3;i++) {
    const base=horizon*(0.82-i*0.16)
    for(let x=-30;x<width+30;x+=rand(7,22)) {
      const y=base+Math.sin(x/47+i*3)*11+Math.sin(x/19+i)*4+rand(-3,3)
      const w=rand(16,54),h=rand(5,15)
      p.oval(electric?'#28204465':'#10283866',x,y-h,w,h)
      p.oval('#11193055',x-3,y-h-3,w-3,h-2)
      if(rand()) p.oval('#15253a48',x+6,y+rand(1,6),rand(4,21),rand(1,3))
    }
  }
  return p
}

function strikePath(p,horizon,strike,boltX) {
  const rand=random(Math.round(strike*1000))
  const w=p.canvas.width
  const foot=Math.round(w*boltX)
  p.ctx.clearRect(0,0,w,horizon)
  p.glow(foot,horizon-52,122,'#c3c6ffba')
  p.glow(foot,horizon-6,43,'#e1f4ffce')
  let x=foot,y=horizon
  while(y>horizon*0.39) {
    const dx=Math.max(6-x,rand(-7,8)),dy=rand(4,11)
    if(!rand(0,3)) {
      let a=x,b=y
      for(let j=0;j<4;j++) {
        const c=a+rand(1,8)*Math.sign(dx),d=b+rand(1,6)
        p.line('#dce5ff9a',a,b,c,d)
        a=c
        b=d
      }
    }
    p.line('#aeacff75',x-1,y,x+dx-1,y-dy,3)
    p.line('#f9fdff',x,y,x+dx,y-dy)
    x+=dx
    y-=dy
  }
  p.glow(x,y,39,'#ece8ffb0')
}

export function stormSky(layer,width,horizon) {
  const gale=layer(shelf(width,horizon,false))
  const clouds=layer(shelf(width,horizon,true))
  const bolt=surface(width,horizon)
  const light=layer(bolt)
  let last
  return ({storm,thunderstorm,flash,strike,boltX})=>{
    gale.alpha=storm*0.67
    clouds.alpha=thunderstorm*0.77
    if(flash && strike!==last) {
      strikePath(bolt,horizon,strike,boltX)
      light.texture.source.update()
      last=strike
    }
    light.alpha=flash
  }
}

// Successive waves fan up over the two faces of the outcrop. The wind
// carries the fine drops further inland than the heavy core of the spray.
export function spray(p,x,y,{time,storm,wind,particleStep=1}) {
  const rand=random(801)
  for(let i=0;i<112;i++) {
    const side=i%3, fine=rand(0,3)===0
    const age=(time*0.51+side*0.32+rand(0,16)/100)%1
    const a=rand(-12,10)-side*16
    const vx=rand(-19,22)+wind*(fine?46:26)
    const height=rand(14,32)+(fine?19:0)
    if(i%particleStep) continue
    const left=x+a+vx*age
    const top=y+side*6-4*age*(1-age)*height*storm
    p.ctx.globalAlpha=storm*(1-age**2)
    p.rect(fine?'#e7f8ff':'#a2c5d5',left,top,fine?1:4,fine?1:2)
    if(!fine) p.rect('#ebffff',left+1,top-1,2)
  }
  p.ctx.globalAlpha=1
}

// Local coordinates follow the same stone courses, lamp and planks as
// the island. Water in the hollows lingers after the roof stops dripping.
export function wetShore(p,{end,lampPost,compact},{wet,drips,wind,sky,time,flash}) {
  const {ctx,rect,line}=p
  const rand=random(460)
  const sun=sky.daylight*sky.direct
  const lamp=lampPost-13
  ctx.globalAlpha=wet*0.46
  rect('#162b42',end+4,82,-end-25,5)
  for(let x=end+5;x<-24;x+=5) {
    const d=Math.abs(x-lamp)
    const warmth=Math.max(0,1-d/24)
    const gleam=0.5+0.5*Math.sin(time*1.6+x)
    ctx.globalAlpha=wet*Math.min(1,0.24+warmth*0.54+sun*0.22+flash*0.5)
    line(warmth?'#ffcd79':'#a8c9df',x,86,x+2,82)
    ctx.globalAlpha*=0.5+0.5*gleam
    rect(warmth || sun>0.6?'#fff5b9':'#e3f7ff',x,rand(83,86),rand(2,5))
  }
  for(const [x,y,size] of [[lamp,85,11],[-20,81,8],[23,47,7],[-113,84,6]]) {
    const gold=x===lamp || sun>0.55
    ctx.globalAlpha=wet*0.72
    p.oval('#1b344c',x,y,size,1)
    ctx.globalAlpha=wet*(0.76+0.18*Math.sin(time*1.9+x))
    rect(gold?'#ffbf6c':'#98bdcf',x-size+2,y,2*size-3)
    rect(gold?'#fff0ab':'#ccedfc',x-2,y-1,size-2)
  }
  for(const [x,y,n] of [[-98,43,12],[-67,65,8],[48,30,12]]) {
    for(let i=0;i<n;i++) {
      const row=y-(x>0?i*2:0)
      const left=x+i*8
      ctx.globalAlpha=wet*0.55
      rect('#233d54',left,row,7,2)
      ctx.globalAlpha=wet*Math.min(1,0.55+sun*0.35+flash*0.4)
      rect(sun>0.55?'#ffe9b2':'#c3e3ed',left+1,row,rand(2,6))
    }
  }
  // Thin rivulets on the exposed slate below the path.
  for(let i=0;i<26;i++) {
    const x=rand(-87,6), y=rand(26,38)
    ctx.globalAlpha=wet*(0.21+0.12*Math.sin(time*1.2+i))
    line('#bde8f7',x,y,x-3,y+rand(4,8))
  }
  for(let i=0;i<13;i++) {
    const x=Math.round(rand(-142,-26)*(compact?0.78:1))
    const age=(time*rand(56,97)/100+rand(0,99)/100)%1
    ctx.globalAlpha=wet*0.55
    rect('#badee7',x,-22,rand(2,5))
    // As the rain stops, only the deepest pockets keep dripping.
    ctx.globalAlpha=0.84*Math.max(0,Math.min(1,drips*3-i/6))
    if(age<0.44) rect('#c9eeff',x,-21,1,1+age*3)
    else {
      const fall=((age-0.44)/0.56)**2
      line('#c4e6f4',x+wind*fall*6,-21+fall*37,x+wind*fall*6,-20+fall*40)
    }
  }
  ctx.globalAlpha=1
}
