const menus=[
 {name:'Breakfast',hours:'0500 – 0900',food:'eggs, biscuits and coffee'},
 {name:'Lunch',hours:'1100 – 1400',food:'grilled chicken and rice'},
 {name:'Dinner',hours:'1600 – 2100',food:'steak, potatoes and greens'},
 {name:'Night watch',hours:'SELF SERVICE',food:'sandwiches and coffee'}
]
export function mealAt(seconds){
 const h=seconds/3600%24
 return menus[h>=5&&h<9?0:h>=11&&h<14?1:h>=16&&h<21?2:3]
}
export const staffed=seconds=>mealAt(seconds)!==menus[3]
