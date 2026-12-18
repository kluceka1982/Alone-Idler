import { quarterGrid, random, surface } from './pixels.js'

// Keep a clean copy of the cliffs. Hot air refracts only a few rows above
// the waterline and leaves a warm, still veil with movement disabled.
export function summerCoast(layer,source,width,horizon,scale=1) {
  const p=surface(width*scale,source.canvas.height)
  const coast=layer(p,0,horizon-50)
  const veil=p.gradient(11*scale,55*scale,[[0,'#ffecac00'],[0.78,'#fff2bcac'],[1,'#ffdf8200']])
  let lastHeat,lastPhase
  return ({time,motion,fog,seasonal:{heat}})=>{
    coast.alpha=1-fog
    const level=Math.round(heat*32)
    const phase=motion && level>5?Math.floor(time*9):-1
    if(level===lastHeat && phase===lastPhase) return
    lastHeat=level
    lastPhase=phase
    p.ctx.clearRect(0,0,width*scale,56*scale)
    p.ctx.drawImage(source.canvas,0,0)
    if(level) {
      p.ctx.globalAlpha=level/32
      if(phase>=0) for(let y=16;y<50;y+=2) {
        const dx=Math.round(2*Math.sin(y*0.8+phase*0.47)*Math.sin(y*0.24-phase*0.17))
        p.ctx.drawImage(source.canvas,0,y*scale,width*scale,2*scale,dx*scale,y*scale,width*scale,2*scale)
      }
      p.rect(veil,0,11*scale,width*scale,44*scale)
      p.ctx.globalAlpha=1
    }
    coast.texture.source.update()
  }
}

const amber=['#cf5629','#e78a32','#bb4021','#eeab47']
const rose=['#fff2d6','#ffc4bf','#ffdfd3','#ffe8a3']

// These small pockets of colour stay attached to the path, even in a gale.
export function verge(p,season) {
  if(season!==0 && season!==2) return
  const rand=random(9817)
  for(const [x,y] of [[-80,43],[-45,42],[-24,41],[-53,64],[6,55],[49,29],[69,24],[55,52],[33,68]]) {
    for(let i=0;i<8;i++) {
      const a=x+rand(-7,7), b=y+rand(-2,1)
      if(season===0) {
        const top=b-rand(3,8)
        p.line('#749055',a,b,a+1,top)
        p.rect('#a4b960',a-1,b-2,2)
        p.rect('#be6460',a,top,3,2)
        p.rect(rose[i%4],a,top-1,3,2)
        p.rect('#ffc955',a+1,top)
      } else {
        p.rect('#6a3326',a,b-1,5,2)
        p.rect(amber[i%4],a+1,b-2,3,2)
        p.rect('#ffce72',a+1,b-2)
      }
    }
  }
}

// Only this narrow band changes with season strength. Paint the flowers
// once, then blend them onto the dry stone without accumulating colour.
export function verge4(front,season) {
  if(season!==0 && season!==2) return
  const left=-94,top=10,width=186*4,height=64*4
  const bare=surface(width,height)
  const blooms=quarterGrid(surface(width,height))
  bare.ctx.drawImage(front.canvas,(front.x-left)*4,(front.y-top)*4)
  blooms.ctx.translate(-left*4,-top*4)
  const {rect,oval,line,poly}=blooms
  const rand=random(9817)
  for(const [x,y] of [[-80,43],[-45,43],[-24,43],[-53,65],[3,56],[52,30],[75,24],[64,52],[40,68]]) {
    // Cushions of saxifrage root in the seams beside the outside rail.
    oval('#16262b',x,y,8.75,1.5)
    for(let i=-8;i<8;i++) {
      const b=y+Math.sin(i*1.6)*.75
      rect(i%3?'#344732':'#4b5536',x+i,b-1,1.75,2)
      line('#778241',x+i,b,x+i-.75,b-1.75,.5)
      rect('#9e9b52',x+i,b-.5,1,.5)
    }
    for(let i=0;i<10;i++) {
      const a=x+rand(-30,30)/4,b=y+rand(-6,3)/4
      if(season===0) {
        const u=a+rand(-6,4)/4,v=b-rand(3,8)
        line('#213927',a,b,u,v,.75)
        line('#88a14f',a,b,u,v)
        for(const s of [-1,1]) {
          poly('#466034',a,b,a+s*2,b-2.5,a+s*.75,b-2)
          line('#acb761',a,b,a+s*2,b-2.5)
        }
        oval('#af5750',u,v,1.5,1)
        for(const [dx,dy] of [[-.75,0],[.75,0],[0,-.75],[0,.5]]) oval(rose[i%4],u+dx,v+dy,.5,.5)
        oval('#ffbc4c',u,v,.5)
      } else {
        const s=rand()?1:-1
        poly('#633023',a-2,b,a,b-2,a+2,b-1,a+.5,b+.5)
        poly(amber[i%4],a-2,b-.5,a+s,b-2.75,a+2,b-.5,a,b)
        line('#f8c271',a,b,a+s,b-2)
      }
    }
  }
  let last=0
  return strength=>{
    const level=Math.round(strength*64)/64
    if(level===last) return false
    last=level
    const {ctx}=front
    ctx.clearRect(left*4,top*4,width,height)
    ctx.drawImage(bare.canvas,left*4,top*4)
    ctx.globalAlpha=level
    ctx.drawImage(blooms.canvas,left*4,top*4)
    ctx.globalAlpha=1
    return true
  }
}

// Two depths of petals and curling leaves. Phase and speed are seeded
// independently of the density selected by the frame budget.
const flecks=Array.from({length:36},(_,i)=>{
  const rand=random(Math.imul(i+1,0x9e3779b1))
  return {x:rand(0,999)/1000,y:rand(0,999)/1000,speed:rand(8,19),phase:rand(0,62)/10}
})

export function driftLeaves(p,world,frame,near) {
  const {time,driftTime,seasonal:{petals,leaves},particleStep=1,sky}=frame
  if(!petals && !leaves) return
  const start=near?world.x-(world.layout.compact?115:169):0
  const width=near?world.w-start:world.w
  const height=near?125:95
  const top=near?world.y-38:world.horizon-75
  const count=near?24:12
  const alpha=petals || Math.sqrt(leaves)*(0.55+0.45*sky.daylight)
  p.ctx.save()
  for(let i=0;i<count;i+=particleStep) {
    const f=flecks[near?i:i+24]
    const spin=f.phase+time*(leaves?2.8:1.75)
    const u=(f.x+driftTime*f.speed*(near?1.8:1)/width)%1
    const v=(f.y+time*f.speed*(leaves?1:0.6)/height)%1
    const x=start+width*u+Math.sin(spin)*5
    const y=top+height*v+Math.cos(spin)*4
    const tilt=Math.round(Math.cos(spin)*1.3)
    const color=(leaves?amber:rose)[f.speed%4]
    p.ctx.globalAlpha=alpha*Math.min(1,u*10,(1-u)*10,v*9,(1-v)*9)
    p.rect(color,x,y,near?3:2)
    if(near) {
      p.rect(leaves?'#8f3920':'#e08a85',x+2,y+tilt,2)
      p.rect(leaves?'#ffd36a':'#fff8df',x+1,y-tilt,2)
    }
  }
  p.ctx.restore()
}

export function driftwood(p,world,{time,date,motion,swell,sky,seasonStrength}) {
  if(date.season!==2) return
  // A branch comes in on the tide, then drifts out on the ebb. Its passage
  // uses the island clock, so resuming the game cannot reset it at the pier.
  const seconds=date.hours*60+120
  const phase=seconds%180/180
  if(phase>=0.55) return
  const u=motion?phase/0.55:0.66
  const reach=world.x+world.layout.end+35
  const x=(date.tide===1 || date.tide===2?1-u:u)*(reach+16)-16
  const y=world.y+world.layout.waterline+date.drop+8+Math.round(swell*2)
  const roll=Math.round(Math.sin(time*1.6))
  p.ctx.save()
  p.ctx.translate(Math.round(x),y)
  p.ctx.globalAlpha=seasonStrength*Math.min(1,phase*18,(0.55-phase)*18)*(0.6+0.4*sky.daylight)
  p.oval('#162132',0,1,16,1)
  p.line('#301e22',-12,-2+roll,10,-3-roll,4)
  p.line('#986043',-11,-2+roll,10,-3-roll,2)
  p.line('#dfba82',-10,-2+roll,8,-3-roll)
  p.line('#523026',2,-2,6,-7,2)
  p.line('#cca272',2,-3,6,-7)
  p.line('#703e2d',5,-6,9,-7)
  p.rect('#efc787',-12,-1+roll,2)
  p.rect('#8ec4d6',-17,1,10)
  p.rect('#c1d9df',4,1,9)
  p.rect('#6995ae',-4,3,12)
  p.ctx.restore()
}

export function seasonalLight(p,{w,horizon},{seasonal:{heat,stars},time,particleStep=1}) {
  if(!heat && !stars) return
  const rand=random(661)
  p.ctx.save()
  for(let i=0;i<w/4;i++) {
    const x=rand(0,w-1), row=rand(0,100)
    if(i%particleStep) continue
    const shine=0.55+0.45*Math.sin(i+time*(stars?0.65:2.6))
    if(stars) {
      p.ctx.globalAlpha=stars*shine*0.78
      const y=horizon*(0.1+row*0.006)
      p.rect('#d3f0ff',x,y)
      if(i%16===0) {
        p.rect('#c4ddffaa',x-1,y,3)
        p.rect('#c4ddffaa',x,y-1,1,3)
      }
    } else {
      p.ctx.globalAlpha=heat*shine**3*0.8
      p.rect('#fff4c4',x,horizon+2+row*0.34,2+i%6)
    }
  }
  p.ctx.restore()
}
