import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { skyView } from '../src/art/weather.js'
import { observatoryView, starVisibility } from '../src/art/cliffs.js'
import { ridgeLight } from '../src/art/cliffTerrain.js'
import { constellations, nightSky } from '../src/game/cliffs.js'

const view=viewport(1440,900)
function frame(elapsed,motion=true) {
  return skyView(createSceneFrame().step(0,view,{motion,elapsed,levels:{lens:3},light:90}),view)
}

test('the telescope points to the current constellation above the sea or the dome',()=>{
  for(const world of [view,viewport(320,568),viewport(844,294)]) {
    const centres={}
    for(const [key,elapsed] of [['tern',8754000],['anchor',26248000],['skiff',12089000]]) {
      const scene=Object.freeze({key:'telescope',since:elapsed-15000})
      const c=frame(elapsed)
      const {open,points,angle,lift,layout}=observatoryView(world,c,{elapsed},scene)
      assert.equal(open,1)
      assert.equal(points,constellations[key].points)
      const dx=Math.round(.78*world.w)-layout.cx,dy=world.horizon-23-lift-layout.cy
      assert.ok(dy>0 && Math.abs(dx*Math.sin(angle)-dy*Math.cos(angle))<.001)
      centres[key]=layout
    }
    assert.ok(Math.abs(centres.anchor.cx-world.w*.78)<1)
    assert.ok(centres.skiff.cy>centres.tern.cy && centres.skiff.cy>centres.anchor.cy)
  }
})

test('the keel fades before the masthead after the observation window closes',()=>{
  const end=12090000
  const scene=Object.freeze({key:'telescope',since:end-15000,badWeather:end})
  const c=frame(end)
  assert.equal(nightSky(c.date,c),false)
  const at=t=>observatoryView(view,c,{elapsed:end+t},scene).open
  assert.equal(at(0),1)
  assert.ok(at(500)>at(1700))
  assert.equal(starVisibility(c,at(1700),18),0)
  assert.ok(starVisibility(c,at(1700),1)>0)
  assert.equal(at(2200),0)
  assert.equal(observatoryView(view,frame(end,false),{elapsed:end},scene).open,0)
  assert.ok(starVisibility(frame(12089000),1,1)<starVisibility(frame(8754000),1,1))
})

test('the shutters retrace an interrupted closure without moving the observation clock',()=>{
  const since=8754000-15000,from=8754000
  for(const duration of [900,4500,19000]) {
    const at=from+duration
    const closed=Object.freeze({key:'telescope',since,badWeather:from})
    const resumed=Object.freeze({key:'telescope',since,resume:Object.freeze({from,at})})
    const draw=(scene,elapsed)=>observatoryView(view,frame(elapsed),{elapsed},scene).open
    assert.equal(draw(closed,at),draw(resumed,at))
    assert.equal(draw(resumed,at+Math.min(duration,6000)),1)
    const still=observatoryView(view,frame(at,false),{elapsed:at},resumed)
    assert.equal(still.open,1)
    assert.equal(still.turn.seconds,0)
  }
})

test('cliff shadows, rime, rain and thaw follow the sky independently of the tide',()=>{
  const c=frame(888000)
  const dry={...c,wet:0,rain:0,frost:0,snowCover:0}
  const light=ridgeLight(dry)
  assert.ok(light.shade>0)
  assert.ok(ridgeLight({...dry,wet:1}).film>light.film)
  assert.ok(ridgeLight({...dry,snowCover:.7}).film>light.film)
  const frozen=ridgeLight({...dry,wet:1,frost:1})
  assert.ok(frozen.rime>0 && !frozen.film)
  const same=ridgeLight({...dry,date:{...dry.date,drop:6-dry.date.drop}})
  assert.equal(same.film,light.film)
  assert.equal(same.dx(120),light.dx(120))
  assert.equal(ridgeLight({...dry,sky:{...dry.sky,direct:0}}).shade,0)
})
