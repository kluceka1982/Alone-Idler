import { buildingPlot } from '../game/construction.js'
import { tasks } from '../game/rules.js'
import { coastLayout } from './anchors.js'
import { phase } from './construction.js'
import { plantWind } from './wind.js'
import { drawPierFront, drawShore, landingView, revealEdge } from './shore.js'
import { drawCamp } from './campfire.js'
import { disc, landscape } from './coast.js'
import { headlands, offshoreRocks } from './headlands.js'
import { coastalLight, coastalSky } from './panorama.js'
import { baskingSeal, nightStars } from './seasons.js'
import { fineBuildings, fineTerrain, island, islandShadows } from './island.js'
import { facadeLight, houseShade } from './buildings.js'
import { beaconHalo, houseShadeAlpha, lensFlare, surfaceLight } from './lighting.js'
import { drawKeeper, drawWoodcutter, keeperPose } from './keeper.js'
import { animate, beam, createWaves, landingLight, pierPiles } from './motion.js'
import { createRain, createSnow, drawRainSplashes, precipitationLayer } from './particles.js'
import { quarterGrid, surface, weatherGrid, weatherSurface } from './pixels.js'
import { bayFog, cloudLayers, cloudOpacity, clouds, coverOpacity, skyView, drift, maskSea,
  horizonVeil, mist, mist4, overcastDay, overcastNight, pierFog, positionMist } from './weather.js'
import { shelfOffset, stormShelf } from './squall.js'

// The watch stands still on the menu. Keep the two static washes either
// side of the twinkling stars so they still sit behind the moon and clouds.
function paintSky(world, frame, fine) {
  const { w, h, horizon } = world
  const { sky, date, tintAlpha } = frame
  const p = landscape(w,h,horizon,false,fine)
  const { ctx } = p
  const twilight = Math.max(0,1-Math.abs(Math.abs(date.hours-12)-7-date.extension)/2.8)
  p.rect(p.gradient(0,horizon,[
    [0,'#090d2d88'],[.46,'#29437e69'],[.78,'#6d559250'],[1,'#e6987750'],
  ]),0,0,w,horizon)
  ctx.globalAlpha = twilight
  p.rect(p.gradient(0,horizon,[
    [0,'#34205b00'],[.45,'#50468d11'],[.74,'#b7659166'],[.91,'#ff8b6bd9'],[1,'#ffcf88'],
  ]),0,0,w,horizon)
  if (sky.daylight) {
    ctx.globalAlpha = sky.daylight
    ctx.drawImage(landscape(w,h,horizon,true,fine).canvas,0,0,w,h)
  }
  const veil=sky.stars?(fine?weatherSurface:surface)(w,horizon):p
  const g=veil.ctx
  g.globalAlpha = tintAlpha
  veil.rect('#0c1a32',0,0,w,h)
  const sun = sky.sunAlpha > 0
  g.globalAlpha = (sun ? sky.sunAlpha : sky.moonAlpha)*sky.direct
  const orb = disc(!sun,date.phase,fine ? weatherSurface(68,68) : undefined)
  const scale=fine?4:1
  g.drawImage(orb.canvas,(sun?Math.round(w*sky.sunX*scale)/scale:sky.moonX)-34,(sun?sky.sunY:sky.moonY)-34,68,68)
  const cover=coverOpacity(frame)
  g.globalAlpha=cover.grey
  veil.rect(veil.gradient(0,horizon,overcastDay),0,0,w,horizon)
  g.globalAlpha=cover.dark
  veil.rect(veil.gradient(0,horizon,overcastNight),0,0,w,horizon)
  return (target,current)=>{
    target.ctx.drawImage(p.canvas,0,0,w,h)
    if(veil===p) return
    nightStars(target,world,current)
    target.ctx.drawImage(veil.canvas,0,0,w,horizon)
  }
}

// Cache the expensive terrain, winter coats and buildings at native resolution.
function paintIsland(layout, frame, state, fine) {
  const { season } = frame.date
  const { pier } = state.levels
  const lit = state.light > 0, building = buildingPlot(state)
  const terrain = fine ? fineTerrain(layout,pier,season) : island(layout,lit,pier,state.plot,building,season,frame.roomLights)
  const walls = fine ? fineBuildings(layout,lit,state.plot,building,season,frame.roomLights) : terrain
  terrain.settle?.(frame)
  if (fine) walls.settle?.(frame)
  terrain.trees.sway(plantWind(frame))
  const shore = (fine ? weatherSurface : surface)(layout.width,layout.height)
  const scale = fine ? 4 : 1
  const land=terrain.land
  const ground=surface(land.canvas.width,land.canvas.height)
  islandShadows(land.canvas,ground,terrain.bounds??layout,scale)(frame)
  function layer({canvas,x=-layout.originX,y=-layout.originY},left=x) {
    shore.ctx.drawImage(canvas,layout.originX+left,layout.originY+y,canvas.width/scale,canvas.height/scale)
  }
  layer(terrain.trees.pixels,-48)
  layer({...ground,x:land.x,y:land.y})
  layer(walls.house)
  const shade=walls.shade??houseShade(walls.house,layout,state.plot,1,frame.roomLights)
  shore.ctx.globalAlpha=houseShadeAlpha(frame)
  layer({...shade,x:walls.house.x,y:walls.house.y})
  shore.ctx.globalAlpha=1
  layer(walls.glass)
  layer(terrain.front)
  if(fine) {
    const levels=surfaceLight(frame)
    const overlay=surface(shore.canvas.width,shore.canvas.height)
    overlay.ctx.translate(layout.originX*4,layout.originY*4)
    const brush=quarterGrid(overlay)
    facadeLight(brush,layout,frame,levels,walls.house.garden)
    overlay.ctx.globalAlpha=1
    landingLight(brush,layout,frame,levels,pier,terrain.front)
    layer(overlay)
  }
  return {shore:shore.canvas,front:terrain.front,cover:walls.settle?.cover}
}

function drawBeam(p, ray, { light, lampX, lampY }) {
  const { ctx } = p
  const power = light.power*light.exposure
  ctx.save()
  ctx.translate(lampX+light.startX,lampY+light.startY)
  ctx.rotate(light.rotation)
  ctx.globalAlpha = power*(.91+.09*light.dz-.48*light.facing)
  ctx.drawImage(ray,0,-light.diameter/2,light.length,light.diameter)
  ctx.restore()
}

function drawGlow(p, { light, lampX, lampY }) {
  const { ctx } = p
  ctx.globalAlpha = beaconHalo(light)
  p.glow(lampX,lampY,54+24*light.facing,'#ffae4177')
  p.glow(lampX,lampY,23,'#ffe693e6')
  p.glow(lampX,lampY,10,'#fffcd6')
  if(p.fine) lensFlare(p.fine,lampX,lampY,21*(.7+.45*light.power+.85*light.facing))
  ctx.globalAlpha = 1
}

export function startCoast(canvas, resolution, state, scene) {
  const { clientWidth:width, clientHeight:height } = canvas
  if (!width || !height) return
  const portrait = width <= height
  // Keep the keeper on the extended pier clear of the menu in landscape.
  const scale = portrait ? Math.min(width/310,height/570) : Math.min(width/536,height/324)
  const w = Math.ceil(width/scale), h = Math.ceil(height/scale)
  const x = Math.round(portrait ? w*.66 : Math.max(w*.75,w*.402+215))
  const y = Math.round(h*(portrait ? .44 : .56))
  const layout = coastLayout(w,h,y,state.levels.pier,x)
  layout.landingSteps=phase(state,'landing')>=3
  const world = { w,h,x,y,horizon:y,layout,waves:createWaves(w,h-y,x) }
  // Only the animation clock moves. No ticking, offline gains or discoveries.
  const watch = { ...state, motion:true, lightning:false, autoLeisure:false }
  const first = coastalLight(skyView(scene.step(0,world,watch),world,resolution),world)
  layout.fixtureLights=first.fixtureLights
  if (first.rain) world.rain = createRain(world)
  if (first.snow) world.flakes = createSnow(world)
  const fine = resolution === 4
  const p = surface(w*resolution,h*resolution,canvas)
  if (fine) weatherGrid(p)
  const { ctx } = p
  const drawSky = paintSky(world,coastalSky(first),fine)
  const banks=cloudLayers().map((bank,i)=>{
    const h=Math.round(y*bank.depth)
    return {...clouds(w,h,bank,fine),height:h,opacity:cloudOpacity(first,i),speed:bank.speed,top:Math.round(y*bank.altitude-h/2)}
  })
  const electric=first.thunderstorm>0
  const shelf=(first.storm || electric) && stormShelf(w,y,electric,fine)
  const coast=headlands(w,state.journal?.coast!==undefined,resolution)
  const rocks={canvas:offshoreRocks(w,resolution).canvas,x:0,y}
  const mistLayer=fine?mist4:mist
  const far=mistLayer(w,false),near=mistLayer(w,true)
  const {shore,front,cover} = paintIsland(layout,first,state,fine)
  const sea = (fine ? weatherSurface : surface)(w,h)
  // Keep the buildings in the reflection, without baking the moving
  // foreground into the island that is shown above the waterline.
  const reflection=(fine?weatherSurface:surface)(layout.width,layout.originY+layout.waterline+first.date.drop)
  reflection.ctx.drawImage(shore,0,0,layout.width,layout.height)
  reflection.ctx.save()
  reflection.ctx.translate(layout.originX,layout.originY)
  pierPiles(reflection,layout,first.date.drop)
  reflection.ctx.restore()
  if(state.store || Object.keys(state.built).length || Object.keys(state.jobs).length) {
    drawShore(sea,world,state,first,first,front,[],state.plot===1)
    revealEdge(sea,world,front.rail,cover)
    drawPierFront(sea,world,state,front.moorings,cover)
    reflection.ctx.drawImage(sea.canvas,-first.landX,-first.landY,w,h)
  }
  const mirror=reflection.canvas
  const ray = state.light ? beam(resolution).canvas : null
  return delta => {
    const frame = skyView(scene.step(delta,world,watch),world,resolution)
    frame.particleStep = 2
    const { time, driftTime } = frame
    drawSky(p,frame)
    for (const bank of banks) {
      const left=drift(driftTime,bank.speed,w,frame.shift.x*bank.speed*.12,resolution)-w
      ctx.globalAlpha=bank.opacity.dusk
      if(ctx.globalAlpha) ctx.drawImage(bank.dusk.canvas,left,bank.top,2*w,bank.height)
      ctx.globalAlpha=bank.opacity.day
      if(ctx.globalAlpha) ctx.drawImage(bank.day.canvas,left,bank.top,2*w,bank.height)
    }
    if(shelf) {
      ctx.globalAlpha=electric?first.thunderstorm*.77:first.storm*.67
      ctx.drawImage(shelf.canvas,shelfOffset(driftTime,w,electric,resolution),0,2*w,y)
    }
    const opacity=positionMist(frame,w,y,far,near,resolution)
    ctx.globalAlpha=opacity.coast
    ctx.drawImage(coast.canvas,0,y-50,w,56)
    if(opacity.veil) {
      ctx.globalAlpha=opacity.veil
      horizonVeil(p,w,h,y)
    }
    ctx.globalAlpha=far.alpha
    ctx.drawImage(far.canvas,far.x,far.y,2*w,48)
    ctx.globalAlpha=opacity.rocks
    ctx.drawImage(rocks.canvas,rocks.x,rocks.y,w,56)
    ctx.globalAlpha=near.alpha
    ctx.drawImage(near.canvas,near.x,near.y,2*w,48)
    ctx.globalAlpha=1
    const landing=landingView(sea,state,layout,frame,front)
    animate(sea,world,mirror,coastalSky(frame),landing)
    drawRainSplashes(sea,world,frame)
    maskSea(sea,world,{cliffs:coast,rocks})
    baskingSeal(sea,world,frame)
    bayFog(sea,world,frame)
    precipitationLayer(sea,world,frame,0)
    precipitationLayer(sea,world,frame,1)
    ctx.drawImage(sea.canvas,0,0,w,h)
    if (ray && frame.light.dz < 0) drawBeam(p,ray,frame)
    ctx.drawImage(shore,frame.landX,frame.landY,layout.width,layout.height)
    // The sea is already on screen. Reuse its transparent buffer for the
    // same foreground cutouts as the running game.
    sea.ctx.clearRect(0,0,w,h)
    drawShore(sea,world,state,frame,frame,front,[],state.plot===1)
    pierFog(sea,world,frame)
    if (state.campfire) drawCamp(sea,world,frame)
    if (watch.task) watch.progress = (watch.progress+delta) % (tasks[watch.task].seconds*1000)
    const pose = keeperPose(watch,layout,time,null,frame.fire,null,frame)
    if (pose.task==='wood') {
      sea.ctx.save()
      sea.ctx.translate(x+pose.x,y+pose.y)
      drawWoodcutter(sea,pose,frame)
      sea.ctx.restore()
    } else drawKeeper(sea,world,frame,pose)
    revealEdge(sea,world,front.rail,cover)
    drawPierFront(sea,world,state,front.moorings,cover,landing)
    ctx.drawImage(sea.canvas,0,0,w,h)
    if (ray) {
      if (frame.light.dz >= 0) drawBeam(p,ray,frame)
      drawGlow(p,frame)
    }
    precipitationLayer(p,world,frame,2)
  }
}
