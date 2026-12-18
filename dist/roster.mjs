export const names=['Kestrel','Pike','Grit','Doc','Wire','West','Atlas','Reed','Cinder','Delta','North','Cole']
export function recovery(s){
 const minutes=Math.max(0,Math.ceil(((s.readyAt||0)-s.sec)/60))
 return {minutes,patients:minutes?s.injuries||[]:[],percent:Math.max(0,100-Math.ceil(minutes*100/60))}
}
export const loss=(s,name)=>s.roll?.findLast(a=>a.name===name)
