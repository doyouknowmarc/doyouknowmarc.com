translatePage()
$('films').textContent=L('Films','Filme')
$('films').onclick=filmMenu
$('anime').onclick=animeMenu
$('chords').onclick=chordMenu
$('loop').onclick=loopPanel
const paths={
 palette:'M12 2a10 10 0 1 0 0 20c4 0 0-5 3-6s7 1 7-5c0-5-5-9-10-9zM6 12h.2M9 7h.2M14 6h.2M18 10h.2',
 rain:'M4 3v8m5-5v10m5-13v5m5 1v7M2 21h20',
 logo:'M2 10v4 M6 6v12 M10 3v18 M14 7v10 M18 5v14 M22 10v4',
 down:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18 18 6',
 volume:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8M18 5q7 7 0 14',
 silent:'M11 4 5 9H2v6h3l6 5z M16 10l5 5m0-5-5 5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2M12 17h.01',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 piano:'M3 4h18v16H3zM7 4v9m1-9v9m4 0v7m4-16v9m1-9v9M8 13v7m8-7v7',
 waves:'M2 12h3l3-8 4 16 4-15 3 7h3',
 metro:'M10 3h4l6 18H4zM12 16l8-11M6 16h12',
 keyboard:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 16h8',
 music:'M9 17V6l11-3v11M9 17a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0 M20 14a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
 restart:'M6 5v14M19 5 9 12l10 7z',next:'M18 5v14M5 5l10 7-10 7z',
 play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='logo'?2.6:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
const dialog=document.querySelector('dialog')
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function panel(title,html=''){
 pauseRun()
 $('heading').textContent=title
 $('options').innerHTML=html
 dialog.showModal()
}
function choose(title,items,selected,action){
 panel(title)
 items.forEach((item,i)=>{
  let b=document.createElement('button')
  b.innerHTML=item;b.setAttribute('aria-pressed',selected===i)
  b.onclick=()=>{dialog.close();action(i)}
  $('options').append(b)
 })
}
const notes='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const note=n=>notes[n%12]+(Math.floor(n/12)-1)
let ctx,master,transport,playbackBus,sound=0,spacePedal=false,sustain=false,previous=72
$('sustain').setAttribute('aria-pressed',false)
const bank=new Map(),held=new Map(),pedal=new Set()
// Request the media route only when the player interacts with the piano.
function playbackRoute(){
 try{
  if(navigator.audioSession&&navigator.audioSession.type!=='playback')
   navigator.audioSession.type='playback'
 }catch{} // Older WebKit versions only expose the default route.
}
function wake(engine){
 if(engine&&engine.state!=='running'&&engine.state!=='closed')
  engine.resume().catch(()=>{}) // A subsequent tap can unlock an interrupted context.
}
function unlockPiano(){
 playbackRoute()
 wake(ctx)
 // Never restart the frozen song clock when someone plays live keys.
 if(playing||run&&!run.paused)wake(transport)
}
for(const event of ['pointerdown','pointerup','touchend','keydown','click']){
 document.addEventListener(event,unlockPiano,{capture:true,passive:true})
}
function audio(preload=false){
 if(!ctx){
  ctx=new AudioContext({latencyHint:'interactive'})
  master=ctx.createGain();master.connect(ctx.destination);volume()
  for(let n of Array.from({length:30},(_,i)=>21+3*i).sort((a,b)=>Math.abs(a-66)-Math.abs(b-66))){
   fetch(window.samples?.[n] || 'sounds/'+note(n).replace('♯','s')+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>bank.set(n,b)).catch(()=>{})
  }
 }
 if(!preload)wake(ctx)
}
audio(true)
function volume(){
 const v=+$('volume').value
 if(playbackBus)playbackBus.gain.value=v*.004
 if(master)master.gain.setTargetAtTime(v*.004,ctx.currentTime,.01)
 $('mute').innerHTML=icon(v?'volume':'silent')
 $('mute').ariaLabel=v?L("Mute","Ton aus"):L("Unmute","Ton an")
 $('volume').style.setProperty('--v',v+'%')
}
volume()
$('volume').oninput=volume
$('mute').onclick=()=>{let r=$('volume');if(+r.value){previous=r.value;r.value=0}else r.value=previous;volume()}
// A separate clock freezes the actual sample position, oscillator phase and
// release tails without suspending the live keyboard.
function transportAudio(){
 if(!transport)transport=new AudioContext({latencyHint:'interactive'})
 if(!playbackBus){
  playbackBus=transport.createGain()
  playbackBus.gain.value=+$('volume').value*.004
  playbackBus.connect(transport.destination)
 }
 return transport
}
function silencePlayback(){
 if(!playbackBus)return
 playbackBus.disconnect()
 playbackBus=null
}
function voice(n,automatic,velocity=96){
 audio()
 const engine=automatic?transportAudio():ctx
 let out=engine.createGain(),t=engine.currentTime,sources=[],base=Math.round(n/3)*3
 out.gain.value=(velocity/96)**1.25
 out.connect(automatic?playbackBus:master)
 if(!sound&&bank.has(base)){
  let src=engine.createBufferSource();src.buffer=bank.get(base)
  src.playbackRate.value=2**((n-base)/12);src.connect(out);src.start();sources.push(src)
 }else{
  let spectrum=[[1,.45,.2,.09,.05,.04],[1,.18,.03,.14],[1,.5,.08,.3,.16,.04]][sound]
  spectrum.forEach((a,i)=>{
   let src=engine.createOscillator(),g=engine.createGain()
   src.frequency.value=440*2**((n-69)/12)*(i+1)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.44,t+.007)
   if(sound!==2)g.gain.setTargetAtTime(0,t+.01,1.6/(1+i))
   src.connect(g).connect(out);src.start();sources.push(src)
  })
 }
 return (now=engine.currentTime)=>{
  out.gain.setTargetAtTime(0,now,.075)
  sources.forEach(src=>src.stop(now+.55))
 }
}
function flush(){pedal.forEach(stop=>stop());pedal.clear()}
let midiSound=pref('midiSound',true)
function sustained(){return sustain||spacePedal||midiInput.sustain}
function updatePedal(){
 $('sustain').setAttribute('aria-pressed',sustained())
 if(!sustained())flush()
}
$('sustain').onclick=()=>{sustain=!sustain;updatePedal()}
const instruments=[L("Grand piano","Konzertflügel"),L("Electric piano","E-Piano"),L("Organ","Orgel")]
$('sound').onclick=()=>choose('Instrument',instruments,sound,i=>{
 flush();sound=i;$('sound').childNodes[1].textContent=instruments[i]
})
let octave=0,label=0,keys={},bindings={},count
const white=n=>!notes[n%12].includes('♯')
const layouts=[L("Computer keys","Computertasten"),L("Note names","Notennamen"),L("Hide labels","Ohne Beschriftung"),L("All 88 keys","Alle 88 Tasten")]
$('labels').onclick=()=>choose(L("Keys","Tastenansicht"),[...layouts,L('Keyboard · ','Tastatur · ')+layoutName(layout)],label,i=>{if(i===4)return editKeys();label=i;draw()})
$('solo').onclick=()=>setHands(false)
$('duet').onclick=()=>setHands(true)
function keyName(n){
 if(midiInput.connected)return note(n)
 return Object.keys(bindings).find(key=>bindings[key]===n)?.toUpperCase()||note(n)
}
function draw(){
 document.body.classList.toggle('both',both)
 $('solo').setAttribute('aria-pressed',!both)
 $('duet').setAttribute('aria-pressed',both)
 document.querySelector('.shift').hidden=both
 document.querySelector('.legend').hidden=!both
 if(run){run.tiles.clear();$('roll').replaceChildren()}
 if(mode||both)octave=0
 releaseAll();keys={};bindings={};$('keys').replaceChildren()
 count=label===3||(layout==='Free'&&Object.keys(mappings.Free||{}).some(n=>mappings.Free[n]&&(+n<48||+n>84)))?52:both?(innerWidth<700?26:36):innerWidth<600?8:innerWidth<950?15:22
 if(mode===4&&!both&&count<15)count=15
 if(count<22&&octave===0){
  const high=Math.max(...track.map(t=>t[0]))
  count=Math.max(count,Array.from({length:high-59},(_,j)=>60+j).filter(white).length+Number(!white(high)))
 }
 octave=Math.min(octave,count===22?1:count===15?2:3)
 let start=count===52?21:both?36:(count===22?48:60)+12*octave
 start=Math.max(21,Math.min(start,108-(count-1)/7*12))
 let pos=0
 bindings=mapKeys()
 for(let n=start;pos<count;n++){
  let black=!white(n),k=document.createElement('button')
  k.className='key'+(black?' dark':'')+(both&&n<60?' bass':'');k.dataset.n=n;k.ariaLabel=note(n)
  k.style.left=(pos-(black?.315:0))*100/count+'%'
  k.style.width='calc('+(black?.63:1)*100/count+'% - '+(black?0:2)+'px)'
  let letter=Object.keys(bindings).find(key=>bindings[key]===n)
  k.textContent=label===1?note(n):label===0?letter?.toUpperCase()||(!black&&n%12===0?note(n):''):label===3&&n%12===0&&innerWidth>900?note(n):''
  k.onclick=e=>{if(e.detail===0){press('access',n);setTimeout(()=>release('access'),300)}}
  keys[n]=k;$('keys').append(k);if(!black)pos++
 }
 $('lower').disabled=!!mode||octave<=-3
 $('higher').disabled=!!mode||octave>=(count===22?1:count===15?2:3)
 $('oct').textContent=L("Octave ","Oktave ")+(octave>0?'+':'')+octave
 update()
}
$('lower').onclick=()=>{octave--;draw()}
$('higher').onclick=()=>{octave++;draw()}
window.onresize=()=>{octave=Math.min(octave,innerWidth>=950?1:innerWidth>=600?2:3);draw()}
function light(n){
 let k=keys[n];if(!k)return ()=>{}
 k.classList.add('active')
 const off=()=>{if(![...held.values()].some(v=>v.n===n))k.classList.remove('active')}
 if(visuals.hit(k,n))return off
 let ray=document.createElement('div'),x=k.offsetLeft+k.offsetWidth/2
 $('effects').append(ray)
 ray.style.left=x-k.offsetWidth*.35+'px';ray.style.width=k.offsetWidth*.7+'px'
 let anim=ray.animate([{height:'0%'},{height:run?'12%':'100%'}],{duration:2100,fill:'forwards'})
 for(let i=0;i<12*visuals.power;i++){
  let p=document.createElement('em');p.style.left=x+'px';$('effects').append(p)
  p.animate([{transform:'none'},{transform:'translate('+(Math.random()-.5)*110+'px,-'+(40+Math.random()*145)+'px)',opacity:0}],500+Math.random()*850).onfinish=()=>p.remove()
 }
 return ()=>{
  if(![...held.values()].some(v=>v.n===n))k.classList.remove('active')
  anim.pause();ray.animate([{transform:'translateY(-90px)',opacity:0}],{duration:440,fill:'forwards'}).onfinish=()=>ray.remove()
 }
}
function release(id){
 const v=held.get(id);if(!v)return
 endHold(id)
 held.delete(id);v.off()
 if(mode===4&&!chord.timer)checkChord()
 if(held.has('pair-'+id))release('pair-'+id)
 if(sustained()&&sound!==2&&id!=='song'&&id!=='bass'&&id!=='partner'){
  pedal.add(v.stop)
  setTimeout(()=>{if(pedal.delete(v.stop))v.stop()},30000)
 }else v.stop()
}
function releaseAll(){for(let id of held.keys())release(id);flush()}
function strike(id,n,velocity){
 const silent=velocity!==undefined&&!midiSound
 const stop=silent?()=>{}:voice(n,id==='song'||id==='bass'||id==='partner',velocity)
 held.set(id,{n,stop,off:light(n)})
}
function press(id,n,velocity){
 if(run&&index>=endStep())return
 if(held.has(id)||!Number.isInteger(n)||n>108||n<21)return
 if(mode===2){
  const group=pitches(track[index])
  strike(id,group[0],velocity)
  if(group[1])strike('pair-'+id,group[1],velocity)
 }else strike(id,n,velocity)
 if(mode===4){checkChord();return}
 if(run){judge(n,id);return}
 if(!mode)return
 if(mode===1){
  if(!remaining().includes(n))return
  collected.add(n)
  if(remaining().length){update();return}
 }
 collected.clear()
 if(++index>=endStep()){if(segment){index=firstStep();round++}else{mode=0;finish();return}}
 update()
}
const pointers=new Map()
function touch(e){
 let n=+document.elementFromPoint(e.clientX,e.clientY)?.dataset.n
 if(pointers.get(e.pointerId)===n)return
 release(e.pointerId);pointers.set(e.pointerId,n)
 if(n)press(e.pointerId,n)
}
$('keys').onpointerdown=e=>{e.preventDefault();$('keys').setPointerCapture(e.pointerId);touch(e)}
$('keys').onpointermove=e=>{if(pointers.has(e.pointerId))touch(e)}
$('keys').onlostpointercapture=e=>{pointers.delete(e.pointerId);release(e.pointerId)}
$('keys').oncontextmenu=e=>e.preventDefault()
window.onkeydown=e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){closeVideo();stop();exitRun();mode=0;draw();return}
 if(e.code==='Space'){e.preventDefault();spacePedal=true;$('sustain').setAttribute('aria-pressed',true);return}
 let n=bindings[e.key.toLowerCase()]
 if(layout==='AZERTY'&&!n&&/^Digit[1-9]$/.test(e.code))n=bindings["&é\"'(-è_ç"[Number(e.code[5])-1]]
 if(layout!=='Free'&&!keys[n]&&mode!==2)n=null
 if(mode===2&&e.key.length===1)n=60
 if(n){e.preventDefault();if(!e.repeat)press(e.code,n)}

}
function liftPedal(){
 spacePedal=false;updatePedal()
}
window.onkeyup=e=>{if(e.code==='Space')liftPedal();release(e.code)}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pauseRun()
 else if(playing)unlockPiano()
})
window.onblur=()=>{liftPedal();pauseRun();releaseAll();pointers.clear()}
let pausedSong=false
let current=0,index=0,mode=0,playing=false,track,bpm,total,metronome
function loadSong(i){
 closeVideo()
 stop();exitRun();mode=0;index=0;current=i;segment=null;round=1
 let [title,composer,speed,score,,look]=songs[i]
 if(i===zanarkandIndex||filmScores[i-filmStart])both=true
 if(look)visuals.select(look)
 $('title').textContent=title;$('composer').textContent=composer;bpm=speed
 track=arrange(parseScore(score),i)
 total=track.at(-1)[1]+track.at(-1)[2]
 octave=0
 if(count)draw()
 $('seek').max=track.length-1
 let cover=$('cover');cover.width=cover.height=220
 cover.dataset.look=look||''
 const paint=cover.getContext('2d')
 if(look==='surge')paint.drawImage($('scene'),510,0,432,432,0,0,220,220)
 else if(look!=='castle'&&look!=='lagoon'&&!filmScores[i-filmStart])paint.drawImage($('sky'),720,110,360,360,0,0,220,220)
 cover.style.filter=look?'':'hue-rotate('+i*65+'deg)'
 update();if(metronome)tick()
}
function time(beats){let s=Math.round(beats*60/bpm);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function update(){
 loopBadge()
 $('loop').disabled=mode===4
 $('seek').disabled=mode===4
 $('restart').disabled=mode===4
 $('tempo').textContent=bpm+' BPM'
 const remainingTime=deadlines.get('next')
 const within=remainingTime&&track[index]?Math.max(0,track[index][1]-(remainingTime.at-transport.currentTime)*bpm/60):0
 $('elapsed').textContent=time((track[index]?.[2]??total)+within)
 $('duration').textContent=time(total)
 $('seek').value=index;$('seek').style.setProperty('--v',100*Math.min((index-firstStep())/Math.max(1,endStep()-firstStep()-1),1)+'%')
 const active=playing||(run&&!run.paused)
 const button=$('play'),state=active?'pause':'play'
 if(button.dataset.state!==state){
  button.dataset.state=state
  button.innerHTML=icon(state)
 }
 button.ariaLabel=active?'Pause':(run||pausedSong)?L("Resume","Weiter"):L("Play","Vorspielen")
 $('fall').hidden=!!mode
 $('labels').disabled=!!run
 $('lesson').innerHTML=icon('music')+(mode?L("End practice","Beenden"):L("Practice","Mitspielen"))
 document.querySelectorAll('.target').forEach(k=>k.classList.remove('target'))
 $('hint').hidden=!mode||!!run
 if(mode===4){checkChord();return}
 if(mode&&!run){
  for(const n of remaining())keys[n]?.classList.add('target')
  const cue=remaining().map(n=>midiInput.connected?note(n):note(n)+' ('+keyName(n)+')').join(' + ')
  $('hint').textContent=(mode===2?L("Press any key","Beliebige Taste drücken"):L("Play ","Spiele ")+cue)+'  ·  '+(index+1)+' / '+track.length
 }
}
const partTimers={}
const deadlines=new Map(),parked=new Map()
function schedule(id,seconds,action){
 clearTimeout(partTimers[id])
 const task={at:transport.currentTime+seconds,action}
 deadlines.set(id,task)
 arm(id,task)
}
function arm(id,task){
 const remaining=()=>task.at-transport.currentTime
 partTimers[id]=setTimeout(()=>{
  if(deadlines.get(id)!==task||pausedSong||run?.paused)return
  if(remaining()>.002)return arm(id,task)
  deadlines.delete(id)
  task.action()
 },Math.max(1,remaining()*1000))
}
function freezeAudio(){
 for(const id of deadlines.keys())clearTimeout(partTimers[id])
 for(const id of ['song','bass','partner']){
  const v=held.get(id)
  if(v){held.delete(id);v.off();parked.set(id,v)}
 }
 transport?.suspend()
}
function thawAudio(){
 for(const [id,v] of parked){v.off=light(v.n);held.set(id,v)}
 parked.clear()
 wake(transport)
 for(const [id,task] of deadlines)arm(id,task)
}
function stop(){
 collected.clear()
 playing=pausedSong=false
 for(const id of deadlines.keys())clearTimeout(partTimers[id])
 deadlines.clear()
 for(const v of parked.values())v.stop()
 parked.clear()
 for(const id of ['song','bass','partner'])release(id)
 silencePlayback()
}
function finish(){
 stop();update();$('hint').hidden=false;$('hint').textContent=L("Well done!  ♪","Geschafft!  ♪")
 setTimeout(()=>{if(!mode)$('hint').hidden=true},2200)
}
function step(due){
 if(index>=endStep()){if(!segment)return finish();index=firstStep();round++}
 const [right,beats,,left,rightBeats=beats,leftBeats=beats,treble,bass]=track[index]
 wake(transportAudio())
 const start=transport.currentTime
 const drift=due==null?0:Math.min(.04,Math.max(0,start-due))
 for(const [id,n,length,voicing] of [['song',right,rightBeats,treble],['bass',left,leftBeats,bass]]){
  if(!n)continue
  release(id)
  if(voicing){
   // The lesson shows one playable key per hand. Listen with full chords.
   for(const [pitch,duration] of voicing)voice(pitch,true)(start+duration*60/bpm)
   held.set(id,{n,stop:()=>{},off:light(n)})
  }else strike(id,n)
  schedule(id,length*60/bpm*.88,()=>release(id))
 }
 const delay=beats*60/bpm-drift
 schedule('next',delay,()=>{index++;step(start+delay)})
 update()
}
$('play').onclick=()=>{
 if(run)return run.paused?resumeRun():pauseRun()
 if(playing){playing=false;pausedSong=true;freezeAudio();update();return}
 if(pausedSong){pausedSong=false;playing=true;thawAudio();update();return}
 closeVideo();mode=0;index=inRange(index)
 if(octave){octave=0;draw()}
 playing=true;step()
}
function seek(i){
 i=inRange(i)
 if(run)return startRun(i,run.wait,run.hand)
 let resume=playing;stop();index=i
 if(resume){playing=true;step()}else update()
}
$('seek').oninput=e=>seek(+e.target.value)
$('restart').onclick=()=>seek(firstStep())
$('next').onclick=()=>loadSong((current+1)%songs.length)
$('songs').onclick=()=>{
 const order=songs.map((_,i)=>i).sort((a,b)=>Number(b===zanarkandIndex)-Number(a===zanarkandIndex)||Number(!!songs[b][5])-Number(!!songs[a][5]))
 choose(L('Choose a song','Lied auswählen'),[
  ...order.map(i=>{const [title,composer,,,level]=songs[i];return title+'<small>'+composer+' · '+level+'</small>'}),
  L('+ Custom melody<small>Enter notes and practice</small>','+ Eigene Melodie<small>Noten eingeben und üben</small>')
 ],order.indexOf(current),i=>i===songs.length?customSong():loadSong(order[i]))
 const extras=document.createElement('div')
 extras.className='row'
 extras.id='songCategories'
 extras.innerHTML='<button id="filmLibrary">'+L('Films','Filme')+'</button><button id="openings">♫ Anime</button><button id="importMidi">+ MIDI · Audio</button>'
 $('options').prepend(extras)
 $('filmLibrary').onclick=filmMenu
 $('openings').onclick=animeMenu
 $('importMidi').onclick=()=>midiPanel()

}
$('fall').onclick=()=>fallOptions()
function fallOptions(hand=''){
 if(playing){stop();update()}
 choose(L("Falling notes","Fallende Noten"),[
 L("Wait for me<small>The notes stop at the line. Hold long notes until the bar runs out.</small>","Auf mich warten<small>Die Balken halten an der Linie. Halte lange Töne, bis der Balken verschwindet.</small>"),
 L("Current tempo · ","Aktuelles Tempo · ")+bpm+L(" BPM<small>Play as the notes reach the line. Press ▶ to resume after a pause.</small>"," BPM<small>Spiele alle Tasten, wenn die Balken die leuchtende Linie erreichen. ▶ setzt eine pausierte Übung fort.</small>"),
 L("Start slowly · ","Langsam starten · ")+Math.max(40,Math.round(bpm*.65))+L(" BPM<small>Give yourself more time. Adjust the tempo using BPM.</small>"," BPM<small>Mehr Zeit für jeden Ton. Passe das Tempo später über BPM an.</small>")
 ],-1,i=>{
  if(i===2){bpm=Math.max(40,Math.round(bpm*.65));if(metronome)tick()}
  startRun(0,i===0,hand)
 })
 const pick=document.createElement('div')
 pick.className='practice'
 pick.innerHTML=L("<small>Choose your part. The piano plays the other hand.</small>","<small>Dein Part · Das Piano übernimmt die andere Hand</small>")
 for(const [id,title] of [['',both?L("Both hands","Beide Hände"):L("Melody","Melodie")],['left',L("Left","Links")],['right',L("Right","Rechts")]]){
  const b=document.createElement('button')
  b.textContent=title;b.setAttribute('aria-pressed',hand===id)
  b.onclick=()=>{
   hand=id
   for(const option of pick.querySelectorAll('button'))option.setAttribute('aria-pressed',option===b)
  }
  pick.append(b)
 }
 pick.insertAdjacentHTML('beforeend','<small>'+L('Hold notes ≥ 0.4 s until the bar runs out. 40% for the strike, 60% for duration.','Töne ab 0,4 s halten, bis der Balken aufgebraucht ist. 40 % für den Anschlag, 60 % für die Dauer.')+'</small>')
 $('options').prepend(pick)
}
$('lesson').onclick=()=>{
 if(mode){exitRun();mode=0;draw();return}
 if(playing){stop();update()}
 choose(L("Practice","Mitspielen"),[
 L("Follow the keys<small>Play the highlighted notes at your own pace.</small>","Tasten folgen<small>Spiele die markierten Tasten. Das Lied wartet auf dich.</small>"),
 L("One key<small>Tap any key in rhythm. The piano plays the next note.</small>","Eine Taste genügt<small>Tippe im Rhythmus auf eine beliebige Taste. Das Piano spielt die nächste Note.</small>"),
 L("Falling notes<small>Practice at your own pace or play in time.</small>","Fallende Noten<small>Übe im eigenen Tempo oder spiele im Takt.</small>"),
 L("Practice left hand<small>You play the bass. The piano plays the melody.</small>","Links üben<small>Du spielst den Bass, das Piano übernimmt die Melodie.</small>"),
 L("Practice right hand<small>You play the melody. The piano plays the bass.</small>","Rechts üben<small>Du spielst die Melodie, das Piano übernimmt den Bass.</small>")
 ],-1,i=>{
  if(i>=2)return fallOptions(['','','','left','right'][i])
  closeVideo();stop();index=inRange(index);mode=i+1;octave=0;if(label!==3)label=0;draw()
 })
}
function clickBeat(){
 audio()
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=1050;g.gain.value=.38;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.055)
 o.connect(g).connect(master);o.start();o.stop(ctx.currentTime+.06)
}
function tick(){
 clearTimeout(metronome)
 if(run){metronome=-1;return}
 clickBeat()
 metronome=setTimeout(tick,60000/bpm)
}
$('metro').onclick=()=>{
 if(metronome){clearTimeout(metronome);metronome=null}else tick()
 $('metro').setAttribute('aria-pressed',!!metronome)
}
$('tempo').onclick=()=>{
 panel('Tempo · '+bpm+' BPM','<input aria-label="Tempo" type="range" min="40" max="200" value="'+bpm+'">')
 let r=$('options').firstChild
 r.oninput=()=>{if(run){run.tiles.clear();$('roll').replaceChildren()}bpm=+r.value;$('heading').textContent='Tempo · '+bpm+' BPM';update();r.style.setProperty('--v',(bpm-40)/1.6+'%')}
 r.onchange=()=>{if(metronome)tick()};r.oninput()
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('full').hidden=true
$('help').onclick=()=>{
 panel(L('How to play','So spielst du'),`
<button id="testSound" aria-pressed="true">♫ ${L('Test sound','Ton testen')}</button>
<small id="testReport" role="status">${L('On iPhone, check Silent mode and Bluetooth output if you hear nothing.','Auf dem iPhone bei fehlendem Ton Stummmodus und Bluetooth-Ausgabe prüfen.')}</small>
<p>${L('Play with a mouse, touch or your keyboard. Under Keys, open Keyboard to choose QWERTZ, QWERTY, AZERTY or Free bind.','Spiele mit Maus, Touch oder Tastatur. Unter Tasten → Tastatur findest du QWERTZ, QWERTY, AZERTY und Frei belegen.')}</p>
<p>${L('Hold Space for the sustain pedal. Click Sustain to latch it. Esc stops practice or playback.','Halte die Leertaste für das Haltepedal. Klicke auf Sustain zum Einrasten. Esc beendet die Übung oder Wiedergabe.')}</p>
<p>${L('Select a song and press ▶ to listen. Use Loop to repeat a section. Falling notes lets you play in time or wait for the right key. Pick Left or Right to practice with automatic accompaniment.','Wähle ein Lied und drücke ▶ zum Anhören. Mit Loop wiederholst du einen Abschnitt. Bei Fallende Noten übst du im Takt oder im eigenen Tempo. Wähle Links oder Rechts für automatische Begleitung.')}</p>
<p>${L('Gold is the left hand. Blue and violet are the right hand. Faded notes marked ♪ play automatically. Choose Chords to practice holding several notes together.','Gold steht für links, Blau und Violett für rechts. Blasse Noten mit ♪ spielt das Piano. Unter Akkorde übst du mehrere Töne gleichzeitig.')}</p>
<small>${L('Piano samples','Klavierklang')} · <a href="https://github.com/Tonejs/audio/tree/master/salamander">Salamander Grand Piano</a> ${L('by','von')} Alexander Holm, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, MP3 via Tone.js, ${L('pitch adjusted','tonhöhenangepasst')}.</small>`)
 $('testSound').onclick=()=>{
  unlockPiano()
  if(!+$('volume').value){$('volume').value=previous;volume()}
  const report=$('testReport')
  const stopTest=voice(69)
  setTimeout(()=>{
   stopTest()
   report.textContent=ctx.state==='running'
    ? L('Audio is running. Still silent? Turn off Silent mode and check your audio output.','Audio läuft. Noch still? Schalte den Stummmodus aus und prüfe die Audioausgabe.')
    : L('Audio is paused by the browser. Tap Test sound again.','Audio ist im Browser pausiert. Tippe erneut auf Ton testen.')
  },700)
 }
}
function openFeatured(){
 const slug=location.hash==='#spiegelbild'?'reflection':location.hash.slice(1)
 if(slug==='films'){
  if(!track)loadSong(filmStart)
  filmMenu()
  return true
 }
 const i=filmScores.findIndex(f=>f.slug===slug)
 if(i<0&&slug!=='zanarkand')return false
 dialog.close();loadSong(i<0?zanarkandIndex:filmStart+i);return true
}
window.addEventListener('hashchange',openFeatured)
window.addEventListener('DOMContentLoaded',()=>{if(!openFeatured())loadSong(1);draw()})
