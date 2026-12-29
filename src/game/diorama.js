const minute=60000

// Only the options travel with a watch. A reload always shows the controls.
export function dioramaOptions(value) {
  return {
    delay:[1,3,5,10].includes(value?.delay)?value.delay:3,
    tempo:['quiet','calm','lively'].includes(value?.tempo)?value.tempo:'calm',
    camera:['stay','rare','follow'].includes(value?.camera)?value.camera:'stay',
    weather:['soft','natural','strong'].includes(value?.weather)?value.weather:'strong',
    introduced:value?.introduced===true,
  }
}

export function keeperRoom(state,scene) {
  if(state.sleepSince!=null) return 'bedroom'
  if(state.task==='light' && state.journal?.light!==undefined) return 'lantern'
  if(state.task) return state.boatFishing?'bay':'coast'
  return scene?.room ?? 'coast'
}

// Only consider the current destination. A long step cannot queue cuts,
// and moving the camera by hand restarts the full minimum viewing time.
export function watchCamera(mode,initial,now,keeper,hasBay=()=>false,hasCliffs=()=>false,hasChartroom=()=>false,hasLantern=()=>false) {
  let room=initial, since=now, destination=keeper, arrived=now
  function move(next,time) {
    room=next
    since=time
    return room
  }
  function manual(direction,time) {
    const rooms=hasBay()?['coast','bay','study','bedroom']:['coast','study','bedroom']
    if(hasCliffs()) rooms.push('cliffs')
    if(hasChartroom()) rooms.push('chartroom')
    if(hasLantern()) rooms.push('lantern')
    return move(rooms[(rooms.indexOf(room)+direction+rooms.length)%rooms.length],time)
  }
  function step(time,target) {
    if(target!==destination) {
      destination=target
      arrived=time
    }
    if(mode==='rare' && time-since>=8*minute) {
      if(target!==room && time-arrived>=30000) return move(target,time)
      return manual(1,time)
    }
    if(mode==='follow' && target!==room && time-since>=5*minute && time-arrived>=30000)
      return move(target,time)
    return room
  }
  return {manual,step}
}

// Change visible precipitation and haze without touching weatherAt,
// eligibility, ambient sound, the snowpack or the rate of island time.
export function weatherPicture(frame,level) {
  if(level!=='soft' && level!=='natural') return frame
  const factor=level==='soft'?.46:.76
  const {rain,snow,drifting,fog,flash,lowFog}=frame
  return {...frame,rain:rain*factor,snow:snow*factor,drifting:drifting*factor,
    fog:fog*factor,lowFog:lowFog*factor,flash:flash*factor}
}

// Shorten the quiet intervals, never the hand movement itself.
export function gestureAge(t,tempo,indoors) {
  if(tempo==='lively') {
    const phase=t%93
    return phase<27?phase:phase<67?phase-27:phase-67
  }
  if(indoors) {
    const phase=t%141
    return phase<34?phase:phase<92?phase-34:phase-92
  }
  const phase=t%119
  return phase<29?phase:phase<80?phase-29:phase-80
}
