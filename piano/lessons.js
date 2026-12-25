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
 return run.beat+(run.paused?0:(now-run.anchor)*bpm/60000)
}
function pauseRun(){
 if(!run||run.paused)return
 run.beat=beatAt();run.paused=true;cancelAnimationFrame(run.frame)
 feedback('Pausiert · ▶',false);update()
}
function resumeRun(){
 run.paused=false;run.anchor=performance.now();run.messageUntil=0
 update();fallFrame()
}
function exitRun(){
 if(!run)return
 cancelAnimationFrame(run.frame)
 run=null;mode=0
 if(metronome)tick()
 document.body.classList.remove('training')
 $('roll').replaceChildren()
 $('stats').hidden=true
}
function startRun(from=0){
 stop();exitRun();audio()
 mode=3;index=from;octave=0;label=0
 document.body.classList.add('training')
 $('stats').hidden=false
 run={anchor:performance.now(),beat:track[from][2]-approach*bpm/60,from,paused:false,hits:0,perfect:0,misses:0,streak:0,best:0,wrong:0,tiles:new Map(),messageUntil:0}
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
 if(hit){
  run.hits++;run.streak++;run.best=Math.max(run.best,run.streak)
 }else{
  run.misses++;run.streak=0;feedback('Verpasst',false)
 }
 run.tiles.get(index)?.remove();run.tiles.delete(index)
 index++
 update()
}
function expire(beat){
 while(index<track.length&&(beat-track[index][2])*60000/bpm>margin(index))advance(false)
}
function judge(n){
 if(!run||run.paused)return
 const beat=beatAt()
 expire(beat)
 if(index===track.length)return
 const [target,,at]=track[index]
 const delta=(beat-at)*60000/bpm
 if(n!==target||delta < -margin(index)){
  run.streak=0;run.wrong++
  feedback(n!==target?'Andere Taste':'Zu früh',false)
  return
 }
 const perfect=Math.abs(delta)<=Math.min(85,margin(index)*.6)
 if(perfect)run.perfect++
 feedback(perfect?'Perfekt!':delta<0?'Gut · etwas früh':'Gut · etwas spät',true)
 advance(true)
}
function scorePanel(){
 const {hits,perfect,misses,best,wrong,from}=run
 exitRun();update()
 const accuracy=Math.round(100*hits/(hits+misses+wrong))
 panel('Dein Ergebnis',`<div class="summary"><strong>${accuracy} %</strong>
 <p>${hits} von ${hits+misses} Noten getroffen</p>
 <small>${perfect} perfekt · ${misses} verpasst · ${wrong} Fehlanschläge</small>
 <p>Beste Serie: ${best}</p></div>
 <button id="again" aria-pressed="true">Noch einmal · ${bpm} BPM</button>
 <button id="slower" ${bpm<=40?'disabled':''}>Langsamer üben · ${Math.max(40,Math.round(bpm*.8))} BPM</button>`)
 $('again').onclick=()=>{dialog.close();startRun(from)}
 $('slower').onclick=()=>{bpm=Math.max(40,Math.round(bpm*.8));if(metronome)tick();$('again').click()}
}
function fallFrame(){
 const now=performance.now(),beat=beatAt(now)
 expire(beat)
 if(index===track.length)return scorePanel()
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
  $('verdict').textContent='Nächste Note · '+note(track[index][0])
 }
 $('points').textContent=run.hits+' / '+(track.length-run.from)
 $('combo').textContent='Serie '+run.streak
 const soon=(track[index][2]-beat)*rate<.18
 const next=keys[track[index][0]]
 next.classList.toggle('target',soon)
 for(let i=index;i<track.length;i++){
  const [n,duration,at]=track[i],seconds=(at-beat)*rate
  if(seconds>lead)break
  let tile=run.tiles.get(i)
  if(!tile){
   const k=keys[n]
   tile=document.createElement('span')
   tile.className=white(n)?'tile':'tile sharp'
   tile.textContent=k.textContent||note(n)
   tile.style.left=(k.offsetLeft+k.offsetWidth/2)+'px'
   tile.style.width=Math.max(18,Math.min(54,k.offsetWidth*.85))+'px'
   tile.style.height=Math.max(17,Math.min(height*.68,duration*rate*speed-6))+'px'
   area.append(tile);run.tiles.set(i,tile)
  }
  tile.style.transform='translate(-50%,'+(-Math.max(0,seconds)*speed)+'px)'
 }
 run.frame=requestAnimationFrame(fallFrame)
}
