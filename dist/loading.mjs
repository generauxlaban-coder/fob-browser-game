// Register placements separately from network items. A decoded GLB still
// needs its rig, cloned geometry, contacts and material setup.
import {DefaultLoadingManager as manager} from './three.module.min.js'
let tasks=[],active=0,drained,failed
const start=manager.itemStart,end=manager.itemEnd
manager.itemStart=url=>{active++;start(url)}
manager.itemEnd=url=>{
 end(url)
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
export async function loaded(){
 while(tasks.length||active){
  await Promise.all(tasks.splice(0))
  if(active)await new Promise(resolve=>{drained=resolve})
  drained=null
 }
 manager.itemStart=start;manager.itemEnd=end
 manager.onError=undefined;manager.onProgress=undefined
 tasks=null
 if(failed)throw failed
}
