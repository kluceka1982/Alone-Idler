// Render short mono samples once, when sound is first enabled.
const rate=24000
const tau=2*Math.PI
const noise=()=>Math.random()*2-1

function sample(context,seconds) {
  const buffer=context.createBuffer(1,Math.round(seconds*rate),rate)
  const data=buffer.getChannelData(0)
  function add(start,length,voice) {
    const offset=Math.round(start*rate)
    const count=Math.round(length*rate)
    for(let i=0;i<count && i+offset<data.length;i++) {
      data[i+offset]+=voice(i/rate,i/count)
    }
  }
  return {buffer,add}
}

function gull(context) {
  const {buffer,add}=sample(context,1.8)
  for(const [start,length,pitch] of [[0,0.72,920],[0.83,0.36,1030],[1.32,0.31,940]]) {
    let phase=0
    add(start,length,(t,u)=>{
      const bend=0.76+0.38*Math.min(1,u*7)-0.58*u*u
      phase+=tau/rate*(pitch*bend+13*Math.sin(57*t)+noise()*30)
      const cry=Math.sin(phase)+0.4*Math.sin(2*phase)+0.19*Math.sin(3*phase)
      return 0.024*cry*Math.sin(Math.PI*u)**0.6
    })
  }
  return buffer
}

// Short, nasal calls from two birds at different distances.
function geese(context) {
  const {buffer,add}=sample(context,3.2)
  for(const [at,pitch,level] of [[0,370,.07],[.48,305,.046],[.93,384,.06],[1.84,318,.04],[2.46,360,.03]]) {
    let phase=0
    add(at,.42,(t,u)=>{
      phase+=tau/rate*(pitch*(.84+.3*Math.sin(Math.PI*u)-.14*u)+noise()*19)
      const call=.45*Math.sin(phase)+Math.sin(2*phase)+.36*Math.sin(3*phase)+.24*Math.sin(4*phase)
      return level*call*Math.sin(Math.PI*u)**.7*(1+.12*Math.sin(108*t))
    })
  }
  return buffer
}

function mast(context) {
  const {buffer,add}=sample(context,1.05)
  for(const at of [0,.28,.59]) {
    add(at,.4,t=>.14*Math.min(1,t*900)*Math.exp(-14*t)*(
      Math.sin(tau*192*t)+.56*Math.sin(tau*405*t)+noise()*Math.exp(-92*t)))
  }
  return buffer
}

function raftWhistle(context) {
  const {buffer,add}=sample(context,1.2)
  let phase=0
  add(0,.95,(t,u)=>{
    phase+=tau/rate*(1170+380*Math.sin(Math.PI*u*.92)+noise()*18)
    return .065*(Math.sin(phase)+.09*noise())*Math.sin(Math.PI*u)**.72
  })
  return buffer
}

// Water slaps the pilings in pairs at high water. Small runs of bubbles
// have a brighter, shorter resonance among the exposed rocks at low water.
export function tideWater(context,high) {
  const {buffer,add}=sample(context,high?17:13)
  for(let at=.15;at<(high?16:12);at+=.75+Math.random()*1.7) {
    if(high) {
      for(const delay of [0,.32]) {
        let wash=0
        add(at+delay,.58,(t,u)=>{
          wash+=.23*(noise()-wash)
          const knock=Math.sin(tau*(154-45*t)*t)*Math.exp(-14*t)
          return (delay ? .5 : 1)*(.73*wash+.15*knock)*(1-u)**2*Math.min(1,t*45)
        })
      }
    } else {
      for(let i=0;i<9;i++) {
        const pitch=430+Math.random()*1100
        add(at+Math.random()*.68,.16,(t,u)=>
          .12*(Math.sin(tau*pitch*t*(1+.23*u))+.42*noise())*Math.exp(-6*u)*Math.min(1,t*420))
      }
    }
  }
  return buffer
}

// Two spring birds trade short phrases. Integrating the pitch keeps the
// rising whistles and trills continuous between adjacent samples.
function birds(context) {
  const {buffer,add}=sample(context,19)
  for(const [start,pitch,strength] of [[0.4,2140,1],[2,2790,0.6],[8.6,2470,0.8],[14.2,1890,0.72]]) {
    for(const [offset,length,from,to] of [[0,0.16,0.72,1.1],[0.2,0.09,1,1.32],[0.32,0.19,1.26,0.76]]) {
      let phase=0
      add(start+offset,length,(t,u)=>{
        phase+=tau/rate*pitch*(from+(to-from)*u+0.052*Math.sin(135*t))
        return strength*Math.sin(Math.PI*u)**2*(Math.sin(phase)+0.12*Math.sin(phase*2))
      })
    }
  }
  return buffer
}

function crickets(context) {
  const {buffer,add}=sample(context,11)
  for(const [pitch,gap,start] of [[3920,0.83,0.1],[4550,1.29,0.49]]) {
    for(let at=start;at<10.7;at+=gap+Math.random()*0.32) {
      const gain=0.16+Math.random()*0.3
      for(let j=0;j<4;j++) add(at+0.039*j,0.029,(t,u)=>
        gain*Math.sin(Math.PI*u)**2*Math.sin(tau*t*(pitch+65*u)))
    }
  }
  return buffer
}

function rustle(context) {
  const {buffer,add}=sample(context,8)
  for(let i=0;i<440;i++) {
    let last=0
    const level=0.08+0.42*Math.random()**3
    add(Math.random()*7.8,0.025+0.16*Math.random(),(t,u)=>{
      const next=noise()
      const scrape=next-last
      last=next
      return level*scrape*Math.sin(Math.PI*u)**2
    })
  }
  return buffer
}

function howl(context) {
  const {buffer,add}=sample(context,12)
  let phase=0,air=0
  add(0,12,(t,u)=>{
    air+=0.04*(noise()-air)
    const swell=Math.sin(Math.PI*u)**2
    phase+=tau/rate*(132+64*swell+12*Math.sin(3*t)+18*air)
    return swell*(0.29*Math.sin(phase)+0.13*Math.sin(phase*1.52)+air)
  })
  return buffer
}

function creak(context,pitch,length) {
  const {buffer,add}=sample(context,length)
  let phase=0, friction=0
  add(0,length,(t,u)=>{
    friction=0.96*friction+0.04*noise()
    phase+=tau/rate*pitch*(1+0.31*Math.sin(u*4)+0.07*Math.sin(t*23)+friction)
    const strain=Math.sin(phase)+0.38*Math.sin(phase*2.03)+0.23*Math.sin(phase*3.1)
    const catchAndSlip=(0.5+0.5*Math.sin(phase/6))**3
    return 0.048*Math.sin(Math.PI*u)*(0.18+catchAndSlip)*(strain+friction*4)
  })
  return buffer
}

function purr(context) {
  const {buffer,add}=sample(context,8)
  let phase=0, rasp=0
  add(0,8,(t,u)=>{
    const breath=Math.sin(tau*3*u)
    phase+=tau/rate*(25+2*breath+0.7*Math.sin(tau*7*u))
    rasp=0.9*rasp+0.1*noise()
    const pulse=(0.5+0.5*Math.sin(phase))**3
    return Math.abs(breath)**0.65*pulse*(0.46*Math.sin(4*phase)+0.25*Math.sin(5*phase)+rasp)
  })
  return buffer
}

function simmer(context) {
  const {buffer,add}=sample(context,11)
  let phase=0
  add(0,11,(t,u)=>{
    const steam=Math.sin(Math.PI*u)**4
    phase+=tau/rate*(870+210*steam+6*Math.sin(14*t)+noise()*45)
    return 0.13*noise()+steam*(0.17*noise()+0.065*Math.sin(phase))
  })
  for(let i=0;i<240;i++) {
    const pitch=310+Math.random()*570
    add(Math.random()*10.9,0.09,(t,u)=>
      0.22*Math.exp(-7*u)*Math.sin(tau*pitch*t*(1+0.4*u)))
  }
  return buffer
}

function patter(context) {
  const {buffer,add}=sample(context,7)
  for(let i=0;i<120;i++) {
    const pitch=900+Math.random()*2300
    const strength=0.06+0.35*Math.random()**3
    add(Math.random()*6.9,0.06,(t,u)=>
      strength*Math.exp(-9*u)*(noise()+0.7*Math.sin(tau*pitch*t)))
  }
  return buffer
}

// A loose shutter hits the frame, rebounds and shakes the metal latch.
function shutter(context) {
  const {buffer,add}=sample(context,1.1)
  for(const [start,force] of [[0,1],[0.12,0.54],[0.36,0.72],[0.44,0.24]]) {
    let wood=0
    add(start,0.32,t=>{
      wood+=0.18*(noise()-wood)
      const knock=0.16*Math.sin(tau*128*t)+0.085*Math.sin(tau*231*t)+wood*0.63
      return force*Math.exp(-24*t)*knock
    })
    add(start+0.026,0.19,t=>force*Math.exp(-32*t)*
      (0.046*Math.sin(tau*1084*t)+0.03*Math.sin(tau*1622*t)+0.12*noise()))
  }
  return buffer
}

// A broad first roll followed by softer, overlapping echoes off the cliffs.
function thunder(context) {
  const {buffer,add}=sample(context,6)
  for(const [start,length,gain] of [[0,2.4,1],[0.46,3.8,0.65],[1.9,4,0.48]]) {
    let low=0, rumble=0
    add(start,length,(t,u)=>{
      low+=0.085*(noise()-low)
      rumble+=0.042*(low-rumble)
      const attack=Math.min(1,t*12)
      const roll=0.76+0.18*Math.sin(t*9)+0.12*Math.sin(t*17)
      return gain*attack*(1-u)**1.6*roll*(rumble*1.65+low*0.32)
    })
  }
  return buffer
}

function whistle(context) {
  const {buffer,add}=sample(context,9)
  let phase=0, air=0
  add(0,9,(t,u)=>{
    air=0.94*air+0.06*noise()
    phase+=tau/rate*(405+56*Math.sin(2.4*t)+13*Math.sin(7*t)+air*78)
    return Math.sin(Math.PI*u)**2*(0.14*Math.sin(phase)+0.035*Math.sin(phase*2)+air)
  })
  return buffer
}

function posts(context) {
  const {buffer,add}=sample(context,1.3)
  for(const start of [0,0.19,0.86]) {
    add(start,0.42,(t,u)=>0.085*Math.exp(-12*u)*
      (Math.sin(tau*145*t)+0.5*Math.sin(tau*319*t)+noise()*Math.exp(-75*t)))
  }
  return buffer
}

// A close bronze strike and a softer, lower reply from beyond the arch.
export function fogSignal(context,reply) {
  const {buffer,add}=sample(context,reply?10:5)
  function strike(start,pitch,volume) {
    for(const [ratio,weight,decay] of [[.5,.4,.9],[1,1,1.1],[1.19,.4,1.8],[1.51,.3,1.6],[2.04,.42,2],[3.14,.24,3]]) {
      add(start,5,(t,u)=>volume*weight*(1-Math.exp(-180*t))*Math.exp(-t*decay)*(1-u)*
        Math.sin(tau*pitch*ratio*t)*(.93+.07*Math.cos(6*t)))
    }
  }
  strike(0,294,.082)
  if(reply) {
    strike(4,233,.046)
    strike(4.32,233,.012)
  }
  return buffer
}

function foghorn(context) {
  const {buffer,add}=sample(context,4)
  add(0,4,(t,u)=>0.049*Math.sin(Math.PI*u)**2*
    (Math.sin(tau*123*t)+0.58*Math.sin(tau*164*t)+0.19*Math.sin(tau*246*t)))
  return buffer
}

function paper(context) {
  const {buffer,add}=sample(context,.81)
  let fibre=0
  for(const [start,length,gain] of [[0,.23,.06],[.12,.54,.11],[.58,.22,.07]]) {
    add(start,length,(t,u)=>{
      fibre=.76*fibre+.24*noise()
      return gain*fibre*Math.sin(Math.PI*u)**2*(.8+.2*Math.sin(t*82))
    })
  }
  return buffer
}

function footsteps(context) {
  const {buffer,add}=sample(context,1.66)
  for(const start of [0,.48,1.06,1.42]) {
    add(start,.22,(t,u)=>Math.sin(Math.PI*u)*Math.exp(-5*u)*
      (.18*noise()+.24*Math.sin(tau*(126-t*170)*t)))
  }
  return buffer
}

// Impact density, resonance and decay distinguish the roof, dock and sea.
function drops(context,count,pitch,length) {
  const {buffer,add}=sample(context,8)
  for(let i=0;i<count;i++) {
    const frequency=pitch*(0.7+Math.random()*0.7)
    const gain=0.08+Math.random()*0.24
    add(Math.random()*(8-length),length,(t,u)=>
      gain*Math.exp(-7*u)*(0.6*noise()+Math.sin(tau*frequency*t*(1+0.3*u))))
  }
  return buffer
}

export function islandSounds(context, pilings=tideWater(context,true)) {
  return {
    birds:birds(context), crickets:crickets(context), rustle:rustle(context), howl:howl(context),
    gull:gull(context), pier:creak(context,192,0.85), timber:creak(context,116,1.4),
    kettle:simmer(context), glass:patter(context), purr:purr(context),
    thunder:thunder(context), whistle:whistle(context), rope:creak(context,276,1.5),
    shutter:shutter(context), spatter:drops(context,325,1240,0.065),
    posts:posts(context), horn:foghorn(context), paper:paper(context), footsteps:footsteps(context),
    fogBell:fogSignal(context,false), answer:fogSignal(context,true),
    wildGeese:geese(context), mast:mast(context), raftWhistle:raftWhistle(context),
    pilings, pools:tideWater(context,false),
    roof:drops(context,380,310,0.09), wood:drops(context,138,590,0.11),
    water:drops(context,640,1850,0.04), eaves:drops(context,14,820,0.19),
  }
}
