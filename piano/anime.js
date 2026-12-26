const openings=[
 ['Crossing Field','Sword Art Online','LiSA','8jrvb4JAUUU','PHianonize','castle'],
 ['Cha-La Head-Cha-La','Dragon Ball Z','Hironobu Kageyama','aeurLhqbbJg','Atlantic Notes','surge'],
 ['Dan Dan Kokoro Hikareteku','Dragon Ball GT','FIELD OF VIEW','40PH6Q7u0wI','Atlantic Notes','surge'],
 ['Again','Fullmetal Alchemist: Brotherhood','YUI','bs3Kx-E5QBE','PianoGumi'],
 ['Unravel','Tokyo Ghoul','TK from Ling tosite sigure','pA_wmfUXbaU','PHianonize']
]
let player=null,videoTimer=null
const videoHost=document.createElement('section')
videoHost.id='watch';videoHost.hidden=true
$('keys').before(videoHost)
function closeVideo(){
 clearInterval(videoTimer)
 player?.destroy?.();player=null
 videoHost.replaceChildren();videoHost.hidden=true
 document.body.classList.remove('watching')
}
function animeMenu(){
 choose(L('Anime openings','Anime-Openings'),openings.map(([title,show,artist])=>title+'<small>'+show+' · '+artist+'</small>'),-1,animeSong)
 $('options').insertAdjacentHTML('afterbegin','<small>'+L('Choose an opening to practice without video.','Wähle ein Opening zum Üben ohne Video.')+'</small>')
}
function animeSong(i){
 const [title,show,artist,id,channel]=openings[i]
 panel(title,`<strong>${show}</strong><small>${artist}</small>
 <div id="directLesson"></div>
 <button id="fromMidi">+ MIDI · Audio · Link</button>
 <hr><details><summary>${L('Optional video','Optionales Video')} · YouTube</summary>
 <p>${L('Piano tutorial by','Klavierlektion von')} ${channel} · YouTube</p>
 <small>${L('Loading the video once shares your IP address with YouTube and may store browser data. Videos may contain ads.','Beim einmaligen Laden erhält YouTube deine IP-Adresse und kann Browserdaten speichern. Videos können Werbung enthalten.')}</small>
 <button aria-pressed="true" id="allowVideo">${L('Load video above piano','Video über der Klaviatur laden')}</button>
 <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${L('Open on YouTube','Auf YouTube öffnen')} ↗</a>
 </details>`)
 directLesson(i)
 $('allowVideo').onclick=()=>{dialog.close();showVideo(i)}
 $('fromMidi').onclick=()=>midiPanel(i)
}
function showVideo(i){
 stop();exitRun();mode=0;closeVideo()
 const [title,show,,id,channel,theme]=openings[i]
 if(theme)visuals.select(theme)
 octave=0;label=0;both=true
 videoHost.innerHTML=`<div class="movie"><iframe id="clip" title="${title}" allow="fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
 <div class="study"><strong>${title}</strong><small>${show} · ${channel}</small>
 <div class="row"><button id="videoPlay" disabled>▶ / Ⅱ</button><button id="markA" disabled>A</button><button id="markB" disabled>B</button><button id="resetVideo" disabled>↻</button></div>
 <small id="clipHelp">${L('Mark A and B while the video plays to loop a passage.','Setze beim Abspielen A und B, um einen Abschnitt zu wiederholen.')}</small>
 <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">YouTube ↗</a>
 <div class="row"><button id="videoMidi">MIDI</button><button id="backVideo">${L('Openings','Openings')}</button><button id="endVideo">${L('Close','Schließen')} ×</button></div></div>`
 videoHost.hidden=false;document.body.classList.add('watching')
 draw()
 $('backVideo').onclick=()=>{closeVideo();animeMenu()}
 $('endVideo').onclick=closeVideo
 $('videoMidi').onclick=()=>{player?.pauseVideo?.();midiPanel(i)}
 const frame=$('clip')
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?enablejsapi=1&playsinline=1&rel=0'+(location.protocol.startsWith('http')?'&origin='+encodeURIComponent(location.origin):'')
 function attach(){
  if(!frame.isConnected)return
  let a=null,b=null
  player=new YT.Player(frame,{events:{
   onReady:()=>{
    if(!frame.isConnected)return
    for(const id of ['videoPlay','markA','markB','resetVideo'])$(id).disabled=false
    $('videoPlay').onclick=()=>player.getPlayerState()===1?player.pauseVideo():player.playVideo()
    $('markA').onclick=()=>{
     a=player.getCurrentTime();b=null
     $('markA').textContent='A '+timecode(a);$('markB').textContent='B'
    }
    $('markB').onclick=()=>{
     const now=player.getCurrentTime()
     if(a===null||now-a<.5){$('clipHelp').textContent=L('Set A first, then B at least half a second later.','Setze A zuerst und B mindestens eine halbe Sekunde später.');return}
     b=now;$('markB').textContent='B '+timecode(b)
     $('clipHelp').textContent=L('Loop on · ↻ clears it','Loop aktiv · ↻ setzt ihn zurück')
     player.seekTo(a,true);player.playVideo()
    }
    $('resetVideo').onclick=()=>{a=b=null;$('markA').textContent='A';$('markB').textContent='B';$('clipHelp').textContent=L('Loop off','Loop aus')}
    videoTimer=setInterval(()=>{if(b!==null&&player?.getPlayerState?.()===1&&player.getCurrentTime()>=b)player.seekTo(a,true)},90)
   },
   onError:()=>{if(frame.isConnected)$('clipHelp').textContent=L('Video unavailable here? Use the YouTube link below.','Video hier nicht verfügbar? Nutze den YouTube-Link.')}
  }})
 }
 if(window.YT?.Player)attach()
 else{
  window.onYouTubeIframeAPIReady=attach
  if(!$('ytAPI')){
   const script=document.createElement('script')
   script.id='ytAPI';script.src='https://www.youtube.com/iframe_api'
   document.head.append(script)
  }
 }
}
function timecode(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}

// A keyboard-friendly reduction: one high and one low note per onset.
function reduceMidi(file,chosen){
 const ppq=file.header.ppq
 if(!Number.isFinite(ppq)||ppq<=0)throw Error()
 const groups=new Map()
 for(const t of chosen)for(const n of t.notes){
  const at=Math.round(n.ticks*4/ppq)/4
  if(!Number.isFinite(at)||at<0||at>10000||n.midi<21||n.midi>108)continue
  const g=groups.get(at)||[]
  g.push(n);groups.set(at,g)
 }
 const beats=[...groups.keys()].sort((a,b)=>a-b)
 if(beats.length<2||beats.length>4096)throw Error()
 const events=beats.map((beat,i)=>{
  const group=groups.get(beat).sort((a,b)=>a.midi-b.midi)
  let high=group.at(-1).midi,low=group[0].midi
  const chord=high!==low
  const duration=n=>Math.max(1/16,Math.min(64,n.durationTicks/ppq))
  const right=duration(group.at(-1)),left=chord?duration(group[0]):null
  while(high>79)high-=12
  while(high<60)high+=12
  low=48+low%12
  const d=i+1<beats.length?beats[i+1]-beat:Math.max(right,left)
  return [high,d,beat-beats[0],chord?low:null,right,left]
 })
 // Keep a sustained voice that outlasts the final attack in the other hand.
 const last=events.at(-1)
 for(const s of events)last[1]=Math.max(last[1],s[2]+Math.max(s[4],s[5])-last[2])
 return events
}
function lessonData(file,tracks=file.tracks.filter(t=>!t.instrument.percussion&&t.notes.length)){
 const tempo=Math.max(40,Math.min(200,Math.round(file.header.tempos[0]?.bpm||120)))
 if(!Number.isFinite(tempo))throw Error()
 return {sequence:reduceMidi(file,tracks),tempo}
}
function playLesson(i,{sequence,tempo},wait){
 const o=openings[i],entry=[o?.[0]||L('My MIDI','Meine MIDI'),o?.[2]||'MIDI',tempo,sequence,'MIDI',o?.[5]]
 const existing=songs.findIndex(s=>Array.isArray(s[3])&&s[0]===entry[0])
 const pos=existing<0?songs.length:existing
 songs[pos]=entry;dialog.close();both=sequence.some(n=>n[3]);loadSong(pos)
 if(wait)startRun(0,true)
}
function directLesson(i){
 const box=$('directLesson'),key='nocturne.lesson.'+i
 let custom
 try{custom=JSON.parse(localStorage.getItem(key))}catch{}
 const data=custom||openingLessons[i]
 const source=i===3?'https://ffxivbard.com/song/4139':'https://github.com/Raylative/SS14MIDI_Collection/tree/08eae067a62bf6810ff820aa6d6a15a6c9373709'
 box.innerHTML=`<button id="waitMidi" aria-pressed="true">♫ ${L('Practice · Wait for me','Üben · Auf mich warten')}</button>
 <button id="loadMidi">${L('Load on piano','Am Klavier öffnen')}<small>${L('Listen, pick a hand or loop a passage','Anhören, Hand wählen oder Abschnitt wiederholen')}</small></button>
 <small>${custom?L('Saved on this device','Auf diesem Gerät gespeichert'):(i===2?L('39 s excerpt','39 s Auszug'):L('Simplified','Vereinfacht'))} · ${data.sequence.length} ${L('steps','Schritte')} · ${data.tempo} BPM</small>
 ${custom?'':`<small>MIDI · <a target="_blank" rel="noopener noreferrer" href="${source}">${i===3?'Vonya Toniri · FFXIV Bard':'Raylative · GitHub'} ↗</a></small>`}`
 if(custom){
  const remove=document.createElement('button')
  remove.textContent=L('Restore original lesson','Standardlektion wiederherstellen')
  remove.onclick=()=>{localStorage.removeItem(key);directLesson(i)}
  box.append(remove)
 }
 $('waitMidi').onclick=()=>playLesson(i,data,true)
 $('loadMidi').onclick=()=>playLesson(i,data,false)
}
function readMidi(bytes){
 if(bytes.byteLength>1000000||String.fromCharCode(...new Uint8Array(bytes,0,4))!=='MThd')throw Error()
 return new Midi(bytes)
}
async function fetchMedia(url,max){
 const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)})
 if(!res.ok||Number(res.headers.get('content-length'))>max)throw Error()
 const reader=res.body.getReader(),chunks=[]
 let size=0
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  size+=value.length
  if(size>max){await reader.cancel();throw Error()}
  chunks.push(value)
 }
 return new Blob(chunks).arrayBuffer()
}
async function transcribe(bytes,status,signal){
 const ctx=new OfflineAudioContext(1,1,22050)
 const source=await ctx.decodeAudioData(bytes)
 if(source.duration>360||signal.aborted)throw Error()
 const samples=new Float32Array(source.length)
 for(let c=0;c<source.numberOfChannels;c++){
  const channel=source.getChannelData(c)
  for(let j=0;j<samples.length;j++)samples[j]+=channel[j]/source.numberOfChannels
 }
 const worker=new Worker('vendor/pitch/worker.js')
 try{
  const events=await new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>reject(Error()),{once:true})
   worker.onerror=reject
   worker.onmessage=({data})=>{
    if(data.error)reject(Error(data.error))
    else if(data.notes)resolve(data.notes)
    else status.textContent=L('Recognizing notes','Erkenne Noten')+' · '+Math.round(100*data.progress)+' %'
   }
   worker.postMessage(samples,[samples.buffer])
  })
  const file=new Midi(),part=file.addTrack()
  for(const n of events.sort((a,b)=>a.startTimeSeconds-b.startTimeSeconds)){
   part.addNote({midi:n.pitchMidi,time:Math.max(0,n.startTimeSeconds),duration:n.durationSeconds,velocity:Math.min(1,n.amplitude)})
  }
  return file
 }finally{worker.terminate()}
}
function midiPanel(which){
 const opening=openings[which]
 panel(opening?.[0]||L('Import music','Musik importieren'),`
  <small>${L('Choose a MIDI (1 MB) or audio file (30 MB, 6 min). Processing stays on this device. Solo piano works best.','MIDI (1 MB) oder Audio (30 MB, 6 Min.) wählen. Die Verarbeitung bleibt auf diesem Gerät. Soloklavier funktioniert am besten.')}</small>
  ${opening?`<small>${L('Loading saves this version for this opening in this browser. You can restore the built-in lesson.','Beim Laden speichert dieser Browser deine Version für dieses Opening. Du kannst die Standardlektion wiederherstellen.')}</small>`:''}
  <input id="midiFile" type="file" accept=".mid,.midi,audio/*,video/mp4,video/webm">
  <label for="mediaURL">${L('Or paste a direct file link','Oder direkten Dateilink einfügen')}</label>
  <input type="url" id="mediaURL" placeholder="https://…/piano.mp3">
  <small>${L('HTTPS with cross-site access. YouTube pages are not audio files.','HTTPS mit Freigabe für externe Zugriffe. YouTube-Seiten sind keine Audiodateien.')}</small>
  <button id="fetchMusic">${L('Import link','Link importieren')}</button>
  <small id="midiInfo" role="status"></small>
  <select id="tracks" hidden aria-label="MIDI track"></select>
  <a hidden id="saveMidi" download="Nocturne.mid">↓ MIDI</a>
  <button id="practiceMidi" hidden aria-pressed="true">${L('Practice · Wait for me','Üben · Auf mich warten')}</button>
  <button id="useMidi" hidden>${L('Load lesson','Lektion laden')}</button>
  <small>${L('Simplified to two notes per step. Audio recognition is approximate.','Auf zwei Noten pro Schritt vereinfacht. Die Audioerkennung kann Fehler machen.')}</small>`)
 const input=$('midiFile'),select=$('tracks'),status=$('midiInfo'),submit=$('useMidi'),practice=$('practiceMidi'),link=$('mediaURL'),fetchBtn=$('fetchMusic'),save=$('saveMidi')
 const controller=new AbortController()
 function cleanup(){
  if(dialog.open&&status.isConnected)return
  dialog.removeEventListener('close',cleanup)
  controller.abort();URL.revokeObjectURL(save.href)
 }
 dialog.addEventListener('close',cleanup)
 async function processFile(file){
  input.disabled=fetchBtn.disabled=true
  submit.hidden=practice.hidden=select.hidden=save.hidden=true
  status.textContent=L('Reading …','Lese Datei …')
  let failure=L('Use a direct HTTPS file link with CORS or choose a local file.','Nutze einen direkten HTTPS-Dateilink mit CORS oder eine lokale Datei.')
  try{
   const max=30000000
   if(!file){
    const url=new URL(link.value.trim())
    if(url.protocol!=='https:'||/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(url.hostname))throw Error()
   }
   failure=file?L('Check file size and format.','Prüfe Dateigröße und Format.'):failure
   if(file?.size>max)throw Error()
   const bytes=file?await file.arrayBuffer():await fetchMedia(link.value.trim(),max)
   if(controller.signal.aborted)return
   const midi=String.fromCharCode(...new Uint8Array(bytes,0,4))==='MThd'
   failure=L('Check file format and length. Try a clear piano recording.','Prüfe Format und Länge. Probiere eine klare Klavieraufnahme.')
   if(!midi&&location.protocol==='file:'){failure=L('Use the online app for audio.','Nutze für Audio die Web-App.');throw Error()}
   status.textContent=L('Analyzing audio …','Analysiere Audio …')
   const parsed=midi?readMidi(bytes):await transcribe(bytes,status,controller.signal)
   const tracks=parsed.tracks.filter(t=>!t.instrument.percussion&&t.notes.length)
   if(!tracks.length)throw Error()
   if(!midi){
    URL.revokeObjectURL(save.href)
    save.href=URL.createObjectURL(new Blob([parsed.toArray()],{type:'audio/midi'}))
    save.hidden=false
   }
   select.replaceChildren(new Option(L('All melodic tracks','Alle Melodiespuren'),'-1'))
   tracks.forEach((t,i)=>select.add(new Option((i+1)+' · '+(t.name||t.instrument.name)+' ('+t.notes.length+')',i)))
   select.hidden=tracks.length===1
   select.onchange=()=>{
    try{
     const data=lessonData(parsed,select.value==='-1'?tracks:[tracks[+select.value]])
     status.textContent=data.sequence.length+L(' steps · ',' Schritte · ')+data.tempo+' BPM · '+(data.sequence.some(n=>n[3])?L('Two parts','Zwei Stimmen'):L('Melody only','Nur Melodie'))
     submit.hidden=practice.hidden=false
     function launch(wait){
      if(opening)try{localStorage.setItem('nocturne.lesson.'+which,JSON.stringify(data))}catch{}
      playLesson(which,data,wait)
     }
     submit.onclick=()=>launch(false);practice.onclick=()=>launch(true)
    }catch{submit.hidden=practice.hidden=true;status.textContent=L('Select a track with 2–4096 steps.','Wähle eine Spur mit 2–4096 Schritten.')}
   }
   select.onchange()
  }catch{status.textContent=failure}
  finally{input.disabled=fetchBtn.disabled=false;input.value=''}
 }
 input.onchange=()=>{if(input.files[0])processFile(input.files[0])}
 fetchBtn.onclick=()=>processFile()
 link.onkeydown=e=>{if(e.key==='Enter')fetchBtn.click()}
}
