// Mission-select data hook for BLACKLINE (inert: nothing in the playable
// loop imports this yet). It wraps the mission generator so a future
// mission-select screen consumes descriptors instead of calling the
// generator directly. A descriptor exists only for a layout that passed
// the POST gate inside generateMission, so a mission that cannot pass
// POST is never listed. Data only: no rendering, no input, no saved state.

import {generateMission} from './generator.mjs'

export function missionDescriptor(opts = {}) {
 const {layout, report} = generateMission(opts)
 if (!layout) return null
 return {
  id: layout.id,
  name: layout.name,
  tier: report.tier,
  difficulty: report.difficulty,
  seed: report.seed,
  floors: layout.floors.length,
  rooms: layout.rooms.length,
  hostiles: report.hostiles,
  hostages: report.hostages,
  civilians: report.civilians,
  confidence: layout.intel ? layout.intel.confidence : null,
  layout
 }
}

export function missionCatalog(requests = []) {
 const catalog = []
 for (const request of requests) {
  const d = missionDescriptor(request)
  if (d) catalog.push(d)
 }
 return catalog
}
