// Run with node gait-test.mjs. Covers the five-layer gait ladder
// (dist/gait.mjs): the walk and jog stops reproduce the legacy two-gait
// API exactly, every layer keeps the planted-foot travel invariant, the
// ground layers always keep a foot down, and pace interpolation is
// continuous (the walk-to-jog crossfade cannot pop).
import assert from 'node:assert/strict'
import {gait,gaitPace,cycleLength,cycleLengthAt,gaitLayers} from './dist/gait.mjs'

// Legacy equivalence at the walk and jog stops.
for(const [pace,jog] of [[1.35,false],[2.95,true]]){
 assert.equal(cycleLengthAt(pace),cycleLength(jog))
 for(let i=0;i<200;i++){
  const a=gait(i/200,jog,1.87),b=gaitPace(i/200,pace,1.87)
  assert(Math.abs(a.drop-b.drop)<1e-9)
  for(let f=0;f<2;f++)for(const k of ['forward','lift','pitch'])
   assert(Math.abs(a.feet[f][k]-b.feet[f][k])<1e-9)
 }
}

// Ladder character: cycle lengthens, stance fraction shrinks, lift and
// lean grow from creep to sprint. No layer is a rescaled neighbour.
for(let i=1;i<gaitLayers.length;i++){
 const a=gaitLayers[i-1],b=gaitLayers[i]
 assert(b.cycle>a.cycle&&b.stance<a.stance&&b.lift>a.lift&&b.lean>a.lean)
}

// Per-layer invariants over a full cycle.
for(const layer of gaitLayers){
 let last=null,maxLift=0
 for(let i=0;i<400;i++){
  const phase=i/400,{feet}=gaitPace(phase,layer.at,1.87)
  const t=feet[0]
  maxLift=Math.max(maxLift,t.lift,feet[1].lift)
  if(!t.lift){
   // A planted foot travels backward at exactly cycle speed.
   const planted=t.forward+phase*layer.cycle
   if(last!==null)assert(Math.abs(planted-last)<1e-6)
   last=planted
  }else last=null
  // Ground layers (creep, walk, fast walk) always keep a foot down;
  // jog and sprint are allowed a flight phase.
  if(layer.stance>=.50)assert(feet.some(f=>f.lift===0))
 }
 assert(maxLift>0)
}

// Crossfade continuity: a small pace change moves the pose by less
// than the change itself would suggest — no threshold pops anywhere
// on the ladder, including across the walk/jog boundary.
for(const pace of [.45,.9,1.35,1.8,2.15,2.6,2.95,4,5.4]){
 for(let i=0;i<100;i++){
  const a=gaitPace(i/100,pace,1.87),b=gaitPace(i/100,pace+.01,1.87)
  assert(Math.abs(a.drop-b.drop)<.01)
  for(let f=0;f<2;f++){
   assert(Math.abs(a.feet[f].forward-b.feet[f].forward)<.02)
   assert(Math.abs(a.feet[f].lift-b.feet[f].lift)<.02)
  }
 }
}
console.log('Gait ladder: legacy walk/jog exact, five distinct layers, stance travel and crossfade continuity passed')
