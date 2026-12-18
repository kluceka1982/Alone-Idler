import { patterns } from '../game/chapters.js'
import { completePage, constellations } from '../game/collections.js'
import { archX } from './anchors.js'

const ink = '#152235'

// Draw in the shared sky/water plane so the same discoveries reach the window.
export function west(p, {w,horizon}, {date}, j) {
  const {rect, line, oval, poly, glow} = p
  const x = archX(w)
  const stars = date.phase === 1 ? patterns.ladder : date.phase === 3 ? patterns.keel :
    date.phase === 2 ? constellations[date.season] : null
  if (stars && date.night && j.scope !== undefined) {
    const y = horizon - 83
    for (const [dx,dy] of stars) {
      const left = x - 23 + dx, top = y + dy
      glow(left,top,6,'#ffe7ac99')
      rect('#fff6de',left-1,top,3)
      rect('#fff6de',left,top-1,1,3)
    }
  }
  if (j.echo === undefined || (date.tide !== 2 && j.ruins === undefined)) return
  const base = horizon + 34 + date.drop
  const top = horizon + 15
  oval('#233553',x,base,30,2)
  for (const side of [-1,1]) {
    const foot = x + side*10
    poly('#273249',foot-17,base,foot-4,base-8,foot+3,base-8,foot+16,base)
    for (let i=0;i<5;i++) {
      const y = top + 3 + i*4
      rect(ink,foot-4,y,9,5)
      rect('#4d5460',foot-3,y,6,3)
      rect('#a49683',foot-3,y,3+i%2)
    }
    for (let i=0;i<4;i++) rect('#a3bed1',foot-7+i%2*4,base+i*2,12-i*2)
  }
  rect(ink,x-15,top-2,31,6)
  rect('#736d66',x-14,top-2,29,4)
  rect('#d3b491',x-14,top-2,26)
  if (j.ruins !== undefined) {
    glow(x,top+12,14,'#ffc16880')
    rect('#ffd999',x-1,top+5,2,base-top-5)
    for (let i=1;i<12;i+=2) rect('#eab481',x-i%3,base+i,3+i%5)
  }
}

export function strand(p, world, {date, time}, j) {
  const {rect, oval, line} = p
  const x = world.x + world.layout.end, y = world.y + world.layout.waterline
  if (j.cup !== undefined && j.bottle === undefined && date.tide === 0) {
    bottle(p,x-10,y+Math.round(Math.sin(time*2)))
  }
  if (j.bottle!==undefined && date.tide===0 && j['post'+date.season]===undefined) {
    const top=y+Math.round(Math.sin(time*2))
    bottle(p,x-19,top)
    rect(['#e4ad55','#bd5247','#997ab1','#76aacf'][date.season],x-23,top-13,9,2)
  }
  const beach=j['beach'+date.season]!==undefined
  if (date.tide===1 && j.fish!==undefined && !beach) {
    oval('#283047',x-24,y+6,10,3)
    oval(['#ffb394','#7799c0','#e69462','#fff4d5'][date.season],x-24,y+4,5,3)
    line('#fff0c1',x-27,y+4,x-24,y+2)
  }
  if (date.tide !== 2) return
  for (const [dx,dy,r] of [[-13,5,11],[-26,9,6],[9,9,10]]) {
    oval('#172335',x+dx,y+dy,r,4)
    oval('#51606a',x+dx,y+dy-2,r-2,2)
    rect('#b9dae0',x+dx-r,y+dy+4,r+5)
  }
  if (j.bottle !== undefined && j.shell === undefined) {
    oval('#f5dfb2',x-14,y,4,3)
    for (const dx of [-3,0,3]) line('#b47e60',x-14,y+2,x-14+dx,y-2)
  }
  if (date.phase===3 && beach && j['rare'+date.season]===undefined) {
    oval('#743b32',x+9,y+8,7,3)
    for (const dx of [-5,-3,0,3,5]) line('#ffe3a2',x+9,y+10,x+9+dx,y+4)
    rect('#fff8d5',x+8,y+5,3,2)
  }
  if (j.copies === undefined) return
  for (let i=0;i<3;i++) {
    const left = x-9-i*6, top = y-8+i*5
    rect(ink,left,top,21,7)
    rect('#56646a',left+1,top+1,19,4)
    rect('#b7b09c',left+1,top,18,2)
    rect('#ebd2a4',left+1,top,9)
    rect('#363a45',left+6+i*3,top+2,1,3)
    if (j.steps === undefined) {
      for (let k=0;k<4;k++) line('#586838',left+2+k*3,top,left+4+k*3,top+5-k%2,2)
    } else {
      for (const dx of [4,12]) rect('#302f34',left+dx,top,2,2)
    }
  }
  rect('#c4dee4',x-25,y+9,26)
}

function bottle({rect,oval},x,y) {
  oval(ink,x,y-6,5,7)
  rect(ink,x-3,y-17,7,10)
  rect('#367576',x-2,y-14,5,9)
  oval('#295456',x,y-6,4,6)
  rect('#dbb885',x-2,y-17,5,3)
  rect('#d3ba83',x-2,y-9,5,7)
  rect('#7c5039',x-2,y-6,5)
  rect('#c6ffff',x-3,y-10,1,7)
  rect('#b6d6c6',x-2,y-13,5)
}

export function keepsakes(p, {right,desk,chart,scope,pane}, j) {
  const {rect,oval,line} = p
  if (j.bottle !== undefined) {
    bottle(p,right-14,desk-1)
    if(p.density===4) {
      rect('#d5fff2',right-15,desk-14,.5,4)
      rect('#7cb2a2',right-11,desk-10,.5,7)
      for(let i=0;i<4;i++) rect('#965435',right-15,desk-9+i,3-i%2,.25)
    }
  }
  if (j.shell !== undefined) {
    oval('#804836',right-24,desk-3,6,4)
    oval('#ffe1ac',right-24,desk-4,5,3)
    for (const dx of [-4,0,4]) line('#c7865b',right-24,desk-1,right-24+dx,desk-6)
    if(p.density===4) for(let i=-4;i<=4;i++) {
      const b=desk-7+Math.abs(i)*.45
      line(i%2?'#e59259':'#fff4bf',right-24,desk-1,right-24+i,b,.5)
    }
  }
  const {x,y,w} = chart
  for (let season=0;season<4;season++) {
    if (!completePage(j,season)) continue
    const left=x+5+season*8, top=y+chart.h
    line('#e5b772',left,top,left,top+7)
    oval(ink,left,top+9,4)
    oval(['#f8cb57','#dc625f','#ae8bcc','#87bada'][season],left,top+9,3)
    rect('#fff1ba',left-1,top+7,2,2)
  }
  if (j.herb !== undefined) {
    line('#405233',x+12,y+23,x+7,y+9,2)
    line('#616436',x+10,y+17,x+16,y+12,2)
    for (const [a,b] of [[0,2],[2,0],[0,-2],[-2,0]]) oval('#8e3542',x+7+a,y+8+b,2)
    rect('#ffcc68',x+6,y+7,3,3)
    if(p.density===4) {
      line('#c09240',x+8,y+10,x+12,y+23,.5)
      for(let i=0;i<8;i++) oval('#d7665d',x+7+2.5*Math.cos(i*.785),y+8+2.5*Math.sin(i*.785),.75)
      oval('#ffe8a6',x+7,y+8,.75)
    }
  }
  if (j.copies !== undefined) {
    for(const i of [0,1]) {
      const l=x+w-18+i*5, t=y+6+i*3
      rect('#67412d',l,t,17,21)
      rect('#ffe1ac',l,t,16,20)
      for(let k=4;k<17;k+=3) rect('#8c583d',l+3,t+k,k%3+8)
      oval('#972e25',l+7,t,2)
    }
  }
  if (j.scope !== undefined) {
    oval(ink,scope,pane.bottom-6,9)
    oval('#db9043',scope,pane.bottom-6,8)
    oval('#513121',scope,pane.bottom-6,6)
    line('#fff0ad',scope,pane.bottom-6,scope+3,pane.bottom-12)
    oval('#ffe39d',scope,pane.bottom-6,2)
    if(p.density===4) for(let i=0;i<24;i++) {
      const a=i*Math.PI/12,r=i%3?7:6.25
      line('#ffcf7e',scope+r*Math.cos(a),pane.bottom-6+r*Math.sin(a),
        scope+8*Math.cos(a),pane.bottom-6+8*Math.sin(a),.5)
    }
  }
  if (j.coast !== undefined) {
    for (let i=0;i<28;i++) rect('#723331',x+Math.round(w*0.4+4*Math.sin(i/4)),y+7+i,2,2)
  }
}
