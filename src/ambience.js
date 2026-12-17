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

export function islandSounds(context) {
  return {
    gull:gull(context), pier:creak(context,192,0.85), timber:creak(context,116,1.4),
    kettle:simmer(context), glass:patter(context), purr:purr(context),
  }
}
