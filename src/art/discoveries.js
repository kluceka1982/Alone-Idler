import { strata } from './ground.js'
import { flowerHead, leafBlade } from './foliage.js'
import { westGate, tidalSteps } from './shoreStone.js'
import { readyStep, patterns } from '../game/chapters.js'
import { starlight } from './celestial.js'
import { completePage, constellations, pendingFinds } from '../game/collections.js'
import { archX, moonFraction, moonTravel } from './anchors.js'
import { calendar } from '../game/calendar.js'
import { blossom, flowers } from './garden.js'

const ink = '#152235'

// Reflect the light off the rim, leaving the colour of the shell visible.
export function discoveryGlints(p,spots,{time,motion},behindRaft=false) {
  if(!spots.size) return
  const {ctx,rect,glow}=p
  ctx.save()
  for(const [key,spot] of spots) {
    if(!!spot.behindRaft!==behindRaft) continue
    const {x,y,shell,glintX=x-4,glintY=y-4}=spot
    // Keep neighbouring finds out of sync without following camera movement.
    const phase=time*2.2+key.charCodeAt(0)*2.4+key.charCodeAt(1)*.4
    const pulse=motion ? (.5+.5*Math.cos(phase))**3 : .65
    ctx.globalAlpha=1
    // The glint marks a live bloom. Missed windows leave a specimen
    // on blotting paper, blue for the pale winter rose.
    spot.blooms?.forEach(({season,x:a,pressed})=>{
      if(!pressed) return
      rect(ink,a-4,y-3,9,11)
      rect(season===3?'#718dad':'#f1d499',a-3,y-2,7,9)
      rect('#a87c50',a-3,y+6,7)
      p.line('#716832',a-1,y+1,a+2,y+5)
      if(p.fine) {
        leafBlade(p.fine,a+1,y+4,a-2,y+3,.75,'#666c34','#b1a04d')
        flowerHead(p.fine,a-1,y+1,season,flowers[season],2)
        return
      }
      p.line('#848046',a+1,y+4,a-2,y+3)
      p.oval('#80532e',a-1,y+1,2)
      for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]]) p.oval(flowers[season],a-1+u,y+1+v,1)
      rect('#b96323',a-1,y+1)
    })
    // A trace can still be collected in winter or long after nightfall.
    spot.visits?.forEach(({x:a,y:b,season})=>{
      if(season<2) {
        const pollen=season?'#ffa6b7':'#ffe445'
        rect(ink,a-3,b,7,3)
        rect('#90502b',a-2,b+1,5,1)
        for(const d of [-2,0,2]) rect(pollen,a+d,b-Math.abs(d)/2,1,2)
      } else if(season===2) {
        p.oval(ink,a,b+1,3,2)
        p.oval('#ffc159',a,b+1,2,1)
        rect('#fff1aa',a-1,b-2,2,3)
      } else {
        p.poly(ink,a-3,b-1,a,b-3,a+3,b-1,a+3,b+2,a,b+3,a-3,b+2)
        rect('#ffdf8a',a-2,b-1,5,3)
        rect('#ffdf8a',a-1,b-2,3,5)
        rect('#85441f',a-1,b-1,3,3)
      }
    })
    if(key==='notches' || key==='boatPrint') {
      rect(ink,x-14,y-5,29,11)
      rect('#8c492a',x-13,y-4,27,8)
      if(key==='boatPrint') rect('#f1ce95',x-11,y-6,20,11)
      for(const dx of [-7,-3,3,7]) p.line(key==='notches'?'#ffcf88':'#503638',x+dx,y-3,x+dx-1,y+2)
    }
    if(key==='copies' || key==='boatChart' || key==='sameHand') {
      for(const offset of [-4,3]) {
        rect(ink,x-6+offset,y-9,14,18)
        rect('#f9d69f',x-5+offset,y-8,12,16)
        for(let i=-5;i<7;i+=3) rect('#985e3e',x-3+offset,y+i,7)
      }
    }
    const small=shell || spot.flower || spot.stove
    ctx.globalAlpha=(small ? .42 : .25)+.55*pulse
    if(spot.flower) glow(glintX,glintY,6,'#6d3029bc')
    glow(glintX,glintY,small?8:6,'#ffd072b0')
    const r=small?3:2
    const stroke=p.fine ? .75 : 1
    rect('#ffe398ce',glintX-r,glintY,2*r+stroke,stroke)
    rect('#fff4cae0',glintX,glintY-r-1,stroke,2*r+2+stroke)
    if(p.fine) rect('#fffef3',glintX-.5,glintY-.5,1.75,1.75)
    else rect('#fffef3',glintX,glintY)
    if(shell) {
      ctx.globalAlpha=motion ? .15+.65*(.5+.5*Math.cos(phase-1.6))**4 : .5
      rect('#fff4ca',x+4,y-2)
    }
  }
  ctx.restore()
}

// Draw in the shared sky/water plane so the same discoveries reach the window.
export function west(p, {w,horizon}, {date,sky}, state, spots) {
  const j = state.journal ?? {}
  const {rect, oval, poly, glow} = p
  const x = archX(w)
  if(j.scope!==undefined) {
    const visibility=sky?.stars??(date.night?1:0)
    const known=date.phase===1?'ladder':date.phase===3?'keel':'sky'+date.season
    // Keep each pattern in its own place when another is recorded.
    function group(key,stars,title) {
      // The ladder rises above the keel. Reserve the entire lunar path
      // between these two drawings and the four seasonal discoveries.
      const chapter=key==='ladder' || key==='keel'
      const i=chapter?0:Number(key.at(-1))
      const left=chapter?Math.min(x-19,Math.floor(w*(moonFraction-moonTravel))-46)
        :Math.ceil(w*(moonFraction+moonTravel))+17+(i%2)*46
      const top=horizon-83-(key==='ladder' || i>1?36:0)
      if(j[key]!==undefined) {
        if(!visibility) return
        if(p.ctx) p.ctx.globalAlpha=visibility
        for(const [dx,dy] of stars) oval('#e6d9bb',left+dx,top+dy,p.fine?1.25:1)
        if(p.ctx) p.ctx.globalAlpha=1
        return
      }
      spots?.set(key,{title,x:left+15,y:top+9,width:38,height:25,
        glintX:left+stars[0][0],glintY:top+stars[0][1]})
      // Outside its own clear night the glint still marks the same target.
      if(date.night && date.phase && key===known && visibility) {
        if(p.ctx) p.ctx.globalAlpha=visibility
        drawStars(p,stars,left,top)
        if(p.ctx) p.ctx.globalAlpha=1
      }
    }
    for(const key of ['ladder','keel']) {
      if(readyStep(state,key)) group(key,patterns[key],key==='ladder'?'Himmelstreppe':'Kiel')
    }
    for(const f of pendingFinds(state,'sky')) group(f.key,constellations[f.season],f.name)
    // Recorded stars return on their own nights without a discovery glint.
    if(date.night && date.phase && j[known]!==undefined) {
      group(known,date.phase===2?constellations[date.season]:patterns[known])
    }
  }
  if (j.ruins === undefined && !readyStep(state,'ruins')) return
  const base = horizon + 34 + date.drop
  const top = horizon + 15
  if(j.ruins===undefined) spots?.set('ruins',{title:'Westtor',x,y:(top+base)/2,width:40,height:30,glintX:x,glintY:top-2})
  if(p.fine && p.ctx?.drawImage) return westGate(p,x,top,base,j.ruins!==undefined)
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

function drawStars(p,stars,x,y) {
  const {rect,glow,oval}=p
  for (const [dx,dy] of stars) {
    const left = x + dx, top = y + dy
    glow(left,top,6,'#ffe7ac99')
    if(p.fine) {
      oval('#ffcc7b',left,top,1)
      starlight(p,left-.25,top-.25,'#fff6de',true)
    } else {
      rect('#fff6de',left-1,top,3)
      rect('#fff6de',left,top-1,1,3)
    }
  }
}

// The target, cork and glint share a waterline. Distant bottles follow
// less of the vertical tide on screen than the one at the end post.
function bottleLift({date:{drop=0},time,swell=.5,wind=0,stillness=0},phase=0,depth=1) {
  const amplitude=(.65+.7*swell+wind*.65)*(1-.75*stillness)
  return Math.round(drop*depth)+Math.round(Math.sin(time*2+phase)*amplitude)
}

export function floatingPost(p,world,frame,state,spots,raftWaterline) {
  const {rect}=p, grid=p.fine??p
  const x=world.x+world.layout.end, y=world.y+world.layout.waterline
  // Keep the letters clear of the stones, even with four seasons outstanding.
  const columns=x>=134?4:2
  for(const post of pendingFinds(state,'post')) {
    if(spots?.has(post.key)) continue
    const i=post.season
    const left=x-16-(i%columns)*(columns===4?33:25)
    // Compare depths from the horizon before camera movement and wave animation.
    const offset=20+(i%2)*4+Math.floor(i/columns)*24
    if(raftWaterline!==undefined && world.layout.waterline-offset>raftWaterline) continue
    const top=y-offset+bottleLift(frame,i,1-offset/world.layout.waterline)
    bottle(p,left,top,spots,post.key,post.name)
    if(raftWaterline!==undefined) spots.get(post.key).behindRaft=true
    rect(['#e4ad55','#bd5247','#997ab1','#76aacf'][post.season],left-4,top-13,9,2)
    if(p.fine) {
      rect('#ffecb6',left-3.75,top-13,7.25,.5)
      grid.poly('#b04d39',left+3,top-12,left+7,top-10,left+5,top-10,left+6,top-8)
    }
  }
}

export function strand(p, world, frame, state, spots) {
  const {date}=frame
  const j = state.journal ?? {}
  const {rect, oval, line} = p
  const grid=p.fine??p
  const x = world.x + world.layout.end, y = world.y + world.layout.waterline
  if (readyStep(state,'bottle')) {
    bottle(p,x-10,y+bottleLift(frame),spots,'bottle')
  }
  floatingPost(p,world,frame,state,spots)
  const white=readyStep(state,'shell')
  const stairs=readyStep(state,j.steps===undefined?'steps':'rubbing')
  const exposed=j.steps!==undefined && (date.tide===2 || stairs)
  const shells=[...pendingFinds(state,'rare'),...pendingFinds(state,'beach')]
  const rock=26
  if(date.tide===2 || white || stairs) for (const [dx,dy,r] of [[-13,5,11],[-26,9,6],[rock,9,10]]) {
    if(p.fine) {
      const {oval,line,rect}=grid
      const a=x+dx,b=y+dy
      oval('#172335',a,b+2,r+1,2.25)
      grid.poly('#253244',a-r,b+2,a-r*.6,b-3,a+1,b-4.5,a+r*.6,b-3,a+r,b+2)
      grid.poly('#536171',a-r+.5,b+1.5,a-r*.6,b-3,a+1,b-4.5,a+r*.3,b-1,a-2,b+1)
      line('#a0b7bc',a-r*.6,b-3,a+1,b-4.5,.5)
      line('#394556',a+1,b-4,a-2,b-.5,.5)
      strata(grid,a-r*.58,b-2.75,a+r*.47,b-2.75,-1.25,4.5,73*dx,true)
      rect('#95acb2',a-r*.5,b-1,r*.35,.5)
      rect('#b9dae0',a-r,b+2,r*.75,.5)
      rect('#86abbc',a-r*.5,b+3.75,r+4,.5)
      rect('#deeef4',a+2,b+2.5,r*.5)
      continue
    }
    oval('#172335',x+dx,y+dy,r,4)
    oval('#51606a',x+dx,y+dy-2,r-2,2)
    rect('#b9dae0',x+dx-r,y+dy+4,r+5)
  }
  if (white) {
    spots?.set('shell',{title:'Weiße Muschel',x:x-14,y,width:20,height:18,shell:true})
    if(p.fine) scallop(grid,x-14,y,'#fff6d5')
    else {
      oval('#f5dfb2',x-14,y,4,3)
      for (const dx of [-3,0,3]) line('#b47e60',x-14,y+2,x-14+dx,y-2)
    }
  }
  // Each season has at most one shell left. On a tall shore use the
  // shallows below the pier instead of continuing onto the cliff.
  const offsets=world.h-y>=58 ? [[-39,6],[rock,6],[-18,34],[15,39]]
    : [[-39,6],[rock,6],[108,6],[140,6]]
  for(const shell of shells) {
    const [dx,dy]=offsets[shell.season], left=x+dx, top=y+dy
    spots?.set(shell.key,{title:shell.name,x:left,y:top,width:22,height:18,shell:true})
    grid.oval('#283047',left,top+3,10,3)
    grid.oval('#526078',left,top+2,9,2)
    grid.rect('#9fb9bd',left-6,top+4,10)
    const beach=shell.id==='beach'
    const tint=(beach?['#ffb394','#7799c0','#e69462','#fff4d5']:['#ffe3a2','#f1cbfd','#ffae69','#daf1ff'])[shell.season]
    if(p.fine) {
      for(let i=0;i<13;i++) {
        const a=left-8+i*1.25,b=top+1+(i*3%7)*.5
        grid.rect(i%3?'#29354a':'#8798a0',a,b,1+i%3,.5)
      }
      scallop(grid,left,top,tint,!beach)
      continue
    }
    if(beach) {
      grid.oval(tint,left,top,5,3)
      grid.line('#fff0c1',left-3,top,left,top-2,1)
      continue
    }
    oval('#743b32',left,top+2,7,3)
    for (const dx of [-5,-3,0,3,5]) line(tint,left,top+4,left+dx,top-2)
    rect('#fff8d5',left-1,top-1,3,2)
  }
  if (!exposed && !stairs) return
  if(stairs) spots?.set(stairs.key,{title:'Steintreppe',x:x-5,y,width:34,height:19})
  if(p.fine && p.ctx?.drawImage) return tidalSteps(p,x,y,exposed)
  for (let i=0;i<3;i++) {
    const left = x-13-i*4, top = y-8+i*5
    rect(ink,left,top,21,7)
    rect('#56646a',left+1,top+1,19,4)
    rect('#b7b09c',left+1,top,18,2)
    rect('#ebd2a4',left+1,top,9)
    rect('#363a45',left+6+i*3,top+2,1,3)
    if (!exposed) {
      for (let k=0;k<4;k++) line('#586838',left+2+k*3,top,left+4+k*3,top+5-k%2,2)
    } else {
      for(const dx of [3,9]) rect('#302f34',left+dx,top,2,2)
    }
  }
  rect('#c4dee4',x-25,y+9,26)
}

// The same finds recur on the rocks and on the keeper's desk.
function scallop({oval,line,rect},x,y,tint,rare=false) {
  const foot=y+(rare?3:2.5),n=rare?5:4
  oval('#211827a6',x,foot,n+1,1)
  for(let i=-n;i<=n;i++) {
    const a=x+i*1.25,b=y-(rare?4:3)+i*i*.16
    line('#622f39',x-1,foot-1,a-.75,b-.5,1.75)
    oval('#733c45',a,b,1,.875)
    oval(tint,a,b,.75,.75)
    line(tint,x-.5,foot-.75,a-.5,b,1)
    line('#9a454894',x,foot,a+.5,b+.25,.5)
    line('#ffefc4',x-.25,foot-1,a-.25,b,.25)
    rect('#fffbe5',a-.5,b-.5,.75,.5)
  }
  rect('#c2734a',x-1.75,foot,3.5,.75)
  rect('#ffdb95',x-1.25,foot,2.25,.25)
  if(rare) {
    oval('#9e594a',x,y,1.5)
    oval('#fabeb6',x,y-.25,1.25)
    oval('#fffbea',x-.25,y-.75,.75)
  }
}

function messageGlass({rect,oval,line},x,y) {
  oval(ink,x,y-6,5,6.25)
  rect(ink,x-2.75,y-16.5,5.75,7)
  oval('#204653',x,y-6,4.5,5.75)
  rect('#46867e',x-2,y-14,4.25,5)
  oval('#569c90',x-.25,y-6.75,3.75,4.75)
  oval('#397871',x+.5,y-6,3,4.75)
  rect('#704129',x-2,y-17,4.25,3)
  rect('#cd854a',x-1.75,y-17,3.25,2.5)
  oval('#ffcc7b',x,y-17,2,.5)
  for(let i=0;i<6;i++) rect('#884634',x-1.5+i*.5,y-16.5+i%3*.5,.25,.5)
  rect(ink,x-3.25,y-14.75,6.75,2)
  rect('#7ac1ac',x-2.75,y-14.5,5.75,1.25)
  rect('#e4ffec',x-2.5,y-14.5,3.5,.5)
  rect('#894528',x-2.5,y-12.5,5.25,1.25)
  for(let i=-2;i<3;i++) line('#ffc376',x+i-.25,y-12.5,x+i+.25,y-11.75,.5)
  rect('#674335',x-2.5,y-10,5.5,8)
  rect('#f1c782',x-2.25,y-9.75,4.5,7.25)
  rect('#ffe5a0',x-2,y-9.75,.5,7)
  oval('#ffecb3',x,y-9.75,2.25,.5)
  oval('#995438',x+.25,y-9.75,1.25,.25)
  for(let i=0;i<6;i++) rect('#995438',x-1.25,y-8.5+i*.75,2.75-i%3*.5,.25)
  oval('#b14031',x+.25,y-4,.75)
  rect('#ffab63',x,y-4.5,.5,.5)
  line('#c5ffeb',x-1.5,y-11,x-3.25,y-8.75,.5)
  rect('#e7ffec',x-3.5,y-8,.5,3.5)
  rect('#76c3ba',x+3.5,y-7,.5,3.25)
  line('#78b9ad',x-2.25,y-1.75,x+.5,y-1.25,.5)
}

function bottle(p,x,y,spots,key,title='Flaschenpost') {
  spots?.set(key,{title,x,y:y-8,width:18,height:24})
  if(p.fine || p.density===4) {
    messageGlass(p.fine??p,x,y)
    if(p.fine) {
      p.rect('#c3edf2',x-6,y,5,.5)
      p.rect('#76adc4',x+1,y+.75,6,.5)
    }
    return
  }
  const {rect,oval}=p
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
    // At the back of the desk, just behind the shell and clear of the cup.
    const x=right-23, y=desk-8
    bottle(p,x,y)
  }
  if (j.shell !== undefined && p.density===4) scallop(p,right-24,desk-4,'#ffe1ac')
  else if (j.shell !== undefined) {
    oval('#804836',right-24,desk-3,6,4)
    oval('#ffe1ac',right-24,desk-4,5,3)
    for (const dx of [-4,0,4]) line('#c7865b',right-24,desk-1,right-24+dx,desk-6)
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
    const season=calendar(j.herb).season
    oval(['#915c28','#8e3542','#624375','#54728a'][season],x+7,y+8,4)
    blossom(p,x+7,y+8,season)
    if(p.density===4) {
      line('#c09240',x+8,y+10,x+12,y+23,.5)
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
      if(p.density===4) {
        rect('#d19860',l+.5,t+1,.5,18)
        rect('#fff4ce',l+1,t+18,13,.5)
        oval('#f1743c',l+6.5,t-.5,1,.75)
        for(let k=4;k<17;k+=3) rect('#c69069',l+4,t+k+1.5,4+k%6,.5)
      }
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
    if(p.density===4) {
      for(let i=0;i<28;i+=.25) rect('#723331',x+w*.4+4*Math.sin(i/4),y+7+i,1.5,.25)
    } else for (let i=0;i<28;i++) rect('#723331',x+Math.round(w*0.4+4*Math.sin(i/4)),y+7+i,2,2)
  }
}
