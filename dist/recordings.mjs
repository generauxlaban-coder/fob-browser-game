// Record each line for each assigned voice. One MP3 per speaker/line.
// To publish a take, put e.g. voices/kestrel/0-0.mp3 in dist and add
// 'kestrel/0-0' to recorded. Missing takes stay caption-only.
export const manifest={
  "roster": {
    "Kestrel": "kestrel",
    "Pike": "pike",
    "Grit": "grit",
    "Doc": "doc",
    "Wire": "wire",
    "West": "west",
    "Atlas": "atlas",
    "Reed": "reed",
    "Cinder": "cinder",
    "Delta": "delta",
    "North": "north",
    "Cole": "cole"
  },
  "support": {
    "resident": "resident-{index}",
    "crew": "crew-{index}"
  },
  "lines": {
    "0-0": "You headed to the range?",
    "0-1": "After I grab my kit. Save me a lane.",
    "1-0": "Who left a guitar in the dayroom?",
    "1-1": "West. He knows exactly three chords.",
    "2-0": "Wind’s picking up off the water.",
    "2-1": "I’ll check the tie-downs before relief.",
    "3-0": "Cards tonight?",
    "3-1": "Only if you let somebody else deal.",
    "4-0": "You hear from home?",
    "4-1": "Yeah. My little girl took her first steps.",
    "5-0": "Coffee still hot?",
    "5-1": "Hot, yes. Fresh is another question.",
    "6-0": "Any word after that last callout?",
    "6-1": "No rescue confirmed. We’re going back over the reports.",
    "7-0": "They got the civilian out.",
    "7-1": "I know. I keep thinking about who didn’t come back.",
    "8-0": "Civilian’s safe. No alarm on that one.",
    "8-1": "Good. Let’s keep it that way.",
    "9-0": "How’s the civilian from the last job?",
    "9-1": "Safe. That’s what matters."
  },
  "recorded": []
}
export function voiceId(group,index,name){
 return (group==='resident'&&manifest.roster[name])||manifest.support[group].replace('{index}',index)
}
export function take(voice,line){
 const id=voice+'/'+line
 return manifest.recorded.includes(id)?'voices/'+id+'.mp3':null
}
