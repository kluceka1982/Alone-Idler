import { projects, supplies, upgrades } from './game/construction.js'

const shoreline = new Set(['rack','nets','smokehouse','landing','boathouse','rowboat','depot','fogBell','breakwater'])
const island = {garden:supplies.garden,greenhouse:supplies.greenhouse}
const coast = {}
for (const [key,item] of Object.entries(projects)) {
  const section = shoreline.has(key) ? coast : island
  section[key] = item
}

export const upgradeSections = {
  gear: {label:'Grundausbau',items:{...upgrades,store:supplies.store}},
  island: {label:'Insel',items:island},
  shore: {label:'Küste',items:coast},
}

export const groups = {
  ready:'Baubereit',
  active:'Im Bau und vorgemerkt',
  locked:'Gesperrt',
  finished:'Abgeschlossen',
}

export function upgradeGroup({available,building,queued,finished}) {
  if (building || queued) return 'active'
  if (finished) return 'finished'
  return available ? 'ready' : 'locked'
}
