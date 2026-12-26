import { archX, buoyPositions } from './anchors.js'

const ink = '#141d32'

export function buoy({rect, oval, line, glow, fine}, x, y, lit) {
  oval(ink,x,y,6,2)
  oval('#ba462d',x,y-1,5,2)
  rect('#fa8045',x-4,y-2,5)
  for (const sign of [-1,1]) line(ink,x+sign*3,y-2,x+sign,y-10)
  rect('#ffdda3',x-2,y-5,5)
  rect(ink,x-2,y-12,5,5)
  rect(lit?'#ffba47':'#84726e',x-1,y-11,3,3)
  if(fine) {
    fine.oval('#e76534',x,y-1,4.75,1.5)
    fine.line('#ffd894',x-4,y-1.5,x,y-2,.5)
    fine.line('#753331',x+1,y,x+4,y-.75,.75)
    fine.poly(ink,x-3,y-12,x,y-14,x+3,y-12)
    fine.line('#d09048',x-2.5,y-12,x,y-14,.5)
    for(const s of [-1,1]) fine.line('#ffa64c',x+3*s,y-2,x+s,y-8,.5)
  }
  if (lit) {
    glow(x,y-10,9,'#ffb13777')
    rect('#fffad4',x-1,y-11,2,2)
  }
}

export function raft({rect, line, oval, poly, fine}, x, y) {
  for (let i=0;i<4;i++) {
    const left=x-12+i*2, top=y-6+i*2
    rect(ink,left,top,21,4)
    rect(i%2?'#965235':'#b97645',left+1,top+1,19,2)
    rect('#ffbd6a',left+2,top+1,14)
    oval('#603b32',left+19,top+1,1)
    if(fine) {
      fine.rect('#6a3528',left+3,top+2,9+i,.5)
      fine.oval('#e29853',left+19,top+1.5,1.25,1.5)
      fine.oval('#723425',left+19,top+1.5,.75,1)
      fine.rect('#ffc465',left+18.75,top+1,.5,.75)
    }
  }
  for (const dx of [-8,5]) line(ink,x+dx,y-6,x+dx+6,y+3,2)
  rect(ink,x-2,y-16,2,15)
  poly('#d85a36',x,y-16,x+9,y-14,x,y-11)
  rect('#ffe0a2',x,y-15,4)
  rect(ink,x+2,y-9,6,5)
  rect('#ce8445',x+3,y-8,4,3)
  rect('#ffdc94',x+3,y-8,4)
  if(fine) {
    for(const a of [-8,5]) for(let i=0;i<5;i++) {
      fine.line('#d2a572',x+a+i*1.25,y-5+i*2,x+a+1.5+i*1.25,y-6+i*2,.5)
    }
    fine.line('#b17a50',x-1.5,y-16,x-1.5,y-2,.5)
    fine.poly('#9d3831',x+1,y-13,x+6,y-14,x+2,y-11)
    fine.line('#ffb15c',x,y-16,x+8,y-14,.5)
    fine.line('#72402d',x+3,y-6,x+6,y-8,.75)
  }
}

export function fishingBoat({rect, poly, line, glow, fine,ctx}, x, y, lit, fog) {
  ctx.globalAlpha=1-fog**3
  line(ink,x-1,y-5,x-1,y-21)
  poly('#c08058',x-2,y-20,x-2,y-7,x-10,y-7)
  poly('#ffd99c',x-3,y-18,x-3,y-9,x-9,y-8)
  poly('#ede2c6',x,y-18,x+8,y-7,x,y-8)
  if(fine) {
    fine.poly('#b85a31',x-1,y-21,x+5,y-20,x,y-19)
    fine.line('#fdd491',x-1,y-21,x+4,y-20,.5)
    fine.line('#d0904e',x-1,y-18,x-1,y-5,.5)
    fine.line('#665050',x-1,y-19,x+10,y-5,.25)
    fine.line('#ffe1a3',x-2,y-20,x-10,y-7,.5)
    fine.poly('#a99e91',x,y-18,x+3,y-12,x+8,y-7,x+2,y-8)
    for(let i=0;i<3;i++) {
      fine.line('#c18a5b',x-7+i*2,y-8,x-2,y-16+i*3,.25)
      fine.line('#fff5d5',x+.5,y-16+i*3,x+3+i*2,y-9,.5)
    }
  }
  // The hull fades first, but stays visible while the sail is in sight.
  ctx.globalAlpha=1-fog**2
  poly(ink,x-11,y-5,x+12,y-5,x+7,y+1,x-8,y+1)
  rect('#c45f39',x-8,y-3,16,2)
  rect('#ffce80',x-10,y-5,20)
  if(fine) {
    fine.poly('#783136',x-9,y-4,x+10,y-4,x+7,y,x-6,y)
    fine.line('#e97239',x-8,y-3.5,x+9,y-3.5,.75)
    fine.line('#ffe3a2',x-10,y-5,x+11,y-5,.5)
    for(let i=-6;i<7;i+=3) fine.oval('#ffca76',x+i,y-2,.5)
  }
  if (lit) {
    glow(x+6,y-6,5,'#ffb95588')
    rect('#fff0ae',x+5,y-7,2,2)
  }
}

// The distant sail belongs to the view from the gallery. It never docks.
export function passingBoat(p,{horizon,layout},{time,fog,date},passage) {
  const edge=layout.centre-(layout.compact?114:164)
  const x=Math.round(-9+(edge+32)*passage)
  const y=horizon+10+Math.round(date.drop*.4+Math.sin(time*1.6))
  p.ctx.save()
  p.ctx.translate(x,y)
  p.ctx.scale(.62,.62)
  fishingBoat(p,0,0,false,fog)
  p.rect('#b5e3eb',-14,2,20)
  p.rect('#88aecb',-22,3,6)
  p.ctx.restore()
}

// Keep the channel below the arch and the western ruin, clear of the pier.
export function shipping(p, {w,horizon}, {time, date, swell, fog=0}, state) {
  const x = archX(w), y = horizon + Math.round(date.drop * 0.6)
  const lit = state.light > 0
  const scale=p.fine?4:1
  const snap=v=>Math.round(v*scale)/scale
  const bob = phase => snap(Math.sin(time*1.6+phase)*(0.6+swell))
  function wake(x,y,length) {
    if(!p.fine) return p.rect('#a3d8e6',x,y,length)
    p.rect('#a3d8e6',x,y,length*.68,.5)
    p.rect('#e1faf9',x+length*.7,y-.25,length*.3,.5)
    p.rect('#679eba',x+length*.3,y+1,length*.45,.25)
  }
  if (state.buoys) {
    for (const [i,left] of buoyPositions(w).entries()) {
      const sign=i===0?-1:1
      const top = y+52-sign*3+bob(sign)
      buoy(p,left,top,lit)
      wake(left-6,top+2,9)
      if (lit) for (let i=0;i<6;i++) {
        const x=left-2+Math.sin(i+time*2)*2,y=top+3+i*2
        const color=i<3?'#ed9a4c':'#db763888'
        if(p.fine) {
          p.fine.rect(color,x,y,5-i%3,.5)
          p.fine.rect(i<3?'#ffcd77':color,x+.75,y+.75,2-i*.25)
        } else p.rect(color,x,y,5-i%3)
      }
    }
    const narrow = w < 450
    const drift = Math.sin(time*0.08)
    const bx = snap(narrow ? Math.max(14,x-39)+drift*2 : w*0.245+6*drift)
    const by = y+(narrow?24:34)+bob(2)
    fishingBoat(p,bx,by,lit,fog)
    p.ctx.globalAlpha=Math.max(0,1-fog*1.65)
    wake(bx-10,by+1,17)
    p.ctx.globalAlpha=1
  }
  if (state.provisions) {
    const rx = x-5+snap(4*Math.sin(time*0.13)), ry = y+75+bob(3)
    p.oval('#12203699',rx,ry+3,16,2)
    raft(p,rx,ry)
    wake(rx-7,ry+4,18)
  }
}
