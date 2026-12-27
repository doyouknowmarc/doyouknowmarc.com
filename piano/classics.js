// Adapted from Michael Bednarek's Flohwalzer F-sharp.mid (CC BY-SA 4.0).
// https://commons.wikimedia.org/wiki/File:Flohwalzer_F-sharp.mid
// Adaptation under https://creativecommons.org/licenses/by-sa/4.0/
// Quantized pickup, new gate lengths, two playable parts and a folded solo line.
function fleaWaltz(){
 const bars=[]
 // Each cell is an eighth note. The pickup splits into two sixteenths.
 const home=[66,58],away=[65,59],pickup=[63,61]
 function refrain(root,passing,answer,ending=home){
  for(const [a,b,chord,next] of [[root,answer,home,away],[answer,root,away,ending]]){
   bars.push([pickup,a,chord,chord],[pickup,a,chord,chord],
             [pickup,a,chord,passing],[chord,b,next,next])
  }
 }
 function bridge(start,turn,walk,accent,returnTo,chord,next){
  bars.push([pickup,start,chord,turn],[chord,start,chord,turn],
            [chord,start,...walk],[accent,returnTo,next,next])
 }
 refrain(54,51,49)
 refrain(70,73,75)
 bridge(54,49,[53,54],55,56,home,away)
 bridge(56,49,[55,56],57,58,away,home)
 bridge(70,75,[69,70],71,68,home,away)
 bridge(68,75,[67,68],70,66,away,home)
 refrain(54,51,49,[66,49])
 const score=[]
 let beat=0
 function add(n,d){
  const [right,left]=Array.isArray(n)?n:n<60?[null,n]:[n,null]
  const gate=d*.77
  score.push([right,d,beat,left,gate,gate])
  beat+=d
 }
 for(const cell of bars.flat()){
  if(cell===pickup)pickup.forEach(n=>add(n,.25))
  else add(cell,.5)
 }
 return score
}

// Short beginner arrangements. Each token gives a pitch, duration in beats,
// and optional bass note. Bass sustains independently until the next attack.
function duetScore(line){
 let beat=0
 const score=line.trim().split(/\s+/).map(token=>{
  const [pitch,duration,bass]=token.split('/').map(Number)
  const event=[pitch,duration,beat,bass,duration]
  beat+=duration
  return event
 })
 let release=beat
 for(let i=score.length-1;i>=0;i--){
  const event=score[i]
  if(event[3]){event[5]=release-event[2];release=event[2]}
 }
 return score
}
const newClassics=[
 {slug:'flohwalzer',aliases:'Flea Waltz Flohwalzer Neko Funjatta',title:L('Flohwalzer · Flea Waltz','Flohwalzer'),composer:L('Traditional','Traditionell'),tempo:100,theme:'fun',score:fleaWaltz()},
 {slug:'nachtmusik',aliases:'Eine kleine Nachtmusik A Little Night Music KV 525',title:'Eine kleine Nachtmusik',composer:'Wolfgang Amadeus Mozart',tempo:112,theme:'classic',score:duetScore(`
  67/1/43 62/.5 67/.5 62/.5/50 67/.5 74/1
  72/1/50 69/.5 72/.5 69/.5/54 72/.5 78/1
  79/1/55 79/.5 78/.5 76/.5/48 74/.5 72/.5 71/.5
  69/1/50 69/.5 71/.5 72/.5/50 71/.5 69/.5 67/.5
  67/1/43 62/.5 67/.5 62/.5/50 67/.5 74/1
  72/1/50 69/.5 72/.5 69/.5/54 72/.5 78/1
  79/1/55 79/.5 78/.5 76/.5/48 74/.5 72/.5 71/.5
  69/1/50 74/1 67/2/43`)},
 {slug:'wiegenlied',aliases:'Brahms Lullaby Wiegenlied Guten Abend gut Nacht',title:L('Brahms’ Lullaby','Guten Abend, gut’ Nacht'),composer:'Johannes Brahms',tempo:80,theme:'blossom',score:duetScore(`
  64/.5 64/.5 67/2/48 64/.5 64/.5 67/2/48 64/.5 67/.5
  72/1/48 71/1 69/1 69/1/53 67/1 62/.5 64/.5
  65/1/43 62/1 62/.5 64/.5 65/1/43 62/1 65/.5 71/.5
  69/1/43 67/1 71/1 72/2/48 60/.5 60/.5
  72/2/48 69/.5 65/.5 67/2/48 64/.5 60/.5
  65/1/53 67/1 69/1 67/2/48 60/.5 60/.5
  72/2/48 69/.5 65/.5 67/2/48 64/.5 60/.5
  65/1/53 64/1/48 62/1/43 60/3/48`)}
]
