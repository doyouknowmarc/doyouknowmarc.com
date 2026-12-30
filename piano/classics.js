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

// Goodbye My Lover · James Blunt / Sacha Skarbek. Short piano study in E.
// Right-hand pitches and durations (sixteenths), with a held left-hand
// root per bar. Playback fills in the harmony below the melody.
function goodbyeMyLover(){
 const chords={
  E:[52,56,59],Csm:[49,56,61],A:[45,52,57],B:[47,54,59],
  Gsm:[56,47,51],Esus:[47,56,59]
 }
 const score=[],sections=[]
 let beat=0
 function section(name,tip){
  sections.push({name,tip,a:beat})
 }
 function bar(chord,line){
  const start=beat
  const parts=chord.split('/')
  for(const token of line.split(' ')){
   const [key,ticks]=token.split(':').map(Number)
   const d=ticks/4,offset=beat-start
   const change=offset===0||parts.length===2&&offset===2
   const tones=chords[parts[offset===0?0:1]]
   const hold=4/parts.length
   const event=[key,d,beat,null,d]
   if(change){
    event[3]=tones[0];event[5]=hold
    event[7]=tones.map((pitch,i)=>[pitch,i?hold*.72:hold*.96])
   }
   score.push(event)
   beat+=d
  }
  if(beat!==start+4)throw Error('Incomplete bar at '+start)
 }
 section('Intro',L('Hold G♯, then step down from E to D♯.','Halte Gis und gehe dann von E einen Halbton hinunter zu Dis.'))
 bar('E','68:10 64:4 63:2')
 bar('Csm','68:10 64:4 63:2')
 bar('A','64:10 61:4 64:2')
 bar('A/Esus','69:4 64:4 68:4 66:2 64:2')
 bar('E','71:4 59:2 71:4 64:4 63:2')
 bar('Csm','68:4 61:6 64:2 61:4')
 bar('A','69:4 64:6 66:2 61:4')
 bar('A/Esus','69:4 64:4 68:4 66:2 64:2')
 section(L('Verse','Strophe'),L('Keep the bass steady. Release each repeated E before playing it again.','Halte den Bass ruhig. Lass bei den wiederholten E die Taste jeweils kurz los.'))
 bar('E','68:4 64:2 64:2 64:2 66:2 64:4')
 bar('Csm','61:3 59:1 64:2 63:1 64:5 68:4')
 bar('A','64:3 59:1 61:2 63:1 64:2 63:2 61:2 57:3')
 bar('A/Esus','61:4 59:2 61:2 64:4 63:2 64:2')
 bar('E','68:4 64:2 64:2 64:2 66:2 64:4')
 bar('Csm','61:4 64:2 63:2 59:4 56:2 59:2')
 bar('Gsm','63:2 63:2 59:2 59:6 56:2 59:2')
 bar('A/B','64:2 63:4 59:2 63:4 66:2 59:2')
 section(L('Build','Übergang'),L('Play the short B lightly and return to E.','Spiele das kurze H leicht und kehre zu E zurück.'))
 for(const chord of ['E','Csm'])bar(chord,'64:2 64:2 64:2 59:1 64:2 64:2 64:4 59:1')
 bar('A','64:2 64:2 64:2 59:1 64:2 64:2 64:1 59:4')
 bar('A/B','61:2 64:2 64:2 64:2 63:2 66:2 64:4')
 section(L('Chorus','Refrain'),L('Count six eighth notes across the first three beats. The tune comes in on the fourth eighth.','Zähle „eins und zwei und“. Auf das zweite „und“ beginnt die Melodie.'))
 bar('E','64:6 64:1 66:3 63:2 63:1 64:3')
 bar('Csm','68:6 64:1 66:3 64:2 64:2 61:2')
 const answer=()=>{
  bar('A','64:4 61:1 64:3 66:2 64:1 64:5')
  bar('A/B','64:4 61:1 64:2 68:1 68:1 66:1 64:2 66:1 64:1 64:2')
 }
 answer()
 bar('E','68:6 64:1 68:3 64:2 64:1 66:1 64:2')
 bar('Csm','68:6 64:1 68:3 66:2 66:1 64:1 61:2')
 answer()
 section(L('Ending','Schluss'),L('Let the final E ring for four beats.','Lass das letzte E vier Schläge lang ausklingen.'))
 bar('E','68:10 64:4 63:2')
 bar('Csm','68:10 64:4 63:2')
 bar('A/B','69:4 64:4 68:4 66:4')
 bar('E','64:16')
 sections.forEach((s,i)=>s.b=sections[i+1]?.a??beat)
 return {slug:'goodbye-my-lover',title:'Goodbye My Lover',composer:'James Blunt',
  aliases:'Sacha Skarbek Goodbye My Lover',tempo:92,theme:'classic',score,sections,
  video:'https://www.youtube.com/watch?v=hYh0OYlzOTk'}
}
newClassics.push(goodbyeMyLover())
