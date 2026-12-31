import { brushes, brass, edge, iron, sailcloth, towerPiece } from './lanternProps.js'
import { fresnel, halo } from './fresnel.js'
import { prismBands } from './lighting.js'
import { towerFigures } from './lanternKeeper.js'
import { floorboards, staircase } from './lanternFloor.js'
import { grain, trim, fitRoom, localLights } from './lanternInterior.js'
import { random } from '../random.js'
import { posts, railTop, windows as panes } from './lanternCamera.js'
import { gullFlight, sunBearing } from './panorama.js'
import { fade, paneSun } from './weather.js'
import { rainSlope, snowCrystal, streak } from './particles.js'
import { windView, wrap } from './wind.js'
import { paneMoisture } from './moisture.js'

const roof=[.55,.723,.81,.81,.723,.55]

// Project onto the same four openings as the discs. Fade a shadow out
// behind the posts at a change of bearing, then in at the next window.
export function lanternLight(f,w) {
  const {sky,hour,date,rain,snow,storm,thunderstorm,fog,flash}=f
  const pane=panes.find(p=>p.direction===sunBearing(hour))
  const u=paneSun(hour,date.extension)
  const source=pane.left+pane.span*Math.max(0,Math.min(1,u))
  const sun=sky.shadowAlpha*2*sky.daylight*fade(Math.min(u,1-u)*12)
  const moon=sky.moonlight*sky.direct
  const reach=1-.65*sky.elevation
  const slope=x=>Math.max(-1,Math.min(1,(x/w-source)*2.1))
  const haze=Math.min(1,Math.max(fog,.69*rain,.82*snow,.45*storm,.54*thunderstorm))
  const lit=f.light.power*(1-sky.daylight*.7*sky.direct)*(1-.55*flash)
  return {sun,slope,reach,moon,haze,lit}
}

// Grow from the sill and the seams of the five panes. Keep the centre
// clear and the roots fixed as the tips thaw in daylight.
function iceRims(c,{w,top},f,fine) {
  const {path,oval}=brushes(c)
  const rand=random(722),cold=Math.sqrt(f.frost)
  const thaw=(1-cold)*f.sky.daylight*f.sky.direct
  c.save()
  c.globalAlpha=cold
  for(let i=0;i<posts.length-1;i++) {
    const left=posts[i]*w+4,right=posts[i+1]*w-4
    for(let x=left;x<right;x+=3) {
      const rim=1-Math.min(1,Math.min(x-left,right-x)/19)
      const y=34-cold*(rand(2,7)+rim*11)
      path('#d6f2ff91',1,x,34,x+1,y)
      if(fine) for(let j=y;j<32;j+=2) {
        fine.line('#a2d4fb91',x+.75,j+1,x-.5,j-.75,.5)
        fine.line('#f0ffffb5',x+.75,j+1,x+2.25,j-.5,.25)
        fine.rect('#ffffff',x+.75,j,.5,.5)
      }
      for(let j=y+1;j<33;j+=3) path('#e9fcff86',.7,x-1,j,x+1,j+2,x+3,j-1)
    }
    for(const dir of [1,-1]) {
      const x=dir===1?left:right
      const start=-top*roof[dir===1?i:i+1]+7
      for(let y=start;y<31;y+=7) {
        const size=cold*rand(2,9),dy=rand(0,1)?1:-1
        path('#dff7ff77',.8,x,y,x+dir*size,y+dy*size)
        for(let j=2;j<size;j+=2) {
          const a=x+dir*j,b=y+dy*j
          path('#cef2ff99',.65,a+dir*2,b,a,b,a,b+dy*2)
        }
        if(thaw>.15 && size>2) oval('#d1f4ff99',x+dir*size,y+dy*size+1,.7,1+thaw)
      }
    }
  }
  c.restore()
}

export function lanternWindows(c,f,{w,top},fine) {
  const {path,oval}=brushes(c)
  const {time:t,rain,snow,frost,storm}=f
  const residue=paneMoisture(f)
  if(rain || snow || residue) for(const [index,{direction,skyLeft,skyRight}] of panes.entries()) {
    const rand=random(721+index)
    const width=w*(skyRight-skyLeft)
    const wind=windView(f,direction)
    const slope=rainSlope({...f,...wind}),length=6+Math.max(storm,f.thunderstorm)*12
    c.save()
    c.beginPath()
    c.rect(w*skyLeft,-top,width,top+60)
    c.clip()
    for(let i=0;i<Math.round(width*(rain*.44+snow*.55));i++) {
      const speed=rand(7,52), u=(t*speed+rand(1,370))%(top+60)
      const drift=snow?wind.driftTime*speed*.09+2*Math.sin(i+t):wind.rainDrift*speed
      const x=w*skyLeft+wrap(rand(0,Math.ceil(width))+drift,width)
      const y=u-top
      if(fine && snow) snowCrystal(fine,x,y,2,i%3===0,'#f4fbffce',i+t*.45)
      else if(fine) {
        streak({fine},x,y,length,slope,1)
        fine.oval('#97c7db86',x,y,.75,1.25)
        fine.rect('#f3fcff',x-.5,y-.75,.5,.5)
        fine.rect('#b9e8ff',x-.25,y+.75,.75,.25)
      } else if(snow) oval('#f4fbffce',x,y,i%3?.7:1.6)
      else {
        path('#d2f0f678',.9,x,y,x-slope*length,y-length)
        oval('#d3eff68c',x,y,1,1.5)
      }
    }
    if(residue) {
      const beads=random(810+index)
      c.globalAlpha=residue*.58
      for(let i=0;i<width/24;i++) {
        const x=w*skyLeft+beads(2,Math.floor(width)-2),y=beads(10,top+42)-top
        path('#bde6fc77',.7,x,y-9*residue,x,y)
        oval('#cfefff',x,y,.75,1)
        if(fine) {
          fine.rect('#244861ad',x,y,.5,.75)
          fine.rect('#ffffff',x-.25,y-.5,.5,.25)
        }
      }
    }
    c.restore()
  }
  if(frost) iceRims(c,{w,top},f,fine)
  return f.wildlife.gulls>0 && gullFlight(f.elapsed)!==null
}

// A pair of blocks carry the line for the storm shutters along the end posts.
function rigging(c,x,y,side) {
  const {path,oval,box,metal}=brushes(c)
  c.save()
  c.translate(x,y)
  c.scale(side,1)
  path(iron,4,0,1,14,-3,14,9)
  path(brass,1,0,0,14,-4,14,9)
  oval(iron,14,11,6,8)
  oval('#a95532',14,11,4.5,6.5)
  oval(metal(10,8),14,11,4,4)
  oval(iron,14,11,1.8)
  oval(edge,14,11,.8)
  const end=side<0?29:41
  for(const [colour,width] of [[iron,3],['#be854f',1.7],['#ffda80',.55]])
    path(colour,width,0,end+15,7,end,10,12,11,9,14,7,17,9,18,12,18,end)
  box(iron,15,end-1,6,11)
  box(metal(16,4),16,end,4,9)
  for(let i=0;i<3;i++) box(brass,14,end+i*4,8,1)
  c.restore()
}

function structure(c,view,f,s,lamp,levels,fine) {
  const {w,top,bottom}=view
  const {box,oval,path,metal}=brushes(c)
  const {light,sky}=f
  const {lit,haze,sun,reach,slope,moon}=levels
  const rail=s.workshop?.pieces.brassRail?.shown
  const ceiling=roof.map(v=>-top*v)
  const floor=[62,52,47,47,52,62]
  const roofX=x=>lamp+(x-lamp)*.82
  floorboards(c,view,fine)
  grain(c,view,key=>s.workshop?.pieces[key]?.shown)
  if(moon || f.flash) {
    c.save()
    c.globalAlpha=Math.min(1,moon*.8+f.flash)
    const x=panes[0].span*w,shift=(bottom-52)*.85
    const wash=c.createLinearGradient(0,52,0,bottom)
    wash.addColorStop(0,'#c7e6ff55')
    wash.addColorStop(1,'#93bafe05')
    for(let i=0;i<6;i++) {
      const a=i*x/6,b=a+x/6-2
      path(wash,0,a,62-i*1.6,b,60-i*1.6,b+shift,bottom,a+shift,bottom)
      if(fine) fine.poly(wash,a+.5,62-i*1.6,a+1.25,62-i*1.6,a+shift+1.5,bottom,a+shift+.5,bottom)
    }
    halo(c,x,64,78,'#9ccfff55')
    c.restore()
  }
  // The passing shaft is visible through the panes. The metalwork
  // catches its own highlights, including when the lens turns away.
  if(lit) {
    c.save()
    c.globalAlpha=lit
    halo(c,lamp,76,108,'#ffb54e4b')
    const dx=light.dx*w*(.65-.39*haze),dy=light.dz*95*(1-.5*haze)
    const g=c.createLinearGradient(lamp,0,lamp+dx,dy)
    g.addColorStop(0,'#ffd6809f')
    g.addColorStop(1,'rgba(255,198,75,'+(.2*(1-haze))+')')
    path(g,0,lamp,-10,lamp+dx,dy-41,lamp+dx,dy+39,lamp,10)
    if(fine) prismBands(fine,lamp,0,dx,dy,10,40)
    if(haze) {
      c.globalAlpha=lit*haze
      halo(c,lamp+dx*.5,dy*.5,66,'#ffe5a469')
      c.globalAlpha=lit
    }
    oval('#ffd27591',lamp+light.dx*56,91+light.dz*14,13,2)
    halo(c,lamp+light.dx*61,73+light.dz*18,61,'#ffb0428c')
    c.restore()
  }
  // Carry the boards past the cropped corners of the roof.
  box('#39262e',0,-top,w,top*.2)
  for(let i=0;i<posts.length-1;i++) {
    const x=posts[i]*w,z=posts[i+1]*w,y=ceiling[i],v=ceiling[i+1],a=floor[i],b=floor[i+1]
    path(i%2===0?'#4a3031':'#533634',0,roofX(x),-top,roofX(z),-top,z,v,x,y)
    for(let j=1;j<9;j++) {
      const m=j/9,u=x+(z-x)*m,q=y+(v-y)*m
      const end=roofX(u)
      path('#281c28',1.3,u,q,end,-top)
      path('#da854b69',.8,u+1,q,end+1,-top)
      oval(brass,u,q-9,.65)
    }
    path('#301c29',6,x,y-9,z,v-9)
    path('#c07940',1.4,x,y-7,z,v-7)
    path('#140e21a3',6,x,a,z,b)
    path('#181f31',0,x,34,z,34,z,b,x,a)
    path('#354348',0,x+2,37,z-2,37,z-2,b-3,x+2,a-3)
    for(let j=1;j<9;j++) {
      const m=j/9,u=x+(z-x)*m,q=a+(b-a)*m
      box('#172435',u,37,1,q-39)
      box('#56615c',u+1,37,.7,q-39)
      oval(brass,u+3,39,.7)
    }
    path('#ae6737',2,x,a-2,z,b-2)
    path('#ffbd6c',.75,x,a-3,z,b-3)
    box('#95552d',x,34,z-x,2)
    path(iron,10,x,y,z,v)
    path('#955333',2,x,y+3,z,v+3)
    path('#c79a65',.8,x,y+5,z,v+5)
    path('#dffaff13',0,x+1,y+4,x+24,y+4,x,33)
    path('#dffaff20',1,x+26,y+6,x+6,25)
    path('#ffe5a945',.8,z-6,v+6,z-6,32)
    for(let j=1;j<6;j++) {
      const at=x+(z-x)*j/6
      box(iron,at-1,railTop,2,38-railTop)
      box('#616761',at-1,18,.75,12)
      if(rail) for(const dy of [19,28]) box(brass,at-1.6,dy,3.2,1.5)
      oval('#ab7643',at,30,1)
    }
    for(const dy of [railTop,30]) {
      box(iron,x,dy,z-x,3)
      box(rail?edge:'#8a8070',x,dy,z-x,1)
      if(rail) box(brass,x,dy+1,z-x,1)
    }
    if(i>0 && x>-38 && x<w+38) {
      path('#231c27',11,x,y,roofX(x),-top)
      path('#926142',1.6,x-3,y,roofX(x)-3,-top)
      box(iron,x-4,y,8,a-y)
      box('#475258',x-3,y,1.5,a-y)
      for(const row of [y+8,12,35]) {
        box('#28303d',x-6,row,12,7)
        box('#896846',x-6,row,12,1)
        for(const d of [-3,3]) oval(brass,x+d,row+3,1)
      }
      path(iron,4,x-18,y+4,x,y+22,x+18,y+4)
      for(const d of [-1,1]) {
        path('#925936',1,x+d*17,y+4,x+d*4,y+17)
        path('#536263',1,x+d*5,y+32,x+d*5,y+22,x+d*20,y+7,x+d*27,y+7)
        for(const m of [5,14]) oval('#f3b465',x+d*m,y+22-m,1)
        path(iron,0,x+d*4,a-11,x+d*10,a,x+d*3,a)
        oval(brass,x+d*5,a-3,1)
      }
      if(lit) {
        c.save()
        c.globalAlpha=lit*Math.max(0,1-Math.abs(x-lamp-light.dx*w*.48)/90)
        box(edge,x-3,y,2,44-y)
        if(fine) {
          fine.rect('#fff3a6cd',x-2.75,y,.5,44-y)
          for(const row of [y+8,12,35]) fine.rect('#fff7accd',x-4,row,6,.5)
        }
        halo(c,x,-5,40,'#ffb03d76')
        c.restore()
      }
      if(sun) {
        const length=(bottom-a)*reach,shift=slope(x)*length
        c.save()
        c.globalAlpha*=sun
        const shadow=c.createLinearGradient(x,a,x+shift,a+length)
        shadow.addColorStop(0,'#170f2377')
        shadow.addColorStop(1,'#170f2300')
        path(shadow,0,x-3,a,x+4,a,x+shift+10,a+length,x+shift-8,a+length)
        c.restore()
      }
    }
  }
  for(const x of [0,w-7]) {
    box(iron,x,-top,7,top+69)
    box('#83513b',x+2,-top,2,top+68)
    for(let y=-top+5;y<68;y+=13) oval(brass,x+3,y,1)
  }
  rigging(c,0,ceiling[0],1)
  rigging(c,w,ceiling[5],-1)
  // Copper smoke hood and flue above the rotating glass.
  const cap=s.levels.lens>=3?-63:-51
  const hood=-top*.82
  box(iron,lamp-8,hood,16,cap-hood)
  box(metal(lamp-7,14),lamp-7,hood,14,cap-hood)
  for(const y of [hood+6,cap-13]) {
    oval(iron,lamp,y,10,2.4)
    oval(metal(lamp-10,20),lamp,y-1,10,1.6)
  }
  path(iron,0,lamp-8,cap-10,lamp-19,cap-1,lamp+19,cap-1,lamp+8,cap-10)
  path(metal(lamp-16,32),0,lamp-7,cap-10,lamp-16,cap-2,lamp+16,cap-2,lamp+7,cap-10)
  oval(brass,lamp,cap-1,18,2)
  {
    const x=posts[1]*w
    box(metal(x-3,6),x-3,-24,6,32)
    path('#553032',.9,x-1,-1,x+1,-4)
    if(s.horizon.notch.length) {
      halo(c,x,0,10,'#ffc156aa')
      if(s.horizon.notch.length===3) {
        path(iron,.9,x,-7,x,3,x-3,0,x,3,x+3,0)
        path(iron,1,x-2,-3,x+2,-3)
        oval(iron,x,-7,1.6)
        oval(edge,x,-7,.6)
      }
    }
  }
  // A low sun casts narrow strips of colour through the prisms.
  if(s.levels.lens && sky.elevation<.32 && sky.sunAlpha) {
    c.save()
    c.globalAlpha=sun*.57*(1-sky.elevation/.32)
    const dx=slope(lamp)*135
    for(const [i,col] of ['#ff6c7f','#ffac67','#fadd7e','#82dad4'].entries())
      path(col,2.4,lamp+dx*.2,57+i*2,lamp+dx,95+i*2)
    c.restore()
  }
}

function oilCan(c) {
  const {box,oval,path}=brushes(c)
  const x=0
  c.translate(0,-94)
  oval('#190f24aa',x,94,15,4)
  oval('#281524ad',x-15,97,5,2)
  towerPiece(c,'oil',x,94)
  path('#dcb489',0,x-22,99,x+2,99,x+10,107,x-16,108)
  path('#f7d8ac',1,x-21,101,x,101)
  box(brass,x-15,101,12,4)
  box(edge,x-13,101,8,1)
  for(let i=0;i<3;i++) path('#643a34',.6,x-11+i*2,104,x-10+i*2,102)
}

export function drawLantern(p,world,f,s,scene,cat,view) {
  const c=p.ctx, {box,oval}=brushes(c)
  const {w,k,top,bottom,spots}=view
  const lamp=w/2, level=s.levels.lens
  const shown=key=>s.workshop?.pieces[key]?.shown
  const service=s.task==='light'?(f.motion?s.progress/1000:2.5):null
  c.save()
  c.scale(k,k)
  c.translate(0,top)
  const birds=lanternWindows(c,f,view,p.fine)
  const levels=lanternLight(f,w)
  structure(c,view,f,s,lamp,levels,p.fine)
  trim(c,view,f,shown)
  // Sort at the point where each sprite meets the floor. A near object
  // passes in front of the glass, a far one disappears behind the pedestal.
  const queue=[]
  function place(spot,paint,scale=1) {
    queue.push({depth:spot.depth,draw:()=>{
      c.save()
      c.translate(spot.x,spot.y)
      const size=spot.zoom*scale
      c.scale(size,size)
      paint()
      c.restore()
    }})
  }
  queue.push({depth:0,draw:()=>{
    c.save()
    c.translate(lamp,0)
    fresnel(c,f,level,service,p.fine)
    c.restore()
  }})
  queue.push({depth:spots.stairs.depth,draw:()=>staircase(c,view,shown('brassRail'),p.fine)})
  const size=Math.min(1.09,w/445)
  place(spots.oil,()=>oilCan(c),size)
  if(!shown('towerBasket')) place(spots.pad,()=>{
    if(shown('catPad')) {
      oval('#1d0e20b0',0,1,28,6)
      towerPiece(c,'catPad',0,0)
    } else sailcloth(c)
  },size)
  fitRoom(c,view,f,shown,queue,scene)
  const catAction=towerFigures(p,world,f,s,scene,cat,view,place,service,birds)
  for(const item of queue.sort((a,b)=>a.depth-b.depth)) item.draw()
  const shade=c.createRadialGradient(lamp,0,12,lamp,0,w*.87)
  shade.addColorStop(0,'#140f1b00')
  shade.addColorStop(1,'#080e209a')
  box(shade,0,-top,w,bottom+top)
  const night=1-f.sky.daylight
  if(night) {
    c.globalAlpha=night*(1-.28*levels.moon)
    box(f.light.power?'#11163139':'#1116318f',0,-top,w,bottom+top)
    if(f.light.power) {
      c.globalCompositeOperation='screen'
      halo(c,lamp,0,139,'#ff932d59')
      halo(c,lamp,0,24,'#ffdd72bb')
      halo(c,lamp-60,48,120,'#ff953520')
      c.globalCompositeOperation='source-over'
    }
    c.globalAlpha=1
  }
  localLights(c,view,f,shown)
  if(f.flash) {
    c.globalCompositeOperation='screen'
    c.globalAlpha=f.flash*.17
    box('#adcaff',0,-top,w,bottom+top)
    halo(c,panes[0].span*w*.5,0,w*.56,'#e2f5ffcc')
  }
  c.restore()
  return catAction
}
