// Register placements separately from network items. A decoded GLB still
// needs its rig, cloned geometry, contacts and material setup.
import {DefaultLoadingManager as manager} from './three.module.min.js'
let tasks=[],active=0,drained,failed
const pending=new Map()
const start=manager.itemStart,end=manager.itemEnd
manager.itemStart=url=>{active++;pending.set(url,(pending.get(url)||0)+1);start(url)}
manager.itemEnd=url=>{
 end(url)
 const n=(pending.get(url)||1)-1
 if(n)pending.set(url,n);else pending.delete(url)
 if(!--active)drained?.()
}
manager.onError=url=>{
 // The pickup's placement promise owns its bounded retries.
 if(!url.endsWith('field/pickup.glb'))failed??=new Error('Asset failed: '+url)
}
export function placed(task){
 if(tasks)tasks.push(task.catch(error=>{failed??=error}))
 else task.catch(console.error)
 return task
}
// Bounded retry with backoff, the pickup pattern generalized: a load
// gets three chances (750 ms, then 2500 ms) before the caller degrades
// or fails, so a transient network failure never reaches the boot gate.
export async function retryLoad(loader,url){
 for(const delay of [750,2500]){
  try{return await loader.loadAsync(url)}
  catch{await new Promise(resolve=>setTimeout(resolve,delay))}
 }
 return loader.loadAsync(url)
}
export async function loaded(limit=60000){
 const drain=(async()=>{
  while(tasks.length||active){
   await Promise.all(tasks.splice(0))
   if(active)await new Promise(resolve=>{drained=resolve})
   drained=null
  }
 })()
 // A stalled item must surface as a named failure, never a silent
 // infinite loading screen: after the limit, reject with whatever is
 // still pending so the failure path can name it.
 let timer
 const stall=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Load stalled; still pending: '+([...pending.keys()].join(', ')||'placement tasks'))),limit)})
 stall.catch(()=>{})
 try{await Promise.race([drain,stall])}finally{clearTimeout(timer)}
 manager.itemStart=start;manager.itemEnd=end
 manager.onError=undefined;manager.onProgress=undefined
 tasks=null
 if(failed)throw failed
}
