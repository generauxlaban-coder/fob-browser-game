export const xbox=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad up','D-pad down','D-pad left','D-pad right','Guide']
export const standard=[0,1,2,3,4,5,9,8,10,11,12,13,14,15,6,7]
// Preserve all valid V4 assignments. Allocate unused buttons to the two legacy trigger actions.
export function bindings(saved=[]){
 const used=new Set()
 const result=standard.map((_,i)=>{
  const v=saved?.[i]
  if(!Number.isInteger(v)||v<0||v>16||used.has(v))return null
  used.add(v)
  return v
 })
 for(const i of [14,15,...standard.keys()]){
  if(result[i]!==null)continue
  const v=used.has(standard[i])?standard.find(b=>!used.has(b)):standard[i]
  result[i]=v
  used.add(v)
 }
 return result
}
export function assignButton(list,action,button){
 const old=list.indexOf(button)
 if(old>=0)list[old]=list[action]
 list[action]=button
}
export function connected(pads,previous){
 const available=Array.from(pads||[]).filter(p=>p&&p.connected!==false&&p.buttons.length>=12)
 const current=available.find(p=>p.index===previous)
 const active=p=>p.buttons.some(b=>b.pressed)||p.axes.some(a=>Math.abs(a)>.22)
 return current&&active(current)?current:available.find(active)||current||available[0]
}
