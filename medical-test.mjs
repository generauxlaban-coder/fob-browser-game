// Run with node medical-test.mjs. Builds the real Medical module against
// recording stubs (no renderer, network or saved state) and checks the
// audit list it leaves behind: walls, doors, footing, signs and desks
// (redesign plan section 12). Items the plan leaves open are printed as
// PENDING, never counted as passes.
import assert from 'node:assert/strict'
import * as T from './dist/three.module.min.js'
import {FOB_LAYOUT} from './dist/layout.mjs'

const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:100}):()=>ctx,set:(o,k,v)=>{o[k]=v;return true}})
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx}),createElementNS:()=>({addEventListener(){},removeEventListener(){}})}
globalThis.fetch=()=>new Promise(()=>{})
globalThis.ProgressEvent??=class{}
const {medical}=await import('./dist/medical.mjs')

const FY=3.8,blocks=[],base=new T.Group(),box=new T.BoxGeometry(1,1,1),shared={}
const mat=name=>shared[name]??=new T.MeshStandardMaterial()
const put=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o}
const B=(m,x,y,z)=>put(box,m,x,y,z)
const barrier=(x,z,w,d)=>blocks.push({x,z,w,d,o:base})
const rb=(m,x,y,z,w,h,d)=>{barrier(x,z,w,d);return B(m,x,y,z)}
const flat=Object.fromEntries('steel dark blue white hot cool linen green'.split(' ').map(k=>[k,mat(k)]))
const built=medical({T,s:{sec:0,injuries:[]},blocks,batch(){},x:20,z:18,w:20,d:14,face:25,rear:11,base,mat,rb,B,barrier,put,
 rod:(m,a)=>put(box,m,...a),mark:(t,x,y,z)=>put(box,flat.dark,x,y,z),canvas(){},table(){},screen(){},...flat})
built.shell()
const update=built.interior(new T.Group())
const {audit}=built,of=(...k)=>audit.filter(a=>k.includes(a.kind))
const near=(a,b,e=.021)=>Math.abs(a-b)<=e

// 1. Exterior walls.
{
 const ext=audit.filter(a=>a.side),solid=ext.filter(a=>a.collider)
 for(const a of ext)if(a.kind!=='glass'&&a.low<2)assert(a.collider,`open wall ${a.side} ${a.from}..${a.to}`)
 for(const g of ext.filter(a=>a.kind==='glass')){
  if(g.side==='S'&&g.from===18.9)continue // transom over the automatic entrance
  for(let p=g.from+.05;p<g.to;p+=.1)assert(solid.some(a=>a.side===g.side&&a.line===g.line&&a.from<=p&&a.to>=p)||(g.side==='S'&&p>18.9&&p<21.1),`glass without a barrier: ${g.side} at ${p.toFixed(2)}`)
 }
 for(const side of ['N','S'])for(const end of [10,30])assert(ext.some(a=>a.side===side&&a.kind==='pier'&&a.low===0&&a.high>=FY+3.7&&a.from<=end&&a.to>=end),`no corner pier ${side} ${end}`)
 for(const w of audit.filter(a=>a.kind==='wall'&&a.axis&&a.floor===0&&a.low===0))assert(w.collider,`interior wall without collision: ${w.name}`)
 console.log(`Walls: ${ext.length} exterior runs covered, corner piers on both floors`)
}

// 2. Doors. Two clear zones are pinched by positions the plan fixes; they
// are reported until the plan changes rather than silently allowed.
{
 const flagged=[['D4','triage stretcher 1'],['D6','reception desk']],seen=[]
 const pieces=audit.filter(a=>a.w&&a.d&&!a.mounted&&!['leaf','sign'].includes(a.kind))
 const doors=of('door')
 for(const id of ['D2','D3','D4','D5','D6','D11','D9 cardiology','D9 neurology','D9 radiology']){
  const d=doors.find(a=>a.id===id);assert(d,'missing door '+id)
  assert(of('opening').some(a=>a.id===id),'no opening for '+id)
  const leaf=of('leaf').find(a=>a.id===id);assert(leaf&&(leaf.collider||leaf.floor===FY),'leaf without collider '+id)
  const reach=1.0,m=d.floor?0:.3
  for(const p of pieces.filter(a=>a.floor===d.floor)){
   const [u,v,du,dv]=d.axis==='x'?[p.x,p.z,p.w,p.d]:[p.z,p.x,p.d,p.w]
   if(u+du/2>d.from-m&&u-du/2<d.to+m&&v+dv/2>d.line-reach&&v-dv/2<d.line+reach){
    const known=flagged.some(([a,b])=>a===id&&b===p.name)
    if(known)seen.push(`${id} / ${p.name}`);else assert.fail(`${p.name} stands in the clear zone of ${id}`)
   }
  }
 }
 assert.equal(blocks.filter(b=>b.automatic).length,2,'D1 needs two automatic leaves')
 for(let k=1;k<90;k++)update(k*50,{position:new T.Vector3(20,1.7,24)})
 const auto=blocks.filter(b=>b.automatic).map(b=>b.x).sort((a,b)=>a-b)
 assert(auto[1]-auto[0]-1.12>=2.19,'D1 colliders do not clear the opening')
 const board=of('board')[0]
 for(const d of doors.filter(a=>a.line===19.6))assert(board.x+board.w/2<d.from||board.x-board.w/2>d.to,'status board covers '+d.id)
 console.log(`Doors: ${doors.length} scheduled doors and D1 clear`+(seen.length?`; FLAGGED for the plan: ${seen.join(', ')}`:''))
}

// 3. Nothing floats.
{
 const walls=audit.filter(a=>a.side||a.axis&&['wall','opening'].includes(a.kind)),items=audit.filter(a=>'baseY' in a)
 for(const a of items){
  if(!a.mounted){assert(near(a.baseY,a.floor),`${a.name} floats at ${a.baseY}`);continue}
  const hit=walls.some(w=>{
   const alongX=w.axis?w.axis==='x':w.side==='N'||w.side==='S'
   const [u,v,dv]=alongX?[a.x,a.z,a.d]:[a.z,a.x,a.w]
   return u>=w.from-.05&&u<=w.to+.05&&Math.abs(v-w.line)-dv/2<=.35
  })
  assert(hit,`${a.name} is mounted on nothing`)
 }
 console.log(`Footing: ${items.length} pieces on their floor or a wall`)
}

// 4. Hanging signs read from both sides and hang from something named.
{
 const sign=of('sign').find(a=>a.id==='CHECK IN')
 assert.equal(sign?.faces,2);assert.equal(sign.anchor,'gallery slab edge')
 for(const a of of('sign'))assert(a.faces===2&&a.anchor||a.mounted,'loose sign '+a.text)
 console.log(`Signs: ${of('sign').length}, every hanging one double-sided`)
}

// 6. Dressed desks and the check-in heights.
{
 const desks=audit.filter(a=>a.kind==='furniture'&&/desk|counter|station$/.test(a.name))
 for(const a of desks)assert(a.contents.length>=4,`${a.name} lists ${a.contents.length} items`)
 const {tops}=desks.find(a=>a.name==='reception desk')
 assert(tops.some(t=>near(t.height,1.05)),'check-in main top')
 assert(tops.some(t=>t.height<=.92&&t.height>=.85&&t.length>=.9),'accessible check-in wing')
 console.log(`Desks: ${desks.length} dressed with four or more items`)
}

// The top-down dataset follows the built room.
{
 const name={'medical-reception':'reception desk','medical-station':'nurses station','medical-triage-1':'triage stretcher 1','medical-triage-2':'triage stretcher 2','medical-treatment':'treatment bed','medical-consult':'consult desk','medical-pharmacy':'pharmacy counter','medical-bed-1':'recovery bed 1','medical-bed-2':'recovery bed 2','medical-wheelchair':'wheelchair','medical-break':'break table'}
 for(const [id,n] of Object.entries(name)){
  const l=FOB_LAYOUT.furniture.find(a=>a.id===id),a=audit.find(a=>a.name===n)
  for(const [p,q] of [[l.at[0],a.x],[l.at[1],a.z],[l.size[0],a.w],[l.size[1],a.d]])assert(near(p,q),`${id} drifted from ${n}: ${p} / ${q}`)
 }
 console.log('Layout: top-down dataset matches the room')
}
console.log('PENDING plan answers, not checked: stair (rule 5), D7, elevator D8, D10, upper WC, laboratory, Ward 2 door')
console.log('Medical checks passed')
process.exit(0)
