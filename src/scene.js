import { arborRoute, cottageWindows, door, signalLayout, windowScale } from './art/anchors.js'
import { windowTide } from './art/headlands.js'
import { buildingPlot, crafting } from './game/construction.js'
import { phase, woodShelter } from './art/construction.js'
import { terraceDiscoveries } from './art/terrace.js'
import { bayLayout, drawBay, shelteredWater } from './art/bay.js'
import { drawShore, drawPierFront, landingView, revealEdge } from './art/shore.js'
import { chartLayout, drawChartroom } from './art/chartroom.js'
import { drawLantern } from './art/lantern.js'
import { headlandScale, lanternCamera, windows } from './art/lanternCamera.js'
import { coastalLight, coastalSky, drawPanorama, easternSighting, panoramaSky, panoramaWeather } from './art/panorama.js'
import { cliffStars, drawCliffs } from './art/cliffs.js'
import { plantWind } from './art/wind.js'
import { secondCupVisible, signals } from './game/watch.js'
import { calendar } from './game/calendar.js'
import { stoveDream } from './game/collections.js'
import { available, nextStep } from './game/chapters.js'
import { discoveryGlints, strand } from './art/discoveries.js'
import { shipping } from './art/shipping.js'
import { roomLayout } from './art/study.js'
import { createInterior } from './art/interior.js'
import { bedroomLayout, createBedroom } from './art/bedroom.js'
import { createIslandCat } from './art/catPaths.js'
import { accompany } from './art/companions.js'
import { drawCoastCat } from './art/cat.js'
import { drawVisit, gullKeeper, gullLayer, gullVisit } from './art/gullFlight.js'
import { flock } from './art/gullPlumage.js'
import { createButterflyFlight } from './art/butterflyFlight.js'
import { drawButterflies } from './art/butterfly.js'
import { createTracks } from './art/snowfall.js'
import { createTraces } from './art/traces.js'
import { cliffsOpen } from './game/cliffs.js'
import { Application, UPDATE_PRIORITY } from 'pixi.js'
import { clearBehind, detailSurface, landscapeBuffer, surface, weatherSurface } from './art/pixels.js'
import { landscape, disc } from './art/coast.js'
import { fineBuildings, fineTerrain, island, islandShadows } from './art/island.js'
import { lightOn, activeLights, lightPattern, towerKeys, pathKeys } from './game/lights.js'
import { darkWindows, glazing, houseShade, facadeLight } from './art/buildings.js'
import { glazing4 } from './art/buildings4.js'
import { beaconHalo, houseShadeAlpha, lensFlare, surfaceLight, windowSky } from './art/lighting.js'
import { atmosphere, bayFog, maskSea, pierFog, skyView } from './art/weather.js'
import { skyWash, weatherBuffer, weatherLayer } from './art/weatherLayer.js'
import { crossesHeadland, drawWonder } from './art/wonders.js'
import { baskingSeal, driftLeaves, driftwood, floatingLeaves, nightStars, seasonalLight } from './art/seasons.js'
import { createFireflyFlight } from './art/fireflyFlight.js'
import { drawFireflies } from './art/fireflies.js'
import { createParticleStep, createRain, createSnow, drawRainSplashes, precipitationLayer } from './art/particles.js'
import { drawHammock, drawKeeper, drawWoodcutter, keeperPose } from './art/keeper.js'
import { drawCamp } from './art/campfire.js'
import { beam, createWaves, animate, drawSignals, landingLight, pierPiles, signalReflection } from './art/motion.js'
import { createSceneFrame, viewport } from './sceneFrame.js'
import { createLayers } from './layers.js'
import { weatherPicture } from './game/diorama.js'
import { requestedSight } from './game/wonders.js'

// Outside the main shore, let the object lead to the same question or
// action as the diary. Keep the centre of existing controls available.
function chapterSpot(state,room,world,spots) {
  const step=nextStep(state)
  if(!step || step.activity) return
  const place=step.room ?? (step.inside?'study':step.bay?'bay':step.cliffs?'cliffs':'coast')
  if(place!==room || !available(state,step)) return
  const {key}=step
  function mark(title,x,y,width=24,height=22) {
    spots.set(key,{title,x,y,width,height,glintX:x,glintY:y})
  }
  if(room==='bay') {
    const {x,y}=bayLayout(world)
    return mark('Bootshaus',x,y-22,38,31)
  }
  if(room==='cliffs') {
    if(key==='starChart' || key==='autumnInk') return mark('Sternwarte',Math.round(.78*world.w),world.horizon,44,40)
    if(key==='mistShip') return mark('Blick in den Nebel',world.w*.55,world.horizon-7,44,32)
    return mark('Nebelglocke',Math.round(.33*world.w),world.horizon+34,30,34)
  }
  if(room==='chartroom') {
    const {table}=chartLayout(world)
    return mark('Seekarte',table.x-40,table.y,46,32)
  }
  const {stove,floor,book,desk,chart,scope,pane,right,lamp,second,tea,narrow}=world.roomLayout
  switch(key) {
    case 'dream': return mark('Traum am Ofen',stove-12,floor-49)
    case 'scope': return mark('Messingring',scope+17,pane.bottom-6,17,18)
    case 'echo': return mark('Weiße Muschel',right-24,desk-4)
    case 'coast': return mark('Alte Seekarte',chart.x+10,chart.y+15)
    case 'springInk': return mark('Gepresste Blüte',chart.x+7,chart.y+8)
    case 'thirdLight': return mark('Öllampe',lamp,desk-22)
    case 'twoCups': return mark('Frühstück am Fenster',second,desk-10)
    case 'oldBooks': return mark('Jahrgänge',narrow?book-20:tea+20,desk-8)
    default: return mark('Blätter auf dem Schreibtisch',book+21,desk-8)
  }
}

export async function createScene(canvas, state, controls, audio, observe, leisure, diorama) {
  const app = new Application()
  await app.init({ canvas, preference: 'canvas', antialias: false, background: '#121a39' })
  app.ticker.maxFPS = 24
  let world, beacon, water, tint, night, stars, daylight, lastAppearance
  let background
  let sunDisc, moonDisc, updateWeather, updateGround
  let cutting, shelter
  let particles, showIsland, mirror, terrainCache
  const weatherCache={}
  const fireflies = createFireflyFlight()
  const butterflies = createButterflyFlight()
  const frame = createSceneFrame()
  const discoveries = new Map()
  const particleStep = createParticleStep()
  document.addEventListener('visibilitychange',()=>particleStep(0))
  const stepCat = createIslandCat(calendar(state.elapsed).day)
  const stepTracks = createTracks()
  const traces = createTraces()
  let lastOutside,wetBoots
  let room, inside, chartroom, bearings, windowSpan, bedroom, upstairs, bay, cliffs, lantern, panorama, towerView
  const { camera } = frame
  const { layer, lightLayer, placeBeam, clear, showRoom, windowWeather, inSight } = createLayers(app.stage)
  const game = canvas.parentElement
  game.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !state.motion || state.parallax === false || event.buttons || event.target !== canvas) return
    const bounds = canvas.getBoundingClientRect()
    camera.point((event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height)
  })
  game.addEventListener('pointerleave',camera.center)
  window.addEventListener('blur',camera.center)

  function rebuild() {
    const width=canvas.clientWidth, height=canvas.clientHeight
    const view = viewport(width,height,state.levels.pier)
    if (!view) return
    const { w,h,horizon: y } = view
    const date=calendar(state.elapsed)
    world = { ...view, roomLayout: roomLayout(w,h), bedLayout:bedroomLayout(w,h),
      waves: createWaves(w,h-y,view.layout.centre), panoramaWaves:{} }
    if(date.season===3) world.flakes=createSnow({w,h,y})
    else world.rain=createRain({w,h,y})
    app.renderer.resize(w,h)
    clear()
    if(background?.w!==w || background.h!==h) background={w,h}
    function skyLayer(day) {
      const select=weatherLayer(p=>layer('sky',p),landscape(w,h,y,day),
        ()=>background[day]??=landscape(w,h,y,day,true))
      return (fine,seed)=>{
        const {pixels,sprite}=select(fine)
        if(pixels.seaSeed!==seed) {
          landscape(w,h,y,day,fine,seed,pixels)
          sprite.texture.source.update()
        }
        return sprite
      }
    }
    night=skyLayer(false)
    daylight=skyLayer(true)
    stars=weatherBuffer(layer,'sky',w,y)
    moonDisc=weatherBuffer(layer,'sky',68,68,view.moonX,view.moonY)
    sunDisc=weatherBuffer(layer,'sky',68,68)
    updateWeather = atmosphere((...args) => layer('weather',...args),view,state.journal?.coast!==undefined,date.season,weatherCache)
    tint=skyWash(p=>layer('weather',p),w,h,(p,width)=>{
      p.rect(p.gradient(0,y,[[0,'#07152288'],[0.6,'#162a4299'],[0.92,'#30445bde'],[1,'#162941aa']]),0,0,width,h)
    })
    water=weatherBuffer(layer,'water',w,h)
    const { layout } = view
    const lit=state.light>0, building=buildingPlot(state), {plot}=state, {pier}=state.levels
    layout.landingSteps=phase(state,'landing')>=3
    layout.fixtureLights=activeLights(state)
    const terrainKey=[w,h,layout.end,layout.landingSteps,date.season,lightPattern(layout.fixtureLights,pathKeys)].join()
    if(terrainCache?.key!==terrainKey) terrainCache=null
    shelter=woodShelter(layer,layout)
    cutting=weatherBuffer(layer,'woodcutter',40,36)
    function mount({house,glass,shade,scale,settle},terrain) {
      const {land,front,trees}=terrain
      const forest=layer('forest',trees.pixels)
      const shore=surface(land.canvas.width,land.canvas.height)
      const shadows=islandShadows(land.canvas,shore,terrain.bounds??layout,scale)
      const ground=layer('island',shore)
      const landing=layer('landing',front)
      const walls=layer('house',house)
      const shadow=layer('house',shade)
      const chamber=layer('gallery',glass)
      // Fade just the panes, without rebuilding the island on each switch.
      const panes=Object.keys(darkWindows).map(room=>{
        const pixels=detailSurface(-140,-22,124,44,scale)
        pixels.ctx.translate(140*scale,22*scale)
        pixels.ctx.save()
        if(layout.compact) pixels.ctx.scale(.78,1)
        const draw=scale===4?glazing4:glazing
        for(const [x,key] of cottageWindows) if(key===room) draw(pixels,x*scale)
        pixels.ctx.restore()
        if(house.garden) clearBehind(pixels,house.garden,scale)
        return {room,pixels,sprite:layer('house',pixels)}
      })
      const sprites=[forest,ground,landing,walls,shadow,chamber,...panes.map(p=>p.sprite)]
      for(const sprite of sprites) sprite.scale.set(1/scale)
      function place(sprite,pixels,{x,y}) {
        sprite.position.set(x+(pixels.x??-layout.originX),y+(pixels.y??-layout.originY))
      }
      function position(current) {
        forest.position.set(current.x-48,current.landY)
        place(ground,land,current)
        place(landing,front,current)
        place(walls,house,current)
        place(shadow,house,current)
        for(const pane of panes) {
          place(pane.sprite,pane.pixels,current)
          pane.sprite.alpha=current.wicks[pane.room].brightness
        }
        place(chamber,glass,current)
        shadow.alpha=houseShadeAlpha(current)
      }
      function update(current) {
        const wallsChanged=settle?.(current)
        const changed=terrain.settle?.(current)
        if(trees.sway(plantWind(current))) forest.texture.source.update()
        const shaded=shadows(current,changed || switched)
        if(shaded) ground.texture.source.update()
        if(wallsChanged || (scale===1 && date.season===3 && changed)) {
          walls.texture.source.update()
          chamber.texture.source.update()
        }
        if(changed) landing.texture.source.update()
        return wallsChanged || shaded
      }
      // Reuse the shaded terrain and the two light layers. Reserve space
      // for all six exposed rows of timber at low water.
      const reflection=(scale===4?weatherSurface:surface)(layout.width,layout.originY+layout.waterline+6)
      function reflect(drop,windows,planks) {
        const {ctx,canvas:target}=reflection
        ctx.clearRect(0,0,target.width/scale,target.height/scale)
        ctx.save()
        ctx.translate(layout.originX,layout.originY)
        function paint({canvas},position) {
          ctx.drawImage(canvas,position.x??-layout.originX,position.y??-layout.originY,
            canvas.width/scale,canvas.height/scale)
        }
        paint(shore,land)
        paint(house,house)
        ctx.globalAlpha=shadow.alpha
        paint(shade,house)
        for(const pane of panes) {
          ctx.globalAlpha=pane.sprite.alpha
          paint(pane.pixels,pane.pixels)
        }
        ctx.globalAlpha=1
        paint(glass,glass)
        if(windows) paint(windows,windows)
        paint(front,front)
        if(planks) paint(planks,planks)
        pierPiles(reflection,layout,drop)
        ctx.restore()
        return target
      }
      function maskFigures(ctx,mask=glass.rail) {
        const snow=mask===glass.rail?glass.snow:mask.snow
        const cover=settle?.cover ?? terrain.settle?.cover
        const {width,height}=mask.canvas
        const x=world.x+mask.x,y=world.y+mask.y
        ctx.save()
        if(mask.light) {
          ctx.globalCompositeOperation='source-atop'
          ctx.drawImage(mask.light.canvas,x,y,width/scale,height/scale)
        }
        ctx.globalCompositeOperation='destination-out'
        ctx.drawImage(mask.canvas,x,y,width/scale,height/scale)
        if(snow && cover) {
          ctx.globalAlpha=cover
          if(mask.snow) ctx.drawImage(snow.canvas,x,y,width/scale,height/scale)
          else ctx.drawImage(snow.canvas,(x-chamber.x)*scale,(y-chamber.y)*scale,width,height,
            x,y,width/scale,height/scale)
        }
        ctx.restore()
      }
      return {sprites,position,update,reflect,maskFigures,forestRail:land.rail,front,garden:house.garden,
        get cover(){return settle?.cover ?? terrain.settle?.cover}}
    }
    const facade=lightLayer('gallery',-138,-116,178,144)
    const landing=lightLayer('landing',layout.end-8,-10,154-layout.end,106)
    let original,fine,active,switched,lastDrop,lastFlash,lastStudy,lastBedroom
    showIsland=(scale,current)=>{
      // Only build the island that is actually requested. Keep each winter
      // coat with its own artwork so a hidden resolution never repaints.
      if(scale===4 && !fine) {
        terrainCache??={key:terrainKey,pixels:fineTerrain(layout,pier,date.season)}
        fine=mount(fineBuildings(layout,lit,plot,building,date.season,darkWindows),terrainCache.pixels)
      } else if(scale!==4 && !original) {
        const base=island(layout,lit,pier,plot,building,date.season,darkWindows)
        original=mount({house:base.house,glass:base.glass,shade:houseShade(base.house,layout,plot,1,darkWindows),scale:1},base)
      }
      const next=scale===4?fine:original
      next.position(current)
      if(next===active) return active
      if(original) for(const sprite of original.sprites) sprite.visible=next===original
      if(fine) for(const sprite of fine.sprites) sprite.visible=next===fine
      active=next
      switched=true
      return active
    }
    updateGround=current=>{
      if(inside && !switched && world.windowBounds?.bottom<current.y+layout.waterline) return
      const changed=active.update(current)
      const detailed=active===fine
      const levels=detailed && surfaceLight(current)
      const windows=facade(detailed,p=>facadeLight(p,layout,current,levels,active.garden),current.x,current.y)
      const planks=landing(detailed,p=>landingLight(p,layout,current,levels,state.levels.pier,active.front),current.x,current.y)
      const {study,bedroom}=current.wicks
      if(changed || switched || lastDrop!==current.date.drop || lastFlash!==current.flash ||
         lastStudy!==study.brightness || lastBedroom!==bedroom.brightness) {
        lastStudy=study.brightness
        lastBedroom=bedroom.brightness
        lastDrop=current.date.drop
        lastFlash=current.flash
        mirror=active.reflect(lastDrop,windows,planks)
      }
      switched=false
    }
    // The ray can change parent during a rotation. Keep each pair together
    // when switching resolution, regardless of which side is facing us.
    const beams=new Map()
    let activeBeam
    beacon=scale=>{
      if(!beams.has(scale)) {
        const ray=layer('farBeam',beam(scale))
        ray.anchor.set(0,.5)
        const halo=scale===4?weatherSurface(75,75):surface(75,75)
        halo.glow(37,37,37,'#ffbb3c70')
        halo.glow(37,37,12,'#fff78bb0')
        if(halo.fine) lensFlare(halo.fine,37.5,37.5,21)
        const glow=layer('halo',halo)
        glow.anchor.set(.5)
        beams.set(scale,{ray,glow})
      }
      const next=beams.get(scale)
      if(next!==activeBeam) {
        if(activeBeam) activeBeam.ray.visible=activeBeam.glow.visible=false
        next.ray.visible=next.glow.visible=true
        activeBeam=next
      }
      return next
    }
    particles=weatherBuffer(layer,'foreground',w,h)
    room = null
    bedroom = null
    inside = undefined
    lastAppearance = appearance()
  }

  const appearance = () => {
    const lights=activeLights(state)
    return [state.light>0,state.levels.pier>0,state.plot,buildingPlot(state),
      calendar(state.elapsed).season,state.journal?.coast,phase(state,'landing')>=3,
      lightPattern(lights,towerKeys),lightPattern(lights,pathKeys),
      state.plot===2 && lightOn(lights,'greenhouse')].join()
  }
  // Resizing the renderer clears the canvas. Wait until we can paint the
  // replacement in the same frame and coalesce intermediate layout changes.
  let resizePending = false
  const resize = new ResizeObserver(()=>{
    const width=canvas.clientWidth, height=canvas.clientHeight
    const next=viewport(width,height,state.levels.pier)
    resizePending=next && (next.w!==world?.w || next.h!==world?.h)
    if (resizePending && state.paused) app.start()
  })
  resize.observe(canvas)

  rebuild()
  function seaView(frame,direction) {
    const sea=panoramaSky(panoramaWeather(frame,direction),direction)
    sea.waves=world.panoramaWaves[direction]??=createWaves(world.w,world.h-world.horizon,
      world.layout.centre,direction,world.waves.crests)
    return sea
  }

  function drawWindowViews(front,sea,picture,resolution,sun,moon) {
    const {w,h,horizon,lanternHorizon}=world
    const c=front.ctx
    for(const pane of windows) {
      const {direction,left,span,skyLeft,skyRight}=pane
      const view=seaView(picture,direction)
      const {sky}=view
      const scale=Math.min(.38,span*1.7)
      c.save()
      c.translate(left*w,lanternHorizon)
      c.beginPath()
      c.rect((skyLeft-left)*w,-lanternHorizon,(skyRight-skyLeft)*w,lanternHorizon+40)
      c.clip()
      if(sky.stars) {
        // Compress positions with the window, keeping a visible point of light.
        // The circular disc is wider than the same patch of projected sky.
        sky.moonWidth=scale/span
        const paneStars={ctx:c,fine:front.fine,span,horizon,rect(color,x,y,a=1,b=1) {
          front.rect(color,x*span,(y-horizon)*.65,Math.max(.5,a*.55),Math.max(.5,b*.65))
        }}
        nightStars(paneStars,world,view)
      }
      for(const [sprite,alpha] of [[sun,sky.sunAlpha],[moon,sky.moonAlpha]]) {
        if(!alpha) continue
        const x=(sprite===sun?w*sky.sunX:sprite.x)*span,y=(sprite.y-horizon)*.65
        c.globalAlpha=alpha*sky.direct
        c.drawImage(sprite.texture.source.resource,x-34*scale,y-34*scale,68*scale,68*scale)
      }
      c.globalAlpha=1
      const weather=updateWeather(view,resolution,direction)
      windowWeather(c,world,pane,scale,weather.sight,view.wonder?.key,sky)
      c.beginPath()
      c.rect(0,-lanternHorizon,w*span,lanternHorizon+40)
      c.clip()
      // The room only needs a small strip of the animated sea below the sill.
      view.particleStep=Math.max(3,view.particleStep)
      animate(sea,world,null,view)
      const lights=direction==='west' && signals(state,true)
      // The pane compresses the water more than the arch. Keep the
      // bearing and its trail on the rock's axis in both projections.
      if(lights) signalReflection(sea,world,{x:bearings.x*scale*headlandScale/span},view)
      const foregroundWonder=crossesHeadland(view.wonder)
      if(!foregroundWonder) drawWonder(sea,world,view)
      if(weather.cliffs) {
        // The west pane compresses the sea more than the rocks. Cut it
        // out at the final pane resolution to keep both edges identical.
        const width=Math.ceil(w*span),top=Math.ceil(horizon*scale)
        const paneSea=front.paneSea=landscapeBuffer(front.paneSea,width,top+40,front.fine)
        const g=paneSea.ctx
        g.save()
        g.translate(0,top)
        g.drawImage(sea.canvas,0,-horizon*scale,w*span,h*scale)
        g.scale(scale*headlandScale,scale)
        g.translate(0,-horizon)
        maskSea(paneSea,world,weather)
        windowTide(paneSea,world,weather.rocks,view)
        g.restore()
        c.drawImage(paneSea.canvas,0,-top,width,top+40)
        sea.ctx.clearRect(0,0,w,h)
      }
      bayFog(sea,world,view)
      c.scale(span,scale)
      c.translate(0,-horizon)
      c.drawImage(sea.canvas,0,0,w,h)
      if(lights) {
        c.save()
        c.scale(scale*headlandScale/span,1)
        drawSignals(front,world,bearings,lights)
        c.restore()
      }
      if(foregroundWonder) drawWonder(front,world,view)
      drawPanorama(front,world,view,state,direction)
      c.restore()
    }
  }

  document.getElementById('pause-dialog').addEventListener('close',()=>app.start())
  let lastProbe=-Infinity
  app.ticker.add(ticker => {
    if (!world) return
    if (resizePending) {
      resizePending=false
      rebuild()
    }
    // Keep the last frame. A reload or a resize still needs one still image.
    if (state.paused) {
      app.stop()
      if (inside !== undefined) return
    }
    if (appearance() !== lastAppearance) rebuild()
    const current = frame.step(state.paused ? 0 : ticker.deltaMS,world,state)
    current.particleStep = current.sleeping ? 4 : particleStep(state.motion && ticker.started && !document.hidden ? ticker.elapsedMS : 0)
    const lighting=skyView(current,world,controls.detailScale)
    const { time, light, sky } = lighting
    world.x = current.x
    world.y = current.y
    if (lantern!==controls.lantern || panorama!==controls.panorama || chartroom!==controls.chartroom || inside !== controls.inside || upstairs !== controls.bedroom || bay!==controls.bay || cliffs!==controls.cliffs) {
      lantern=controls.lantern
      panorama=controls.panorama
      chartroom=controls.chartroom
      cliffs=controls.cliffs
      bay=controls.bay
      inside = controls.inside
      upstairs = controls.bedroom
      if (upstairs) bedroom ??= createBedroom(world,layer,lightLayer)
      else if (inside && !chartroom) {
        room ??= createInterior(world.roomLayout,layer,lightLayer)
      }
      const charts=chartroom && chartLayout(world)
      const pane=charts?charts.pane:upstairs ? bedroom.pane : inside ? room.layout.pane : null
      bearings=signalLayout(world,pane)
      windowSpan=pane && pane.width/windowScale(world,pane)
      if(inside) controls.arrange(charts || (upstairs?bedroom.layout:room.layout),world,bearings)
      showRoom(world,pane,upstairs,lantern || bay || cliffs || chartroom,lantern && !panorama)
      if(lantern && !panorama) {
        towerView=lanternCamera(world)
        controls.arrangeLantern(world,towerView)
      }
      delete world.towerCat
    }
    // Both resolutions share the same simulation, trajectories and camera.
    const resolution = controls.detailScale
    if(app.renderer.resolution!==resolution) app.renderer.resize(world.w,world.h,resolution)
    const {sprite:moon,pixels:moonPixels}=moonDisc(resolution===4)
    const {sprite:sun,pixels:sunPixels}=sunDisc(resolution===4)
    // At midnight repaint only the moon, including after a resolution switch.
    if(current.date.phase!==moonPixels.phase) {
      moonPixels.phase=current.date.phase
      disc(true,moonPixels.phase,moonPixels)
      moon.anchor.set(.5)
      moon.texture.source.update()
    }
    if(!sunPixels.drawn) {
      disc(false,0,sunPixels)
      sunPixels.drawn=true
      sun.anchor.set(.5)
      sun.texture.source.update()
    }
    const coast=coastalLight(lighting,world)
    const active=showIsland(resolution,coast)
    if(upstairs) bedroom.showDetail(resolution)
    else if(inside && !chartroom) room.showDetail(resolution)
    const {ray,glow}=beacon(resolution)
    glow.position.set(current.lampX,current.lampY)
    placeBeam(ray,light)
    ray.rotation = light.rotation
    ray.position.set(glow.x + light.startX, glow.y + light.startY)
    ray.width = light.length
    ray.height = light.diameter
    ray.alpha = light.power * light.exposure * (0.91 + 0.09*light.dz - 0.48*light.facing)
    glow.scale.set((0.7 + 0.45*light.power + 0.85*light.facing)/resolution)
    glow.alpha = beaconHalo(light)
    tint(resolution===4).alpha = current.tintAlpha
    const throughGlass=lantern && !panorama
    const direction=panorama?state.horizon.direction:null
    // The bay and the cliffs paint their own distant tower. The pier lamp
    // and the coast's full-size beam don't reach these foregrounds.
    const outside=bay || cliffs || chartroom ? {...lighting,openSea:true,light:{...light,power:0}} : lighting
    const picture=weatherPicture(outside,state.diorama?.weather)
    const interior=windowSpan ? {...picture,sky:windowSky(coast,windowSpan)} : picture
    const seaFrame=panorama?seaView(lighting,direction):coastalSky(outside)
    night(resolution===4,seaFrame.waves?.seed)
    daylight(resolution===4,seaFrame.waves?.seed).alpha = sky.daylight
    const field=stars(resolution===4)
    field.sprite.visible=!throughGlass && sky.stars>0
    if(field.sprite.visible) {
      field.pixels.ctx.clearRect(0,0,world.w,world.horizon)
      nightStars(field.pixels,world,seaFrame)
      if(cliffs) cliffStars(field.pixels,world,seaFrame)
      field.sprite.texture.source.update()
    }
    sun.position.set(Math.round(world.w*seaFrame.sky.sunX*resolution)/resolution,sky.sunY)
    moon.position.set(sky.moonX,sky.moonY)
    sun.alpha=throughGlass?0:seaFrame.sky.sunAlpha*sky.direct
    moon.alpha=throughGlass?0:seaFrame.sky.moonAlpha*sky.direct
    const weatherView=panorama?weatherPicture(seaFrame,state.diorama?.weather):picture
    const weather=throughGlass?null:updateWeather(weatherView,resolution,direction)
    updateGround(coast)
    const {pixels:sea,sprite:waterSprite}=water(resolution===4)
    const pose = keeperPose(state,world.layout,time,controls.feeding,current.fire,leisure.scene,current)
    const journal=state.journal??{}
    const pieces=state.workshop?.pieces
    const visit=leisure.cat.step(leisure.scene,current)
    const cat=stepCat(current,world,pose,visit,journal,pieces?.rug?.shown,pieces?.feeder?.shown,state)
    const roomCat=cat.room===controls.room?cat:null
    const birds=controls.room==='coast'?gullVisit(current,pose,roomCat,state):null
    // In the lantern room the floor projection decides whether she is
    // resting or still running after the beam. Wait for that pose below.
    const horn=!lantern && audio.ambience(current,pose,controls.room,roomCat?.action==='curl'?'sleep':roomCat?.action)
    discoveries.clear()
    if(controls.room!=='coast') {
      if(!diorama.active && !upstairs) chapterSpot(state,controls.room,world,discoveries)
      controls.positionDiscoveries(discoveries,world,controls.room)
    }
    if(lantern || bay || cliffs || chartroom) {
      world.skyInset = Math.ceil(controls.skyInset*world.h)
      if(!throughGlass) {
        animate(sea,world,null,seaFrame)
        if(bay && state.built.breakwater!==undefined) shelteredWater(sea,world,current)
        if(current.seasonal.heat) seasonalLight(sea,world,current)
        const arch=bay || cliffs || chartroom || panorama && direction==='west'
        const lights=arch && signals(state,!cliffs && !bay)
        const showWonder=bay || cliffs || panorama
        const foregroundWonder=showWonder && crossesHeadland(weatherView.wonder)
        drawRainSplashes(sea,world,weatherView)
        if(lights) signalReflection(sea,world,bearings,lighting)
        if(showWonder && !foregroundWonder) drawWonder(sea,world,weatherView)
        maskSea(sea,world,weather)
        if(arch) windowTide(sea,world,weather.rocks,weatherView)
        bayFog(sea,world,weatherView)
        precipitationLayer(sea,world,weatherView,0)
        if(bay || cliffs || chartroom) precipitationLayer(sea,world,picture,1)
        if(lights) drawSignals(sea,world,bearings,lights)
        if(foregroundWonder) drawWonder(sea,world,weatherView)
        waterSprite.texture.source.update()
      }
      const {pixels:front,sprite:foreground}=particles(resolution===4)
      front.ctx.clearRect(0,0,world.w,world.h)
      // Keep flights and the bell swing smooth between island clock ticks.
      const betweenTicks=(lantern || cliffs) && picture.motion && !state.paused ?
        Math.max(0,Math.min(100,Date.now()-state.savedAt)):0
      if(lantern) {
        let action
        const elapsed=picture.elapsed+betweenTicks
        const outlook={...(panorama?weatherView:picture),elapsed,eastShip:easternSighting(state,elapsed)}
        if(panorama) {
          drawPanorama(front,world,outlook,state)
          precipitationLayer(front,world,weatherView,1)
          precipitationLayer(front,world,weatherView,2)
        } else {
          drawWindowViews(front,sea,outlook,resolution,sun,moon)
          action=drawLantern(front,world,outlook,state,leisure.scene,roomCat,towerView)
        }
        audio.ambience(current,pose,controls.room,action)
        foreground.texture.source.update()
        return
      }
      if(chartroom) {
        drawChartroom(front,world,interior,state,controls.wallPage)
        discoveryGlints(front,discoveries,current)
        foreground.texture.source.update()
        return
      }
      // Only the distant tower receives the live beam. Keep the foreground
      // rain and the open sea clear of the main coast's full-size projection.
      const headland={...picture,light}
      if(cliffs) drawCliffs(front,world,coastalLight(headland,world),state,leisure.scene,controls.shipSince,audio.bellAge(current.elapsed+betweenTicks),betweenTicks)
      else drawBay(front,world,coastalLight(headland,world),state,leisure.scene,roomCat)
      precipitationLayer(front,world,picture,2)
      discoveryGlints(front,discoveries,current)
      foreground.texture.source.update()
      return
    }
    const landing=landingView(sea,state,world.layout,picture,active.front,leisure.scene)
    animate(sea,world,mirror,seaFrame,landing,birds?.distant??flock)
    if(birds && gullLayer(birds)==='sea') drawVisit(sea,world,current,pose,birds)
    floatingLeaves(sea,world,current)
    if(current.seasonal.heat) seasonalLight(sea,world,current)
    drawRainSplashes(sea,world,picture)
    const lights=signals(state,inside)
    if(lights) signalReflection(sea,world,bearings,lighting)
    maskSea(sea,world,weather)
    windowTide(sea,world,weather.rocks,picture)
    baskingSeal(sea,world,current)
    // The distant sail, flukes and flock cross the green lights at the arch.
    // Keep the signals visible over the weather on an empty horizon.
    const passage=pose.action==='binoculars'?pose.passage:undefined
    const crossing=passage!==undefined || current.wonder?.key==='whale' || current.wonder?.key==='migration'
    if(lights && crossing) drawSignals(sea,world,bearings,lights)
    drawWonder(sea,world,current)
    driftLeaves(sea,world,current,false)
    // The channel is closer than the horizon, including through both windows.
    precipitationLayer(sea,world,picture,0)
    shipping(sea,world,picture,state,{passage,spots:inside?undefined:discoveries,glints:!diorama.active})
    bayFog(sea,world,picture)
    precipitationLayer(sea,world,picture,1)
    if(lights && !crossing) drawSignals(sea,world,bearings,lights)
    waterSprite.texture.source.update()
    // The keeper can come in while the camera is still on the coast.
    const now=current.elapsed
    if(current.wet && pose.indoor?.room==='study' && now>=lastOutside && now-lastOutside<1000) {
      wetBoots={since:now,wet:current.wet}
    }
    lastOutside=Number.isFinite(pose.x)?now:undefined
    if(wetBoots) {
      const age=now-wetBoots.since
      if(age<0 || age>=85000) wetBoots=null
      else current.wetBoots=wetBoots.wet*(1-age/85000)
    }
    accompany(pose,cat,current)
    const tracks=stepTracks(current,world.layout,pose,cat)
    current.traces=traces(current,pose,cat,pieces)
    interior.traces=current.traces
    interior.wetBoots=current.wetBoots
    if (upstairs) {
      controls.positionWool(bedroom.layout,roomCat)
      bedroom.draw(interior,pieces,pose.indoor,roomCat)
    } else if (inside) {
      const order=crafting(state) ?? 'bench'
      const dream=!diorama.active && stoveDream(state,current.date)
      if(dream) discoveries.set(dream.key,{stove:true,glintX:room.layout.stove-12,glintY:room.layout.floor-49})
      room.draw(interior,roomCat,secondCupVisible(state) ||
        (journal.twoCups!==undefined && current.date.hours>=5 && current.date.hours<12),journal,state.workshop,pose.indoor,horn,
        order,phase(state,order),discoveries)
    } else {
      const {pixels:front,sprite:foreground}=particles(resolution===4)
      front.ctx.clearRect(0,0,world.w,world.h)
      shelter(state,current,resolution===4)
      const visitors=fireflies(world,state,lighting,pose,roomCat)
      const seated=birds?gullKeeper(pose,birds):pose
      // The path from the porch down to the arbor passes behind the smokehouse.
      const onPath=actor=>actor && actor.x>=world.layout.benchX && actor.x<=0 &&
        actor.y>=door.y && actor.y<arborRoute.at(-1)[1] && !actor.upperSteps
      const keeperOnPath=onPath(pose),catOnPath=onPath(roomCat)
      drawShore(front,world,state,coast,picture,active.front,tracks,state.plot===1 || pose.action==='blossoms',()=>{
        if(keeperOnPath) drawKeeper(front,world,current,seated)
        if(catOnPath) drawCoastCat(front,world,cat,time)
      })
      pierFog(front,world,picture)
      driftwood(front,world,coast)
      driftLeaves(front,world,current,true)
      strand(front,world,current,state,discoveries)
      terraceDiscoveries(state,world.layout,current,discoveries)
      controls.positionDiscoveries(discoveries,world)
      controls.positionDoor(current,world)
      const walking=!keeperOnPath && (pose.action==='walk' || pose.forest)
      // The pole is between the two flights, even when both are occupied.
      if(pose.upperSteps) drawKeeper(front,world,current,pose)
      if(roomCat?.upperSteps) drawCoastCat(front,world,cat,time)
      if(pose.upperSteps || roomCat?.upperSteps) active.maskFigures(front.ctx,active.front.lamp)
      if(walking || (pose.stairs && !pose.upperSteps)) drawKeeper(front,world,current,pose)
      if(roomCat?.stairs && !cat.upperSteps) drawCoastCat(front,world,cat,time)
      if(walking) active.maskFigures(front.ctx,active.forestRail)
      revealEdge(front,world,active.front.rail,active.cover)
      if(pose.onPier) drawKeeper(front,world,current,seated)
      if(roomCat?.onPier) drawCoastCat(front,world,cat,time)
      if(birds && gullLayer(birds)==='pier') drawVisit(front,world,current,pose,birds)
      drawPierFront(front,world,state,active.front.moorings,active.cover,landing)
      if (state.campfire || pose.cliff) drawCamp(front,world,current,!!state.campfire)
      const {hammock,clearing}=world.layout
      if(pieces?.hammock?.shown && !cliffsOpen(state)) {
        drawHammock(front,{x:world.x+hammock.x,y:world.y+hammock.y,width:hammock.width},current,pose)
      }
      if(current.traces.chips) {
        front.ctx.save()
        front.ctx.translate(world.x+clearing.x+10,world.y+clearing.y)
        front.ctx.globalAlpha=current.traces.chips
        for(let i=0;i<10;i++) front.line(i%2?'#ffc886':'#d19153',i-8,i*7%5,i-6,i*7%5-1)
        front.ctx.restore()
      }
      const {pixels:block,sprite:cutter}=cutting(resolution===4)
      cutter.visible = pose.task==='wood'
      if (cutter.visible) {
        cutter.position.set(world.x+pose.x-12,world.y+pose.y-32)
        block.ctx.clearRect(0,0,40,36)
        block.ctx.save()
        block.ctx.translate(12,32)
        drawWoodcutter(block,pose,current)
        block.ctx.restore()
        cutter.texture.source.update()
      } else if(!keeperOnPath && !walking && !pose.stairs && !pose.onPier && pose.action!=='hammock') {
        drawKeeper(front,world,current,pose)
        if(pose.task==='light' || pose.gallery) active.maskFigures(front.ctx)
      }
      if(roomCat && !catOnPath && !cat.stairs && !cat.upperSteps && !cat.onPier) drawCoastCat(front,world,cat,time)
      if(birds && gullLayer(birds)==='front') drawVisit(front,world,current,seated,birds)
      drawButterflies(front,world,butterflies(world,state,current,pose,roomCat,!!front.fine))
      drawFireflies(front,world,visitors)
      precipitationLayer(front,world,picture,2)
      if(!diorama.active) discoveryGlints(front,discoveries,current)
      foreground.texture.source.update()
    }
    const {wonder}=current
    if(!upstairs && wonder?.alpha>=0.5 && Math.abs(state.elapsed-lastProbe)>=200 &&
       ((!diorama.roaming && journal[wonder.key]===undefined) ||
        (requestedSight(state,wonder.key) && !document.querySelector('#cards:not([hidden])'))) &&
       !document.hidden && !document.querySelector('dialog[open]')) {
      lastProbe=state.elapsed
      if(inSight(world,current,weather.sight,controls)) observe(wonder.key)
    }
  })
  return {
    ready: new Promise(resolve => app.ticker.addOnce(() => resolve(), undefined, UPDATE_PRIORITY.UTILITY)),
    suspend() {
      // Firefox can interrupt a draw on tab close, leaving Pixi marked as
      // started without a pending frame. Stop first so start queues a new one.
      if (!app.ticker.started) return
      app.stop()
      return () => app.start()
    },
  }
}
