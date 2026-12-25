// Notes use C4 as middle C. A prime raises the octave, a comma lowers it.
// Durations in beats: 2 = half, . = dotted, each dash adds a beat.
const elise='E\' D#\' E\' D#\' E\' B D\' C\' A--- C E A B--- E G# B C\'--- E'
const songs=[
 ['Ode an die Freude','Ludwig van Beethoven',96,'EEFGGFEDCCDEE.D2D- EEFGGFEDCCDED.C2C- DDECD2E2FECD2E2FEDCDG- EEFGGFEDCCDED.C2C-','Leicht'],
 ['Für Elise','Ludwig van Beethoven',132,elise+" E' D#' E' D#' E' B D' C' A--- C E A B--- E C' B A--- C' D' E'-- G F' E' D'-- F E' D' C'-- E D' C' B--- E "+elise+" E' D#' E' D#' E' B D' C' A--- C E A B--- E C' B A-----",'For Alice · Hauptthema'],
 ['Funkel, funkel, kleiner Stern','Traditionell',105,'CCGGAAG- FFEEDDC- GGFFEED- GGFFEED- CCGGAAG- FFEEDDC-','Leicht'],
 ['Bruder Jakob','Traditionell',110,'CDECCDEC EFG-EFG- G2A2G2F2ECG2A2G2F2EC CGC-CGC-','Leicht'],
 ['London Bridge','Traditionell',90,'G.F2GABC\'-A- B-G-A-F- G.F2GABC\'-A- D-GEC---','Leicht'],
 ['Amazing Grace','Traditionell',76,"C F-A2F2 A-G F-D C-- C F-A2F2 A-G C'-- A C'-A2F2 A2F2FD C-- C F-A2F2 A-G F---",'Leicht'],
 ['Morgenstimmung','Edvard Grieg',94,"GE DC DE GE DC DE GAGA E- G- E- DC DE G---",'Hauptthema'],
 ['Menuett in G','Christian Petzold',88,"D' G2 A2 B2 C'2 D' G G E' C'2 D'2 E'2 F#'2 G' G G C' D'2 C'2 B2 A2 B C'2 B2 A2 G2 F# G2 A2 B2 G2 A--",'Hauptthema'],
 ['Jingle Bells','James Lord Pierpont',120,'EEE-EEE-EGCD E--- FFFFFEEEEDDE D-G- EEE-EEE-EGCDE--- FFFFFEEEGGFDC---','Refrain'],
 ['Laternen am See','Nocturne',78,"E2 G2 A- G E D- C- E2 G2 A- C' A G--- G2 A2 D'- C' A G-E- D2 E2 G- E D C---",'Eigene Ballade']
]
function parseScore(score){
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
 '0A 3C 5G 7C 9A 12F 14C 18G 21F 23C 27G 30C 31G 32C'
]
let both=false
const collected=new Set()
function arrange(melody,song){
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
 const times=[...bass.keys()]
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
 both=value;octave=0
 track=arrange(parseScore(songs[current][3]),current)
 index=track.findLastIndex(step=>step[2]<=at)
 $('seek').max=track.length-1
 if(wasMode===3)return startRun(index,wait)
 draw()
 if(wasPlaying){playing=true;step()}
}

function customSong(){
 panel('Eigene Melodie',`<p>Gib 2 bis 256 Noten von C4 bis G5 ein. Ein Bindestrich verlängert eine Note um einen Schlag. Ein # erhöht sie um einen Halbton.</p>
 <textarea id="melody" aria-label="Noten" rows="4" placeholder="C4 E4 G4 C5- G4 E4 C4--" maxlength="1800"></textarea>
 <small id="error" role="alert">Deine Melodie bleibt in diesem Tab.</small>
 <button id="useMelody" aria-pressed="true">Melodie laden</button>`)
 $('melody').value=customSong.last||''
 $('useMelody').onclick=()=>{
  const text=$('melody').value.trim().toUpperCase()
  const tokens=text.split(/\s+/)
  if(tokens.length<2||tokens.length>256||tokens.some(t=>!/^([A-G]#?4|[A-F]#?5|G5)-{0,3}$/.test(t))){
   $('error').textContent='Bitte 2 bis 256 Noten mit Leerzeichen eingeben, z. B. C4 D#4 G4-'
   return
  }
  customSong.last=text
  const score=tokens.map(t=>t.replace('4','').replace('5',"'")).join(' ')
  const entry=['Meine Melodie','Eigene Noten',80,score,'Zum Üben']
  if(songs.at(-1)[0]===entry[0])songs.pop()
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
 if(index===track.length)return scorePanel()
 silencePartner();run.beat=beatAt();run.paused=true;cancelAnimationFrame(run.frame)
 feedback('Pausiert · ▶',false);update()
}
function resumeRun(){
 run.paused=false;run.anchor=performance.now();run.messageUntil=0
 update();fallFrame()
}
function exitRun(){
 if(!run)return
 cancelAnimationFrame(run.frame)
 silencePartner();run=null;mode=0
 document.body.removeAttribute("data-practice")
 if(metronome)tick()
 document.body.classList.remove('training')
 $('roll').replaceChildren()
 $('stats').hidden=true
}
function silencePartner(){
 clearTimeout(partTimers.partner)
 release('partner')
}
function accompany(){
 if(!run.hand||run.played===index)return
 const step=track[index],bass=run.hand==='right',n=step[bass?3:0]
 if(!n)return
 run.played=index
 silencePartner()
 strike('partner',n)
 partTimers.partner=setTimeout(()=>release('partner'),(step[bass?5:4]??step[1])*52800/bpm)
}
function startRun(from=0,wait=false,hand=''){
 stop();exitRun();audio()
 if(hand&&!both){mode=0;setHands(true)}
 if(hand&&!track.slice(from).some(step=>step[hand==='left'?3:0]))from=0
 document.body.dataset.practice=hand
 mode=3;index=from;octave=0;if(label!==3)label=0
 document.body.classList.add('training')
 $('stats').hidden=false
 run={wait,hand,anchor:performance.now(),beat:track[from][2]-approach*bpm/60,from,paused:false,hits:0,perfect:0,misses:0,streak:0,best:0,wrong:0,tiles:new Map(),messageUntil:0}
 run.count=track.slice(from).filter(step=>assigned(step).length).length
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
  run.misses++;run.streak=0;feedback('Verpasst',false)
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
 while(index<track.length){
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
 if(index===track.length||!assigned(track[index]).length)return
 const at=track[index][2]
 const delta=(beat-at)*60000/bpm
 if(collected.has(n))return
 const correct=assigned(track[index]).includes(n)
 if(!correct||(!run.wait&&delta < -margin(index))){
  run.streak=0;run.wrong++
  feedback(!correct?'Spiele '+targets():'Zu früh',false)
  return
 }
 accompany()
 collected.add(n)
 removeTile(index,n)
 if(remaining().length){
  feedback('Noch '+targets(),true)
  return
 }
 if(run.wait){
  run.beat=at;run.anchor=performance.now()
  feedback('Richtig!',true)
  advance(true)
  return
 }
 const perfect=Math.abs(delta)<=Math.min(85,margin(index)*.6)
 if(perfect)run.perfect++
 feedback(perfect?'Perfekt!':delta<0?'Gut · etwas früh':'Gut · etwas spät',true)
 advance(true)
}
function scorePanel(){
 const {hits,perfect,misses,best,wrong,from,wait,hand}=run
 exitRun();update()
 const accuracy=hits+misses?Math.round(100*hits/(hits+misses+wrong)):0
 panel('Dein Ergebnis',`<div class="summary"><strong>${accuracy} %</strong>
 <p>${hits} von ${hits+misses} Schritten geschafft</p>
 <small>${wait?'':perfect+' perfekt · '+misses+' verpasst · '}${wrong} Fehlanschläge</small>
 <p>Beste Serie: ${best}</p></div>
 <button id="again" aria-pressed="true">Noch einmal · ${bpm} BPM</button>
 <button id="slower" ${bpm<=40?'disabled':''}>Langsamer üben · ${Math.max(40,Math.round(bpm*.8))} BPM</button>`)
 $('again').onclick=()=>{dialog.close();startRun(from,wait,hand)}
 if(hand){
  for(const [next,title] of [[hand==='left'?'right':'left','Hand wechseln'],['','Beide Hände üben']]){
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
 if(index===track.length){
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
  $('verdict').textContent=remaining().length?(run.wait&&beat===track[index][2]?'Spiele ':'')+targets():'Piano spielt …'
 }
 $('points').textContent=run.hits+' / '+run.count
 $('combo').textContent=run.hand?(run.hand==='left'?'Links':'Rechts'):run.wait?(beat===track[index][2]?'Wartet':'Üben'):'Serie '+run.streak
 const soon=(track[index][2]-beat)*rate<.18
 for(const n of remaining())keys[n].classList.toggle('target',soon)
 for(let i=index;i<track.length;i++){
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
