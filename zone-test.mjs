import assert from 'node:assert/strict'
import {boundaries,locationLabel} from './dist/zone-label.mjs'
const pairs=new Set()
for(const {a,b,vertical,p,lo,hi} of boundaries){
 const q=!isFinite(lo)?hi-1:!isFinite(hi)?lo+1:(lo+hi)/2
 pairs.add([a,b].sort().join(' / '))
 for(const s of [1,-1]){
  const label=locationLabel()
  const tick=(d,t)=>vertical?label(p+s*d,q,t):label(q,p+s*d,t)
  const from=s===1?a:b,to=s===1?b:a
  assert.equal(tick(-.01,0),from)
  for(let i=1;i<=40;i++)assert.equal(tick(i%2?.01:-.01,i*100),from)
  assert.equal(tick(.01,4100),from)
  assert.equal(tick(.01,5599),from)
  assert.equal(tick(.01,5600),to)
  assert.equal(tick(.01,9000),to)
 }
}
const label=locationLabel()
assert.equal(label(24,3,0),'EAST CAMPUS')
assert.equal(label(24,2.59,5),'EAST CAMPUS')
assert.equal(label(31,2.59,100),'EAST CAMPUS')
assert.equal(label(31,-.4,150),'STAFF LOT')
assert.equal(label(31,5.61,180),'EAST CAMPUS')
console.log(boundaries.length,'segments in both directions,',pairs.size,'pairs')
console.log([...pairs].sort().join('\n'))
