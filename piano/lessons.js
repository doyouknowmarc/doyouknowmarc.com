// Notes use C4 as middle C. A prime raises the octave, a comma lowers it.
// Durations in beats: 2 = half, . = dotted, each dash adds a beat.
const elise='E\' D#\' E\' D#\' E\' B D\' C\' A--- C E A B--- E G# B C\'--- E'
const songs=[
 [L("Ode to Joy","Ode an die Freude"),'Ludwig van Beethoven',96,'EEFGGFEDCCDEE.D2D- EEFGGFEDCCDED.C2C- DDECD2E2FECD2E2FEDCDG- EEFGGFEDCCDED.C2C-',L("Easy","Leicht")],
 ['Für Elise','Ludwig van Beethoven',132,elise+" E' D#' E' D#' E' B D' C' A--- C E A B--- E C' B A--- C' D' E'-- G F' E' D'-- F E' D' C'-- E D' C' B--- E "+elise+" E' D#' E' D#' E' B D' C' A--- C E A B--- E C' B A-----",L("For Alice · Main theme","For Alice · Hauptthema")],
 [L("Twinkle, Twinkle, Little Star","Funkel, funkel, kleiner Stern"),L("Traditional","Traditionell"),105,'CCGGAAG- FFEEDDC- GGFFEED- GGFFEED- CCGGAAG- FFEEDDC-',L("Easy","Leicht")],
 [L("Frère Jacques","Bruder Jakob"),L("Traditional","Traditionell"),110,'CDECCDEC EFG-EFG- G2A2G2F2ECG2A2G2F2EC CGC-CGC-',L("Easy","Leicht")],
 ['London Bridge',L("Traditional","Traditionell"),90,'G.F2GABC\'-A- B-G-A-F- G.F2GABC\'-A- D-GEC---',L("Easy","Leicht")],
 ['Amazing Grace',L("Traditional","Traditionell"),76,"C F-A2F2 A-G F-D C-- C F-A2F2 A-G C'-- A C'-A2F2 A2F2FD C-- C F-A2F2 A-G F---",L("Easy","Leicht")],
 [L("Morning Mood","Morgenstimmung"),'Edvard Grieg',94,"GE DC DE GE DC DE GAGA E- G- E- DC DE G---",L("Main theme","Hauptthema")],
 [L("Minuet in G","Menuett in G"),'Christian Petzold',88,"D' G2 A2 B2 C'2 D' G G E' C'2 D'2 E'2 F#'2 G' G G C' D'2 C'2 B2 A2 B C'2 B2 A2 G2 F# G2 A2 B2 G2 A--",L("Main theme","Hauptthema")],
 ['Jingle Bells','James Lord Pierpont',120,'EEE-EEE-EGCD E--- FFFFFEEEEDDE D-G- EEE-EEE-EGCDE--- FFFFFEEEGGFDC---',L("Chorus","Refrain")],
 [L("Lake Lanterns","Laternen am See"),'Nocturne',78,"E2 G2 A- G E D- C- E2 G2 A- C' A G--- G2 A2 D'- C' A G-E- D2 E2 G- E D C---",L("Original ballad","Eigene Ballade")]
]
songs.push(
 ['Happy Birthday','Patty & Mildred Hill',94,"C2C2DCFE- C2C2DCGF- C2C2C'AFED A#2A#2AFGF--",L("Easy","Leicht")],
 ['Mary Had a Little Lamb',L("Traditional","Traditionell"),96,'EDCDEEE-DDD-EGG- EDCDEEEEDDEDC---',L("Easy","Leicht")],
 ['Hot Cross Buns',L("Traditional","Traditionell"),84,'EDC- EDC- C2C2C2C2D2D2D2D2 EDC-',L("Easy","Leicht")],
 ['Auld Lang Syne',L("Traditional","Traditionell"),92,"C F.F2FA G.F2GA F.F2AC' D'--- D' C'.A2AF G.F2GA F.D2DC F---",L("Main theme","Hauptthema")],
 ['When the Saints',L("Traditional","Traditionell"),98,'CEFG--- CEFG--- CEFG-E-C-E-D--- EEDC-C-EG-G-F--- EFG-E-C-D-C---',L("Easy","Leicht")],
 ['Greensleeves',L("Traditional","Traditionell"),90,"A C'-D' E'.F'2E' D'-B G.A2B C'-A A.G#2A B-G# E--",L("Main theme","Hauptthema")],
 ['Skybound','Nocturne',144,
  "E2A2BC'2B2A G2A2BE'D' C'.B2AG E2G2A2B2C'- "+
  "A2B2C'E'2D'2C' B2A2GDB E'2D'2C'BA G#2A2BG#- "+
  "A2C'2E'E'2D'2C' D'2E'2G'E'D' C'.B2A2G2E F2G2AC'D' "+
  "E'2D'2E'G'E' D'2C'2BGD' C'2B2AEB A---",
  L('Sword Art Online inspired · Original','Inspiriert von Sword Art Online · Eigenkomposition'),'castle'],
 ['Limit Break','Nocturne',156,
  "G2G2DB2A2G E2G2AEG D2D2A2B2D'A G2A2BG- "+
  "E2E2GB2D'2E' D'2B2AGD C'2B2A2G2EA D2E2F#AD' "+
  "G2B2D'G'2E'2D' E'2D'2BAG A2A2C'D'2C'2A F#2A2D'D'- "+
  "E'2D'2B2G2E'B C'2B2AG2A2C' D'2D'2AF#D G---",
  L('Dragon Ball Z inspired · Original','Inspiriert von Dragon Ball Z · Eigenkomposition'),'surge']
)
function parseScore(score){
 if(Array.isArray(score))return score
 let beats=0
 const events=[]
 const sequence=score.replaceAll(' ','')
 const token=/([A-G])(#?)([',]?)(2|[.]|-*)/gy
 while(token.lastIndex<sequence.length){
  const match=token.exec(sequence)
  if(!match)throw Error('Ungültige Note')
  const [,pitch,sharp,oct,length]=match
  const n=60+notes.indexOf(pitch)+Number(!!sharp)+(oct==="'"?12:oct===','?-12:0)
  const duration=length==='2'?.5:length==='.'?1.5:1+length.length
  events.push([n,duration,beats])
  beats+=duration
 }
 return events
}
// Beginner bass lines, in beats of the corresponding melody. Lowercase = octave 2, H = G♯3.
// Für Elise has independent broken chords in the gaps between melody attacks.
const bassLines=[
 '0C 4G 8C 10G 12C 14G 16C 20G 24C 26G 28G 30C 32G 34C 36G 38C 40G 42C 44F 45G 48C 52G 56C 58G 60G 62C',
 '8aEA 15eEH 22aEA 35aEA 42eEH 49aEA 55cEG 61gGB 67aEA 73eEH 86aEA 93eEH 100aEA 113aEA 120eEH 127aEA',
 '0C 2E 4F 6C 8F 10C 12G 14C 16C 18G 20C 22G 24C 26G 28C 30G 32C 34E 36F 38C 40F 42C 44G 46C',
 '0C 4C 8C 10G 12C 14G 16G 18C 20G 22C 24C 25G 26C 28C 29G 30C',
 '0C 4G 5C 7F 9G 11C 13F 15G 17C 21G 22C 24F 26G 28G 30C',
 '1F 4F 7D 10F 14F 17F 20C 24F 27D 30F 34F 37C 40F',
 '0C 3C 6C 9C 12G 15F 18C 20C 22G 23C 24G 26C',
 '0G 3B 6C 9B 12A 15G 18D 21D',
 '0C 4G 8C 12C 16F 20C 24G 28G 32C 36G 40C 44C 48F 52C 56G 60C',
 '0A 3C 5G 7C 9A 12F 14C 18G 21F 23C 27G 30C 31G 32C',
 '1F 4C 7C 10F 13F 16D 19F 21C 22F',
 '0C 4C 8G 12C 16C 20C 24G 28C',
 '0C 2C 4C 6C 8C 10G 12C 13G 14C',
 '1F 5C 9F 13D 18F 22C 26D 30F',
 '0C 4C 7C 11C 14C 19C 23G 27C 31C 35F 39C 43G 47C',
 '0A 1A 4C 7G 10G 13A 16A 19E 22E',
 '0a 2E 4G 6D 8F 10C 12C 14G 16F 18C 20G 22D 24a 26E 28e 30B 32F 34C 36G 38D 40a 42E 44F 46C 48C 50G 52G 54D 56e 58B 60a 61E 62A',
 '0g 2D 4E 6B 8D 10A 12g 14D 16E 18B 20G 22D 24C 26G 28D 30A 32G 34D 36E 38B 40A 42E 44D 46A 48E 50B 52C 54G 56D 58A 60g 61D 62G'
]
let both=false
const collected=new Set()
function arrange(melody,song){
 if(song===zanarkandIndex&&!both){
  const solo=melody.filter(s=>s[0])
  return solo.map((s,i)=>[s[0],(solo[i+1]?.[2]??s[2]+s[4])-s[2],s[2],null,s[4],null,s[6],[]])
 }
 if(Array.isArray(songs[song][3]))return both?melody:melody.map(([n,d,t])=>[n,d,t])
 if(!both)return melody
 const end=melody.at(-1)[2]+melody.at(-1)[1]
 const events=new Map(melody.map(([n,d,t])=>[t,[n,d,t,null,d]]))
 const bass=new Map()
 for(const token of (bassLines[song]||'').split(' ')){
  if(!token)continue
  const [,start,pattern]=token.match(/(\d+)([a-zA-Z]+)/)
  Array.from(pattern).forEach((letter,j)=>{
   const n=letter==='H'?56:(letter===letter.toLowerCase()?36:48)+notes.indexOf(letter.toUpperCase())
   bass.set(+start+j,n)
  })
 }
 // Use a simple octave doubling for user-entered melodies.
 if(!bass.size)melody.forEach(([n,,t],i)=>{if(i%2===0)bass.set(t,48+[0,0,2,2,4,5,5,7,7,9,9,11][n%12])})
 const times=[...bass.keys()].filter(t=>t<end)
 times.forEach((t,i)=>{
  const event=events.get(t)||[null,0,t]
  event[3]=bass.get(t)
  event[5]=Math.min(3,(times[i+1]??end)-t)
  events.set(t,event)
 })
 const steps=[...events.values()].sort((a,b)=>a[2]-b[2])
 steps.forEach((step,i)=>step[1]=(steps[i+1]?.[2]??end)-step[2])
 return steps
}
function pitches(step){
 return [step[3],step[0]].filter(Boolean)
}
function assigned(step){
 return pitches(step).filter(n=>!run?.hand||(run.hand==='left')===(n<60))
}
function remaining(){
 return assigned(track[index]).filter(n=>!collected.has(n))
}
function targets(){
 return remaining().map(n=>note(n)).join(' + ')
}
function setHands(value){
 if(both===value)return
 const wasPlaying=playing,wasMode=mode,wait=run?.wait
 const at=track[index]?.[2]??0
 stop();exitRun();collected.clear()
 if(current===zanarkandIndex)segment=null
 both=value;octave=0
 track=arrange(parseScore(songs[current][3]),current)
 total=track.at(-1)[2]+track.at(-1)[1]
 index=inRange(track.findLastIndex(step=>step[2]<=at))
 $('seek').max=track.length-1
 if(wasMode===3)return startRun(index,wait)
 draw()
 if(wasPlaying){playing=true;step()}
}

function customSong(){
 panel(L("Custom melody","Eigene Melodie"),`<p>${L('Enter 2 to 256 notes from C4 to G5. A dash adds a beat. Use # for sharps.','Gib 2 bis 256 Noten von C4 bis G5 ein. Ein Bindestrich verlängert eine Note um einen Schlag. Ein # erhöht sie um einen Halbton.')}</p>
 <textarea id="melody" ${L('aria-label="Notes"','aria-label="Noten"')} rows="4" placeholder="C4 E4 G4 C5- G4 E4 C4--" maxlength="1800"></textarea>
 <small id="error" role="alert">${L('Your melody stays in this tab.','Deine Melodie bleibt in diesem Tab.')}</small>
 <button id="useMelody" aria-pressed="true">${L('Load melody','Melodie laden')}</button>`)
 $('melody').value=customSong.last||''
 $('useMelody').onclick=()=>{
  const text=$('melody').value.trim().toUpperCase()
  const tokens=text.split(/\s+/)
  if(tokens.length<2||tokens.length>256||tokens.some(t=>!/^([A-G]#?4|[A-F]#?5|G5)-{0,3}$/.test(t))){
   $('error').textContent=L("Enter 2 to 256 notes separated by spaces, e.g. C4 D#4 G4-","Bitte 2 bis 256 Noten mit Leerzeichen eingeben, z. B. C4 D#4 G4-")
   return
  }
  customSong.last=text
  const score=tokens.map(t=>t.replace('4','').replace('5',"'")).join(' ')
  const entry=[L("My melody","Meine Melodie"),L("Custom notes","Eigene Noten"),80,score,L("Practice","Zum Üben")]
  const previous=songs.findIndex(s=>s[0]===entry[0]);if(previous>=0){songs[previous]=entry;dialog.close();loadSong(previous);return}
  dialog.close();loadSong(songs.push(entry)-1)
 }
}

// Keep note positions and scoring on the same beat clock, even after tempo changes.
let run=null
const approach=2.3
function beatAt(now=performance.now()){
 const raw=run.beat+(run.paused?0:(now-run.anchor)*bpm/60000)
 return run.wait&&track[index]?Math.min(raw,track[index][2]):raw
}
function pauseRun(){
 if(!run||run.paused)return
 if(index>=endStep()&&!segment)return scorePanel()
 freezeAudio();run.beat=beatAt();run.paused=true;cancelAnimationFrame(run.frame)
 feedback(L("Paused · ▶","Pausiert · ▶"),false);update()
}
function resumeRun(){
 run.paused=false;thawAudio();run.anchor=performance.now();run.messageUntil=0
 update();fallFrame()
}
function exitRun(){
 if(!run)return
 cancelAnimationFrame(run.frame)
 silencePartner();silencePlayback();run=null;mode=0
 document.body.removeAttribute("data-practice")
 if(metronome)tick()
 document.body.classList.remove('training')
 $('roll').replaceChildren()
 $('stats').hidden=true
}
function silencePartner(){
 deadlines.delete('partner')
 parked.get('partner')?.stop();parked.delete('partner')
 clearTimeout(partTimers.partner)
 release('partner')
}
function accompany(){
 if(!run.hand||run.played===index)return
 const step=track[index],bass=run.hand==='right',n=step[bass?3:0]
 if(!n)return
 run.played=index
 silencePartner()
 transportAudio().resume()
 strike('partner',n)
 schedule('partner',(step[bass?5:4]??step[1])*52.8/bpm,()=>release('partner'))
}
function startRun(from=0,wait=false,hand=''){
 round=1
 closeVideo();stop();exitRun();audio()
 if(hand&&!both){mode=0;setHands(true)}
 from=inRange(from)
 if(hand&&!track.slice(from,endStep()).some(step=>step[hand==='left'?3:0])){
  from=firstStep()
  if(!track.slice(from,endStep()).some(step=>step[hand==='left'?3:0])){
   mode=0;draw()
   return panel(L('No notes for this hand','Keine Noten für diese Hand'),L('Choose a longer loop or the other hand.','Wähle einen längeren Abschnitt oder die andere Hand.'))
  }
 }
 document.body.dataset.practice=hand
 mode=3;index=from;octave=0;if(label!==3)label=0
 document.body.classList.add('training')
 $('stats').hidden=false
 run={wait,hand,anchor:performance.now(),beat:track[from][2]-approach*bpm/60,from,paused:false,hits:0,perfect:0,misses:0,streak:0,best:0,wrong:0,tiles:new Map(),messageUntil:0}
 run.count=track.slice(from,endStep()).filter(step=>assigned(step).length).length
 if(metronome)tick()
 draw()
 $('view').scrollIntoView({block:'start'})
 fallFrame()
}
function feedback(text,good){
 $('verdict').textContent=text
 $('verdict').classList.toggle('good',good)
 run.messageUntil=performance.now()+470
}
function margin(i){
 const gap=Math.min(track[i][1],track[i-1]?.[1]||1)*60000/bpm
 return Math.min(215,gap*.47)
}
function advance(hit){
 if(hit===true){
  run.hits++;run.streak++;run.best=Math.max(run.best,run.streak)
 }else if(hit===false){
  run.misses++;run.streak=0;feedback(L("Missed","Verpasst"),false)
 }
 for(const n of pitches(track[index]))removeTile(index,n)
 collected.clear()
 index++
 update()
}
function removeTile(i,n){
 const id=i+'-'+n
 run.tiles.get(id)?.remove()
 run.tiles.delete(id)
 keys[n]?.classList.remove('target')
}
function expire(beat){
 while(index<endStep()){
  const late=(beat-track[index][2])*60000/bpm
  if(late<0)return
  if(!assigned(track[index]).length){
   accompany()
   if(run.wait){run.beat=track[index][2];run.anchor=performance.now()}
   advance(null)
   continue
  }
  if(run.wait)return
  accompany()
  if(late<=margin(index))return
  advance(false)
 }
}
function judge(n){
 if(!run||run.paused)return
 const beat=beatAt()
 expire(beat)
 if(index>=endStep()||!assigned(track[index]).length)return
 const at=track[index][2]
 const delta=(beat-at)*60000/bpm
 if(collected.has(n))return
 const correct=assigned(track[index]).includes(n)
 if(!correct||(!run.wait&&delta < -margin(index))){
  run.streak=0;run.wrong++
  feedback(!correct?L("Play ","Spiele ")+targets():L("Too early","Zu früh"),false)
  return
 }
 accompany()
 collected.add(n)
 removeTile(index,n)
 if(remaining().length){
  feedback(L("Next · ","Noch ")+targets(),true)
  return
 }
 if(run.wait){
  run.beat=at;run.anchor=performance.now()
  feedback(L("Correct!","Richtig!"),true)
  advance(true)
  return
 }
 const perfect=Math.abs(delta)<=Math.min(85,margin(index)*.6)
 if(perfect)run.perfect++
 feedback(perfect?L("Perfect!","Perfekt!"):delta<0?L("Good · early","Gut · etwas früh"):L("Good · late","Gut · etwas spät"),true)
 advance(true)
}
function scorePanel(){
 const {hits,perfect,misses,best,wrong,from,wait,hand}=run
 exitRun();update()
 const accuracy=hits+misses?Math.round(100*hits/(hits+misses+wrong)):0
 panel(L("Your results","Dein Ergebnis"),`<div class="summary"><strong>${accuracy} %</strong>
 <p>${hits}${L(' of ',' von ')}${hits+misses}${L(' steps complete',' Schritten geschafft')}</p>
 <small>${wait?'':perfect+L(" perfect · "," perfekt · ")+misses+L(" missed · "," verpasst · ")}${wrong}${L(' wrong keys',' Fehlanschläge')}</small>
 <p>${L('Best streak','Beste Serie:')} ${best}</p></div>
 <button id="again" aria-pressed="true">${L('Try again ·','Noch einmal ·')} ${bpm} BPM</button>
 <button id="slower" ${bpm<=40?'disabled':''}>${L('Retry slower ·','Langsamer üben ·')} ${Math.max(40,Math.round(bpm*.8))} BPM</button>`)
 $('again').onclick=()=>{dialog.close();startRun(from,wait,hand)}
 if(hand){
  for(const [next,title] of [[hand==='left'?'right':'left',L("Switch hands","Hand wechseln")],['',L("Practice both hands","Beide Hände üben")]]){
   const b=document.createElement('button')
   b.textContent=title
   b.onclick=()=>{dialog.close();startRun(0,wait,next)}
   $('options').append(b)
  }
 }
 $('slower').onclick=()=>{bpm=Math.max(40,Math.round(bpm*.8));if(metronome)tick();$('again').click()}
}
function fallFrame(){
 const now=performance.now(),beat=beatAt(now)
 expire(beat)
 if(index>=endStep()){
  if(segment)return repeatPractice()
  if(held.has('partner')){
   run.frame=requestAnimationFrame(fallFrame)
   return
  }
  return scorePanel()
 }
 const pulse=Math.floor(beat-track[run.from][2])
 if(run.pulse!==pulse&&metronome)clickBeat()
 run.pulse=pulse
 const rate=60/bpm
 const area=$('roll')
 const height=area.clientHeight
 const lead=Math.min(approach,height*rate/46)
 const speed=height/lead
 if(now>=run.messageUntil){
  $('verdict').classList.remove('good')
  $('verdict').textContent=remaining().length?(run.wait&&beat===track[index][2]?L("Play ","Spiele "):'')+targets():L("Piano playing …","Piano spielt …")
 }
 $('points').textContent=(segment?'↻ '+round+' · ':'')+run.hits+' / '+run.count
 $('combo').textContent=run.hand?(run.hand==='left'?L("Left","Links"):L("Right","Rechts")):run.wait?(beat===track[index][2]?L("Waiting","Wartet"):L("Practice","Üben")):L("Streak ","Serie ")+run.streak
 const soon=(track[index][2]-beat)*rate<.18
 for(const n of remaining())keys[n].classList.toggle('target',soon)
 for(let i=index;i<endStep();i++){
  const event=track[i],seconds=(event[2]-beat)*rate
  if(seconds>lead)break
  for(const n of pitches(event)){
   if(i===index&&collected.has(n))continue
   const id=i+'-'+n
   let tile=run.tiles.get(id)
   if(!tile){
    const k=keys[n],left=n<60
    const duration=event[left?5:4]??event[1]
    tile=document.createElement('span')
    tile.className='tile'+(left?' bass':!white(n)?' sharp':'')
    const auto=!assigned(event).includes(n)
    if(auto)tile.classList.add('auto')
    tile.textContent=auto?'♪':label===3?keyName(n):k.textContent||note(n)
    tile.style.left=(k.offsetLeft+k.offsetWidth/2)+'px'
    tile.style.width=Math.max(11,Math.min(54,k.offsetWidth*.85))+'px'
    tile.style.height=Math.max(17,Math.min(height*.68,duration*rate*speed-6))+'px'
    area.append(tile);run.tiles.set(id,tile)
   }
   tile.style.transform='translate(-50%,'+(-Math.max(0,seconds)*speed)+'px)'
  }
 }
 run.frame=requestAnimationFrame(fallFrame)
}
