const $=id=>document.getElementById(id)
function pref(key,fallback){
 try{return JSON.parse(localStorage.getItem('nocturne-'+key))??fallback}catch{return fallback}
}
function savePref(key,val){try{localStorage.setItem('nocturne-'+key,JSON.stringify(val))}catch{}}
const german=pref('language','en')==='de'
const L=(en,de)=>german?de:en
document.documentElement.lang=L('en','de')
function translatePage(){
 const labels={
 'Virtuelles Piano':'Virtual Piano','Design und Effekte':'Themes and effects','Design':'Theme','Ton aus':'Mute','Ton an':'Unmute','Lautstärke':'Volume','Spielanleitung':'How to play','Vollbild':'Fullscreen','Klaviatur':'Piano keyboard','Konzertflügel':'Grand piano','Metronom':'Metronome','Tasten':'Keys','Spielweise':'Playing style','1 Hand':'1 hand','2 Hände':'2 hands','Links':'Left','Rechts':'Right','Oktave tiefer':'Octave down','Oktave höher':'Octave up','Zurück zum Anfang':'Restart','Vorspielen':'Play','Nächstes Lied':'Next song','Songposition':'Song position','Fallende Noten':'Falling notes','Mitspielen':'Practice','Schließen':'Close','Akkorde':'Chords','Sprache':'Language'
 }
 if(german){
  document.title='Nocturne – Kostenloses Online-Piano mit fallenden Noten und MIDI'
  document.querySelector('meta[name=description]').content='Spiele kostenlos und werbefrei Klavier. Übe mit fallenden Noten, Wartemodus und beiden Händen per Tastatur, Touchscreen oder MIDI-Piano.'
 }
 if(!german){
  document.title="Nocturne – Free Online Piano with Falling Notes & MIDI"
  for(const el of document.querySelectorAll('button,span,div,input')){
   if(labels[el.ariaLabel])el.ariaLabel=labels[el.ariaLabel]
   for(const node of el.childNodes)if(node.nodeType===3&&labels[node.data])node.data=labels[node.data]
  }
 }
 $('lang').textContent=L('DE','EN')
 $('lang').onclick=()=>{savePref('language',L('de','en'));location.reload()}
}
const profiles=['QWERTZ','QWERTY','AZERTY','Free']
let layout=pref('layout','QWERTZ'),capture=null
if(!profiles.includes(layout))layout='QWERTZ'
const mappings=pref('profiles',{[layout]:pref('mapping',{})})
function layoutName(id){return id==='Free'?L('Free bind','Frei belegen'):id}
function mapKeys(){
 const presets={
  QWERTZ:['awsedftgzhujkolpöä,.','yxcvbnm','12345678'],
  QWERTY:["awsedftgyhujkolp;',.",'zxcvbnm','12345678'],
  AZERTY:['qzsedftgyhujkolpmù;:','wxcvbn,',"&é\"'(-è_"]
 }
 const shift=layout==='Free'?0:12*octave
 const keyMap={}
 if(presets[layout]){
  const [upper,lower,digits]=presets[layout]
  Array.from(upper).forEach((k,i)=>keyMap[k]=60+shift+i)
  const natural=[0,2,4,5,7,9,11]
  Array.from(lower).forEach((k,i)=>keyMap[k]=48+shift+natural[i])
  Array.from(layout==='AZERTY'?'riça':'ri90').forEach((k,i)=>keyMap[k]=[49,51,54,58][i]+shift)
  Array.from(digits).forEach((k,i)=>keyMap[k]=i===7?56+shift:36+shift+natural[i])
 }
 const changes=mappings[layout]||{}
 for(const [k,n] of Object.entries(keyMap))if(Object.hasOwn(changes,n-shift))delete keyMap[k]
 for(const [n,k] of Object.entries(changes))if(k)keyMap[k]=Number(n)+shift
 return keyMap
}
function editKeys(){
 panel(L('Keyboard','Tastatur'),`
  <div id="profiles"></div>
  <p id="keyHelp"></p>
  <select id="binding" aria-label="Note"></select><button id="listen"></button>
  <small id="bindStatus" aria-live="polite"></small>
  <details><summary>${L('Current bindings','Aktuelle Belegung')}</summary><div id="mapped"></div></details>
  <div class="row"><button id="resetMap"></button><button id="keysDone" aria-pressed="true">${L('Done','Fertig')}</button></div>`)
 const picker=$('binding')
 function refresh(pitch=60){
  capture=null;label=0;octave=0;draw()
  picker.replaceChildren();$('mapped').replaceChildren()
  for(let n=21;n<=108;n++){
   const k=Object.keys(bindings).find(key=>bindings[key]===n)
   picker.add(new Option(note(n)+'   ·   '+(k?.toUpperCase()||'—'),n))
   if(k){
    const btn=document.createElement('button')
    btn.textContent=note(n)+' · '+k.toUpperCase()
    btn.onclick=()=>{picker.value=n;picker.onchange()}
    $('mapped').append(btn)
   }
  }
  picker.value=pitch
  for(const btn of $('profiles').children)btn.setAttribute('aria-pressed',btn.dataset.profile===layout)
  $('keyHelp').textContent=(layout==='Free'?L('Start blank. All 88 notes are available. ','Starte leer. Alle 88 Töne sind verfügbar. '):'')+L('Select a note and press a character. Backspace clears it. Each layout is saved separately.','Wähle eine Note und drücke eine Zeichentaste. Die Rücktaste löscht sie. Jedes Layout wird separat gespeichert.')
  $('listen').textContent=L('Assign a key','Taste zuweisen')
  $('resetMap').textContent=layout==='Free'?L('Clear all','Alle löschen'):L('Reset layout','Zurücksetzen')
  savePref('layout',layout);savePref('profiles',mappings)
 }
 for(const id of profiles){
  const btn=document.createElement('button')
  btn.dataset.profile=id;btn.textContent=layoutName(id)
  btn.onclick=()=>{layout=id;$('bindStatus').textContent='';refresh()}
  $('profiles').append(btn)
 }
 $('keysDone').onclick=()=>dialog.close()
 $('resetMap').onclick=()=>{mappings[layout]={};refresh();$('bindStatus').textContent=''}
 picker.onchange=$('listen').onclick=()=>{
  capture=+picker.value
  $('listen').focus()
  $('listen').textContent=note(capture)+' · '+L('Press a key…','Taste drücken…')
  $('bindStatus').textContent=''
 }
 dialog.onkeydown=e=>{
  if(!$('binding')||!capture||e.key==='Escape'||e.key==='Tab'||e.ctrlKey||e.altKey||e.metaKey)return
  e.preventDefault()
  const key=e.key.toLowerCase(),n=capture
  if(e.repeat||(key.length!==1||key===' ')&&key!=='backspace')return
  const old=bindings[key],edits=mappings[layout]??={}
  if(old&&old!==n)edits[old]=Object.keys(bindings).find(k=>bindings[k]===n)||''
  edits[n]=key==='backspace'?'':key
  refresh(n)
  $('bindStatus').textContent=note(n)+' → '+(edits[n].toUpperCase()||'—')+(old&&old!==n?' · '+note(old)+' → '+(edits[old].toUpperCase()||'—'):'')
 }
 refresh()
}
let segment=null,round=1
function firstStep(){return segment?track.findIndex(t=>t[2]>=segment.a):0}
function endStep(){return segment?track.findLastIndex(t=>t[2]<segment.b)+1:track.length}
function inRange(i){return i>=firstStep()&&i<endStep()?i:firstStep()}
function loopPanel(){
 if(playing)stop()
 update()
 const melody=track[0]?.[6]?track:parseScore(songs[current][3])
 const last=melody.length-1
 let a=segment?melody.findIndex(t=>t[2]===segment.a):Math.max(0,melody.findLastIndex(t=>t[2]<=(track[index]?.[2]??0)))
 let b=segment?melody.findLastIndex(t=>t[2]<segment.b):Math.min(last,a+7)
 panel(L('Loop a passage','Abschnitt wiederholen'),`
 <p>${L('Choose the first and last melody notes. The same bars repeat with either hand.','Wähle die erste und letzte Melodienote. Beide Hände üben denselben Abschnitt.')}</p>
 <div class="row"><button id="opening">${L('Opening','Anfang')}</button><button id="phrase">${L('Next phrase','Nächste Phrase')}</button></div>
 <label for="pointA">A <output id="textA"></output></label><input id="pointA" type="range" min="0" max="${last}">
 <label for="pointB">B <output id="textB"></output></label><input id="pointB" type="range" min="0" max="${last}">
 <p id="snippet"></p>
 <button id="applyLoop" aria-pressed="true">${L('Loop this section','Abschnitt wiederholen')}</button>
 <button id="removeLoop">${L('Play full song','Ganzes Lied')}</button>`)
 function show(){
  for(const [id,i] of [['A',a],['B',b]]){
   $('point'+id).value=i;$('point'+id).style.setProperty('--v',100*i/last+'%')
   $('text'+id).textContent='#'+(i+1)+' · '+note(melody[i][0]??melody[i][3])+' · '+time(melody[i][2])
  }
  $('snippet').textContent=melody.slice(a,Math.min(a+12,b+1)).map(t=>note(t[0]??t[3])).join('  ')+(b-a>=12?' …':'')
 }
 $('pointA').oninput=e=>{a=+e.target.value;b=Math.max(a,b);show()}
 $('pointB').oninput=e=>{b=+e.target.value;a=Math.min(a,b);show()}
 $('opening').onclick=()=>{a=0;b=Math.min(last,7);show()}
 $('phrase').onclick=()=>{a=b===last?0:b+1;b=Math.min(last,a+7);show()}
 function apply(enabled){
  segment=enabled?{a:melody[a][2],b:melody[b+1]?.[2]??total,description:(a+1)+'–'+(b+1)}:null
  round=1;dialog.close();seek(firstStep())
 }
 $('applyLoop').onclick=()=>apply(true)
 $('removeLoop').onclick=()=>apply(false)
 show()
}
function loopBadge(){
 $('loop').textContent=segment?'↻ '+segment.description:'↻ Loop'
 $('loop').setAttribute('aria-pressed',!!segment)
 $('seek').min=firstStep();$('seek').max=endStep()-1
}
function repeatPractice(){
 round++
 const next=firstStep()
 collected.clear()
 run.from=index=next
 run.beat=track[next][2]-.95*bpm/60
 run.anchor=performance.now()
 run.played=-1
 run.hits=run.misses=run.perfect=run.streak=run.wrong=run.best=0
 run.credit=run.shortened=run.durationScore=run.durationCount=run.early=run.late=0
 run.count=track.slice(next,endStep()).filter(step=>assigned(step).length).length
 update()
 run.frame=requestAnimationFrame(fallFrame)
}
let chord=null
function chordMenu(){
 if(playing)stop()
 panel(L('Learn chords','Akkorde lernen'),`
 <p>${L('Hold all the highlighted keys together. Try C, G, Am and F in sequence.','Halte die markierten Tasten gleichzeitig. Probiere C, G, Am und F nacheinander.')}</p>
 <div class="row"><select id="root" aria-label="${L('Root','Grundton')}"></select>
 <select id="quality" aria-label="${L('Type','Typ')}"></select></div>
 <button id="hear">${L('Hear chord','Akkord anhören')}</button><button id="train" aria-pressed="true">${L('Practice chord','Akkord üben')}</button>
 <button id="progression">${L('Practice C → G → Am → F','C → G → Am → F üben')}</button>`)
 notes.forEach((v,i)=>$('root').add(new Option(v,i)))
 const types=[[L('Major','Dur'),[0,4,7]],[L('Minor','Moll'),[0,3,7]],['7',[0,4,7,10]],['maj7',[0,4,7,11]],['m7',[0,3,7,10]],['sus4',[0,5,7]]]
 types.forEach(([s],i)=>$('quality').add(new Option(s,i)))
 function build(root=+$('root').value,type=+$('quality').value){
  const intervals=types[type][1]
  return {name:notes[root]+' '+types[type][0],tones:intervals.map(i=>60+root+i).map(n=>n>79?n-12:n).sort((a,b)=>a-b)}
 }
 $('hear').onclick=()=>{for(const n of build().tones)setTimeout(voice(n),1100)}
 function begin(list){
  closeVideo()
  stop();exitRun();dialog.close();mode=4;octave=0;label=midiInput.connected?3:0;chord={list,pos:0};draw()
 }
 $('train').onclick=()=>begin([build()])
 $('progression').onclick=()=>begin([build(0,0),build(7,0),build(9,1),build(5,0)])
}
function checkChord(){
 if(!chord||!chord.list[chord.pos])return
 const {name,tones}=chord.list[chord.pos]
 const down=new Set(Array.from(held.values(),v=>v.n))
 const ok=tones.every(n=>down.has(n))&&down.size===tones.length
 document.querySelectorAll('.target').forEach(k=>k.classList.remove('target'))
 for(const n of tones)keys[n]?.classList.add('target')
 $('hint').textContent=(ok?'✓ ':'')+name+'  ·  '+tones.map(n=>midiInput.connected?note(n):note(n)+' ('+keyName(n)+')').join('  ')
 if(ok&&chord.list.length>1&&!chord.timer){
  const session=chord

  chord.timer=setTimeout(()=>{
   session.timer=null
   if(mode!==4||chord!==session)return
   if(++chord.pos===chord.list.length){mode=0;finish()}else checkChord()
  },550)
 }
}
