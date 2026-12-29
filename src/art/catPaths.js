import { createCat, leapHeight } from './cat.js'
import { arborRoute, pierWalkY, stairRoute } from './anchors.js'
import { bayLayout } from './bay.js'
import { birdX } from './home.js'
import { roomPose } from './roomKeeper.js'
import { atWindow, doorstep } from './companions.js'
import { birdWind, insectWind } from './wildlife.js'
import { beePosition } from './terrace.js'
import { meadowFlight } from './butterflyFlight.js'
import { moisture } from './moisture.js'
import { seaState } from './sea.js'
import { tideDrop } from '../game/calendar.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const point=(room,x,y,action='sit',dir=1)=>({room,x,y,action,dir})
const arborScale=.6

// A path is described by supports, from the entrance to the chosen spot.
// Reversing the old path gives the walk back, even after a resize.
function path(place,world,local,quiltX) {
  const {layout:l,roomLayout:s,bedLayout:b}=world
  const coast=(...args)=>point('coast',...args)
  const study=(...args)=>point('study',...args)
  const bed=(...args)=>point('bedroom',...args)
  const steps=stairRoute.map(([x,y])=>coast(x,y))
  const [doorstep,firstLanding,turn]=steps
  // Both legs adjoining the turn can put paws or tail behind the near rail.
  turn.stairTurn=true
  firstLanding.stairLanding=true
  const {seat,chair,scale:k}=b
  // Pass in front of the rocker and basket, then turn in towards the chair.
  const landing=bed(b.w+22,seat+32*k)
  const carpet=bed(chair+42*k,seat+32*k)
  const beside=bed(chair+42*k,seat+8*k)
  const foot=bed(chair-38*k,seat+6*k)
  const floor=study(s.w+22,s.floor+11)
  const table=study(s.book+22,s.desk-1,'sit',-1)
  const toDesk=[floor,study(table.x+32,s.floor+11),table]
  const window=study(s.pane.x+Math.round(s.pane.width*.72),s.pane.bottom,'watch',-1)
  switch(place) {
    case 'basket': return [landing,bed(b.basketX+8*k,b.basketY+13*k),
      {...bed(b.basketX,b.basketY-6*k),inBasket:true}]
    case 'runner': return [landing,bed(b.runnerX,b.floor+32*k)]
    case 'rug': return [floor,study(s.narrow?s.w*.58:s.w*.77-15,s.floor+(s.narrow?3:12))]
    case 'curtains': return [...toDesk,window,study(s.pane.x+s.pane.width-4,s.pane.bottom,'tail',-1)]
    case 'drapes': return [landing,carpet,foot,bed(chair-59*k,seat+6*k),bed(b.pane.x+5*k,b.pane.bottom,'tail')]
    case 'feeder': return [...toDesk,window]
    case 'sails': return s.narrow
      ? [floor,study(s.station.x,s.floor+8),study(s.station.x,s.station.y-2,'gaze',-1)]
      : [...toDesk,study(s.book+34,s.desk-1,'gaze',-1)]
    case 'nap': case 'sleep': return [landing,carpet,beside,bed(chair,seat-35*k,'curl')]
    case 'quilt': return [landing,bed(b.bed+54*k,seat+32*k),
      {...bed(b.bed+quiltX*k,b.floor-(38+3*smooth((49-quiltX)/25))*k,'curl'),onBed:true}]
    case 'knee': return [landing,carpet,foot]
    case 'yarn': return [landing,carpet,foot,bed(b.woolX-20*k,b.woolY+4*k)]
    case 'door': return [doorstep]
    // Reach the terrace at the smaller scale, then land on the folded blanket.
    case 'arbor': return [...arborRoute.map(([x,y])=>coast(x,y)),
      {...coast(l.arbor.x+22,l.arbor.y),scale:arborScale},
      {...coast(l.arbor.x+10,l.arbor.y-9,'sit',-1),scale:arborScale,perch:place}]
    case 'bees': return [doorstep,coast(l.benchX+16,21,'gaze',-1)]
    case 'bench': return [doorstep,coast(l.benchX+27,21),{...coast(l.benchCatX,14,'sit',-1),perch:place}]
    case 'tower': return [point('lantern',0,0,'curl')]
    case 'dock': {
      const {x,y}=bayLayout(world)
      return [point('bay',world.w+14,y+2),point('bay',x+33,y+2,'sleep',-1)]
    }
    case 'pier': return [...steps,{...coast(l.pierCatX,pierWalkY,'sit',-1),onPier:true}]
    case 'meadow': {
      // Follow the verge beyond the last post, even at the portrait edge.
      const x=Math.min(68,world.w-l.centre-20)
      return [doorstep,firstLanding,coast(x,Math.round(64-.17*x))]
    }
    case 'camp': return [doorstep,firstLanding,coast(l.camp.x-16,l.camp.y+5),coast(l.camp.x+15,l.camp.y+9,'sleep',-1)]
    case 'chair': return [floor,study(s.chair+25,s.floor+11),study(s.chair+6,s.desk+43)]
    case 'paper':
      table.onPaper=true
      return [...toDesk,{...study(s.book+5,s.desk-2,'sleep',-1),onPaper:true}]
    case 'window': case 'clue': return [...toDesk,window]
    case 'study': {
      const spot={...local,room:'study'}
      if(spot.y>=s.floor) return [floor,spot]
      if(spot.y<s.desk-4) return [...toDesk,spot]
      return [floor,study(spot.x,s.floor+11),spot]
    }
  }
}

function travel(origin,destination,t,world,redirect=false) {
  let from=origin,to=destination
  const a=from.length-1,b=to.length-1
  if(from[0].room===to[0].room) {
    let common=0
    while(common<a && common<b && from[common+1].x===to[common+1].x && from[common+1].y===to[common+1].y) common++
    // The indoor entrance sits beyond the screen. Cross the floor between
    // the two furniture legs without leaving and re-entering the room.
    const indoor=from[0].room==='study' || from[0].room==='bedroom'
    from=from.slice(indoor && !common && a && b ? 1 : common)
    to=to.slice(common+1)
  }
  const route=from.slice().reverse().concat(to)
  for(let i=1;i<route.length;i++) {
    const start=route[i-1],end=route[i]
    const cross=start.room!==end.room
    const outside=start.room==='coast' || start.room==='bay'
    const dx=end.x-start.x,dy=end.y-start.y
    const height=Math.abs(dy)
    const basket=start.inBasket || end.inBasket
    const jump=!cross && (outside ? start.perch || end.perch : basket || height>30 || start.room==='study' && height>18)
    const duration=cross ? .3 : jump ? Math.max(.52,.48+height/135) : Math.hypot(dx,dy)/(outside?54:132)
    if(t<duration) {
      if(cross) return {pose:{...start,action:'sit'},path:[start]}
      const u=t/duration
      const lift=jump?leapHeight(height,u,outside):0
      const pose=point(start.room,Math.round(start.x+dx*u),Math.round(start.y+dy*u-lift),jump?'jump':'walk',dx<0?-1:1)
      if(start.scale || end.scale) {
        const scale=start.scale??1
        pose.scale=scale+((end.scale??1)-scale)*smooth(u)
      }
      if(jump) pose.flight=u
      // Cross the woven rim at the crest, while all four paws are above it.
      if(basket && (start.inBasket?u<.5:u>=.5)) pose.inBasket=true
      if(start.onBed || end.onBed) pose.onBed=true
      if(start.room==='study') {
        const top=Math.min(start.y,end.y),desk=world.roomLayout.desk
        // The route to the sill shares the table, but passes behind the lamp.
        if((start.onPaper || end.onPaper) && top>=desk-2) pose.onPaper=true
        else if(jump || top<=desk) pose.behindDesk=true
      }
      if(start.stairTurn || end.stairTurn) pose.stairs=true
      if(start.stairLanding || end.stairLanding) pose.upperSteps=true
      if(start.onPier || end.onPier) pose.onPier=true
      if(redirect) {
        // A shower can turn her back halfway down the steps. Keep the
        // supports between the entrance and her actual position.
        const path=i<from.length ? origin.slice(0,origin.length-i) :
          destination.slice(0,destination.length-(route.length-i))
        return {path:[...path,pose]}
      }
      return {pose,bench:start.perch==='bench'?1-u:end.perch==='bench'?u:0}
    }
    t-=duration
  }
  return {t}
}

function play(cat,t,world,keeper,frame,rest,state) {
  const {place}=cat
  const {bedLayout:b,layout:l}=world
  const still=!frame.motion
  const age=still?0:t
  const phase=age%174
  const cycle=phase<47?phase:phase<116?phase-47:phase-116
  // Start only once the cat is sitting at her destination. Twilight
  // visitors use the existing invitation and never extend its hours.
  if(!still && frame.sky.moonAlpha && frame.wildlife.fireflies && cycle<12 &&
     ['meadow','bench','pier','arbor'].includes(place)) cat.fireflyTime=cycle
  if(place==='basket') {
    const u=still?12:age
    if(u<5) {
      const a=u*Math.PI*.8
      cat.action='walk'
      cat.x+=b.scale*Math.sin(a)*8
      cat.y+=b.scale*(Math.cos(a)-1)*3
      cat.dir=Math.cos(a)>0?1:-1
    } else if(u<10) {
      cat.knead=Math.sin(u*7)
      cat.y+=b.scale*Math.abs(cat.knead)*1.5
    } else {
      cat.action='sleep'
      cat.y+=b.scale*4*smooth(u-10)
    }
  }
  if(place==='runner' || place==='rug') {
    const k=place==='runner'?b.scale:1
    const u=still?2:cycle
    const reach=smooth(u-1)-smooth(u-4)+smooth(u-7)-smooth(u-10)
    cat.x+=k*reach*7
    cat.action=reach>.35?'stretch':u>13?'sleep':'sit'
    cat.paw=reach>.6
    cat.fringe=reach*(3+2*Math.sin(u*6))
  }
  if(place==='sails' && keeper.indoor) {
    cat.focus=.25+.5*roomPose(keeper.indoor,frame.elapsed,frame.motion).trace
  }
  if(place==='yarn') {
    // The paw bats the ball uphill. A boot nudges it back to the basket.
    const u=still?1:cycle
    const out=smooth((u-1)/2.3),back=smooth((u-4.1)/2.7)
    const reading=keeper.indoor?.action==='read' && !keeper.indoor.bedside
    cat.travel=Math.round((out-back)*((b.chair-b.woolX)/b.scale-26))
    cat.lift=Math.round((out-back)*8)
    cat.kick=reading?Math.max(0,1-Math.abs(u-4.1)*2.5):0
    cat.paw=still || (u>.6 && u<1.6) || (u>6.1 && u<7.2)
    if(u<8) {
      cat.x+=b.scale*(5*smooth(u-1)-5*smooth(u-5))
      cat.action=cat.paw?'stretch':'sit'
    } else if(u>=10 && u<29) {
      // Jump into the basket, tuck the paws behind its woven rim, jump out.
      const up=clamp((u-10)/.85)-clamp((u-28)/.85)
      cat.x-=b.scale*9*up
      cat.y-=b.scale*(8*up+Math.sin(Math.PI*up)*17)
      cat.action=up===1?(u<14?'wash':'sit'):up===0?'sit':'jump'
      if(cat.action==='jump') cat.flight=u<28?up:1-up
      cat.basket=up>=.5
    } else if(u>=31) {
      const reach=smooth((u-31)/2)-smooth((u-36)/2)
      cat.x+=b.scale*reach*7
      cat.action=reach>0?'stretch':'sit'
      cat.paw=reach>.8
    }
  }
  if(place==='quilt' && age<10) {
    cat.action='sit'
    cat.dir=-1
    cat.paw=still || Math.sin(t*5)>0
  }
  if(place==='meadow') {
    const u=still?1:cycle
    const edge=world.w-l.centre
    const reach=Math.min(16,edge-12-cat.x)
    const climb=cat.y-Math.round(64-.17*(cat.x+reach))
    const sunny=frame.sky.daylight*frame.sky.direct>.5 && !frame.wet
    // Once she has climbed up, finish the roll and walk down even in shade.
    // A passing patch of sun must not place her halfway through a roll.
    const start=Math.round(age-cycle)
    if(rest.start!==start || u<=14) {
      rest.start=start
      rest.stone=sunny && frame.wildlife.butterfly
    }
    if(u<15 && sunny && frame.wildlife.butterfly) rest.stone=true
    if(sunny || rest.stone && u<36) cat.stone={x:cat.x+reach,y:cat.y-climb}
    if(rest.stone && u>14 && u<36) {
      const step=smooth((u-14)/3)-smooth((u-33)/3)
      cat.x+=Math.round(reach*step)
      cat.dir=u>32?-1:1
      cat.action=step<1?'walk':'sleep'
      cat.roll=smooth((u-19)/2)-smooth((u-26)/2)
      cat.y-=Math.round((climb+2)*step)
      return cat
    }
    if(!frame.wildlife.butterfly) {
      cat.action=cycle>9 || !frame.sky.daylight ? 'sleep' : 'sit'
      cat.dir=-1
      cat.paw=cat.action==='sit' && cycle<3
      return cat
    }
    const {drift,gust}=insectWind(frame)
    const lift=smooth(frame.wildlife.flutter)*(1-.68*gust)
    const stem=cat.x+12
    const chase=smooth((lift-.2)/.4)
    const hop=chase*Math.sin(Math.PI*clamp((u-1.6)/.9))
    const offset=chase*(smooth((u-1.6)/.9)-smooth((u-12)/2))
    cat.x+=Math.round(reach*offset)
    cat.y-=Math.round(hop*12+(climb+(cat.stone?2:0))*offset)
    cat.dir=u>8 && u<18?-1:1
    cat.action=hop>.01?'jump':offset && u>12 && u<14?'walk':u>18?'sleep':'sit'
    if(cat.action==='jump') {
      cat.flight=(u-1.6)/.9
      cat.shadowY=Math.round(hop*12)
    }
    cat.paw=hop>.25
    cat.butterfly=meadowFlight(cat,u,edge,stem,lift,drift)
  }
  if(place==='door') doorstep(cat,keeper,frame,age,cycle)
  if(place==='arbor') {
    const wet=frame.rain>.1 || moisture(frame).damp>.25
    cat.paw=wet && age<6 && Math.sin(age*5)>0
    if(cat.paw) cat.shake=Math.round(2*Math.sin(age*24))
    if(age>15) cat.action='sleep'
  }
  if(place==='bees') {
    if(frame.wildlife.forage>.1) {
      const bee=beePosition(state,l,frame)
      cat.dir=bee.x>cat.x?1:-1
      cat.gaze=Math.round(3*Math.tanh((bee.y-cat.y+7)/16))
    }
    else { cat.action='sit'; cat.dir=1 }
  }
  if(place==='camp') {
    cat.rest=age
    cat.tucked=frame.wildlife.brace>0 || frame.wind>.63
    if(frame.wind>.75 || frame.storm>.4 || frame.thunderstorm>.4) cat.action='sit'
  }
  if(place==='dock') {
    const damp=moisture(frame).film
    const shade=1-frame.sky.daylight*frame.sky.direct
    const shelter=smooth(Math.max(damp,shade-.15))
    // Move from the exposed boards to the threshold between the doors.
    const offset=Math.round(16*shelter*(still?1:smooth(age/1.5)))
    cat.x-=offset
    cat.tucked=shelter>.45
    if(!still && offset && age<1.5) cat.action='walk'
    else if(damp>.25) cat.action='sit'
  }
  if(place==='pier') {
    cat.paw=keeper.task==='fish' && keeper.reel>0 && keeper.reel<1
    if(cat.paw) cat.rise=Math.round(3*Math.sin(Math.PI*keeper.reel))
    if(!keeper.jetty && keeper.task!=='fish' && keeper.task!=='feed' && frame.wildlife.pierGull) {
      const u=still?6:phase
      if(u<17) {
        const creep=smooth((u-3)/5)-smooth((u-12)/4)
        const flight=1-smooth(u/2)+smooth((u-8)/3)
        cat.x-=Math.round(Math.max(0,l.pierCatX-l.end-27)*creep)
        if(creep>0) cat.action='stalk'
        if(u<11) cat.gull={x:l.end+11-Math.round(44*flight),y:85-Math.round(31*flight),
          flight,landing:u<2,age:u}
      }
    } else if(!frame.wildlife.pierGull && keeper.task!=='fish' && keeper.task!=='feed') {
      cat.action=cycle>8 ? 'sleep' : 'sit'
      cat.dir=1
    }
    const sea=seaState(frame)
    const high=1-tideDrop(frame.date.hours)/6
    const spray=high*smooth((sea.surf+.35*sea.wind-.35)/.7)
    const back=Math.max(0,Math.min(6,l.lampPost-l.pierCatX-3))
    cat.x+=Math.round(back*spray)
    if(!cat.paw && !cat.gull && cat.action!=='stalk') {
      if(spray>.4) {
        cat.action='sit'
        cat.dir=-1
        cat.tucked=true
      } else if(sea.surf<.35 && sea.wind<.4 && cycle<8) {
        cat.dir=-1
        cat.gaze=Math.round(3*(still?1:smooth(cycle/2)-smooth((cycle-6)/2)))
      }
    }
  }
  if(place==='bench' && (age>14 || still)) {
    cat.action='sleep'
    cat.tucked=frame.frost>.2 || frame.snowCover>.05 || frame.snow>0
  }
  if(place==='paper' && keeper.indoor?.action==='write') cat.letter=still?4:age
  if(place==='window' && keeper.indoor?.action==='watch') {
    atWindow(cat,frame,world.roomLayout,age)
  } else if(place==='window' && (cycle<5 || frame.wind>.6)) {
    cat.action='gaze'
    cat.focus=still ? .4 : (age%5)/5
  }
  if(place==='chair' && age>9) cat.action='sleep'
  return cat
}

export function createIslandCat(day) {
  const localCat=createCat(day)
  let last,source,local,journey=0,diversion
  let rest={},previous
  let quiltX=49,shift
  let butterfly,gull
  // The cat sets off for the door as soon as rain starts. Finish folding
  // the wings at the verge independently of her route and invitation.
  function shelter(pose,frame) {
    if(pose.butterfly) butterfly={...pose.butterfly,at:frame.elapsed}
    else if(butterfly && frame.motion && pose.room==='coast' && frame.date.season<2 &&
      !frame.date.night && (frame.rain || frame.storm || frame.thunderstorm) &&
      frame.elapsed>=butterfly.at && frame.elapsed-butterfly.at<900) {
      const {x,y,open,rest,at}=butterfly
      const u=smooth((frame.elapsed-at)/900)
      pose.butterfly={...butterfly,y:y+(56-.17*x-y)*u,open:open*(1-u),
        rest:rest+(1-rest)*u,alpha:1-u*u}
    } else butterfly=undefined
    // Keep the last perch while the cat turns back towards the house.
    // A resumed watch or a still scene must never replay an old take-off.
    if(pose.gull && frame.motion) gull={...pose.gull,at:frame.elapsed}
    else if(gull && frame.motion && pose.room==='coast' && !frame.wildlife.pierGull &&
      frame.elapsed>=gull.at && frame.elapsed-gull.at<1400) {
      const age=(frame.elapsed-gull.at)/1000
      const u=smooth(age/1.4)
      const {drift}=birdWind(frame)
      pose.gull={x:gull.x-(45-8*drift)*u,y:gull.y-32*u-5*Math.sin(Math.PI*u),
        flight:gull.flight+(1-gull.flight)*u,age:8+age,landing:false}
      pose.lookBack=Math.sin(Math.PI*u)
      if(pose.action==='sleep') pose.action='sit'
    } else gull=undefined
    return pose
  }
  function draw(frame,world,keeper,visit,journal,woven,feeder,state) {
    if(keeper.feeding) gull=undefined
    const route=(place,spot)=>path(place,world,spot,quiltX)
    if(last!==visit) {
      if(journey===null && visit.from===last.place && visit.since>=last.since) {
        const from=diversion??route(last.from,source??local)
        const elapsed=(visit.since-last.since)/1000
        diversion=travel(from,route(last.place,local),elapsed,world,true).path
      } else if(previous && visit.from===last.place && ['dock','meadow','pier'].includes(last.place)
        && previous.room===last.room && previous.action!=='jump') {
        // Start from the actual boards or stone, including a shift towards shelter.
        diversion=route(last.place,local)
        diversion[diversion.length-1]={...diversion.at(-1),x:previous.x,y:previous.y}
      } else diversion=undefined
      rest={}
      shift=undefined
      source=local
      last=visit
      journey=!visit.from || visit.from===visit.place || !frame.motion?0:null
    }
    const {place}=visit
    if(!local || place==='study') {
      local=localCat(frame,world.roomLayout,woven,{occupied:keeper.indoor?.room==='study',quiet:true})
    }
    if(place==='quilt') {
      // Leave space for the reader's elbows and the moving back of the rocker.
      const reader=keeper.indoor
      const target=!reader?.bedside?49:reader.key==='lamplight'?66:24
      if(!shift || !frame.motion) shift={from:target,target,since:frame.elapsed}
      if(shift.target!==target) shift={from:quiltX,target,since:frame.elapsed}
      quiltX=shift.from+(target-shift.from)*smooth((frame.elapsed-shift.since)/950)
    }
    const dest=route(place,local)
    const t=(frame.elapsed-visit.since)/1000
    // Slide over during the jump so the cat lands on the seat, clear of the keeper.
    const makeRoom=keeper.x===world.layout.benchX?8:0
    if(!frame.motion) journey=0
    if(journey===null) {
      const segment=travel(diversion??route(visit.from,source??local),dest,t,world)
      if(segment.pose) {
        if(segment.bench) segment.pose.makeRoom=Math.round(makeRoom*smooth(segment.bench))
        return shelter(segment.pose,frame)
      }
      journey=t-segment.t
    }
    const cat=dest.at(-1)
    if(place==='bench') cat.makeRoom=makeRoom
    if(shift && Math.abs(shift.target-quiltX)>.1)
      return {...cat,place,action:'walk',dir:shift.target>quiltX?1:-1}
    if(place==='clue') {
      if(journal.map===undefined) Object.assign(cat,{action:'gaze',dir:1,focus:1})
      else if(journal.shore!==undefined) Object.assign(cat,{action:'sit',dir:1})
      return {...cat,place}
    }
    const pose=place==='study'?cat:play({...cat,place,from:visit.from},t-journey,world,keeper,frame,rest,state)
    const watching=place==='feeder' || (feeder && frame.date.season===3 && ['sill','window'].includes(pose.place))
    if(watching && !pose.window && !['walk','jump','sleep'].includes(pose.action)) {
      const u=frame.wildlife.feeder
      if(u!=null) {
        const x=birdX(u,frame)
        return {...pose,action:'gaze',dir:x>0?1:-1,focus:.25+.45*clamp((x+18)/24)}
      }
      if(place==='feeder') return {...pose,action:frame.sky.daylight ? 'sit' : 'sleep',dir:-1}
    }
    return shelter(pose,frame)
  }

  // Keep the itinerary, invitations and discoveries on their original clock.
  // Use the ordinary path planner for the detour and for the walk back.
  let scheduled,visible,thunder,startled=-Infinity
  return (frame,world,keeper,visit,journal,woven,feeder,state={})=>{
    const {elapsed,storm=0,thunderstorm=0}=frame
    const gale=Math.max(storm,thunderstorm)
    const hide=visit.place==='bees'?gale>.35:visit.place==='camp' && gale>.65
    const place=hide?'door':visit.place
    if(scheduled!==visit || visible.place!==place) {
      const redirect=scheduled===visit
      const leaving=scheduled && visit.from===scheduled.place
      const from=redirect || leaving?visible.place:visit.from
      visible=redirect || hide || from!==visit.from ?
        {place,from,since:redirect?elapsed:visit.since,room:hide?'coast':visit.room} : visit
      scheduled=visit
    }
    const pose=draw(frame,world,keeper,visible,journal,woven,feeder,state)
    previous=pose
    if(pose.room==='coast' || pose.room==='bay') {
      const {daylight,direct=1,moonlight=0}=frame.sky
      const light=daylight*(.55+.45*direct)+.52*moonlight*direct+(frame.flash??0)
      const warm=pose.place==='camp'?.65:0
      pose.shade=clamp(1-Math.max(warm,light))*(pose.room==='bay'?.45:.74)
      pose.mist=frame.fog??0
    }
    // The local study cat already reacts to the same delayed thunder event.
    if(frame.thunder!=null && frame.thunder!==thunder) {
      thunder=frame.thunder
      if(frame.motion && place!=='study') startled=elapsed
    }
    const reaction=(elapsed-startled)/2400
    if(frame.motion && reaction>=0 && reaction<1 && !['study','sleep','clue'].includes(place)
      && !['walk','jump'].includes(pose.action) && !pose.roll) {
      pose.action='startle'
      pose.focus=reaction
      pose.paw=false
      pose.tucked=false
      pose.gaze=-2
    }
    return pose
  }
}
