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
 $('options').insertAdjacentHTML('afterbegin','<small>'+L('Play along with a piano video or import your own MIDI for falling notes.','Spiele zu einem Klaviervideo oder lade deine eigene MIDI-Datei für fallende Noten.')+'</small>')
}
function animeSong(i){
 const [title,show,artist,id,channel]=openings[i]
 panel(title,`<strong>${show}</strong><small>${artist}</small>
 <p>${L('Piano tutorial by','Klavierlektion von')} ${channel} · YouTube</p>
 <small>${L('Loading the video once shares your IP address with YouTube and may store browser data. Videos may contain ads.','Beim einmaligen Laden erhält YouTube deine IP-Adresse und kann Browserdaten speichern. Videos können Werbung enthalten.')}</small>
 <button aria-pressed="true" id="allowVideo">${L('Load video above piano','Video über der Klaviatur laden')}</button>
 <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${L('Open on YouTube','Auf YouTube öffnen')} ↗</a>
 <hr><button id="fromMidi">${L('Practice with my MIDI','Mit eigener MIDI üben')}<small>${L('Local file · Waiting mode, hand practice and loops','Lokale Datei · Wartemodus, Hände und Loops')}</small></button>`)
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
  g.push(n.midi);groups.set(at,g)
 }
 const beats=[...groups.keys()].sort((a,b)=>a-b)
 if(beats.length<2||beats.length>4096)throw Error()
 const events=beats.map((beat,i)=>{
  const group=groups.get(beat).sort((a,b)=>a-b)
  let high=group.at(-1),low=group[0]
  while(high>79)high-=12
  while(high<60)high+=12
  low=48+low%12
  const d=i+1<beats.length?beats[i+1]-beat:1
  return [high,d,beat-beats[0],group.length>1&&group[0]!==group.at(-1)?low:null]
 })
 return events
}
function midiPanel(which){
 const opening=openings[which]
 panel(opening?.[0]||L('Import MIDI','MIDI importieren'),`
  <p>${L('Choose a piano MIDI you can use. It stays in this tab.','Wähle eine Klavier-MIDI, die du verwenden darfst. Sie bleibt in diesem Tab.')}</p>
  <input id="midiFile" type="file" accept=".mid,.midi,audio/midi">
  <small>${L('Simplified for the keyboard. Notes are grouped to sixteenths at the first tempo. Each onset uses the top note and, for chords, the lowest note in a lower octave.','Für die Tastatur vereinfacht. Sechzehntelraster im Anfangstempo. Pro Einsatz erklingt die höchste Note, bei Akkorden zusätzlich die tiefste in einer tieferen Oktave.')}</small>
  <select id="tracks" hidden aria-label="MIDI track"></select>
  <small id="midiInfo" role="status"></small>
  <button id="useMidi" hidden aria-pressed="true">${L('Load lesson','Lektion laden')}</button>`)
 const input=$('midiFile'),select=$('tracks'),status=$('midiInfo'),submit=$('useMidi')
 input.onchange=async()=>{
  submit.hidden=select.hidden=true;status.textContent=''
  const f=input.files[0];if(!f)return
  try{
   if(f.size>1000000)throw Error()
   const bytes=await f.arrayBuffer()
   if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='MThd')throw Error()
   const file=new Midi(bytes)
   const tracks=file.tracks.filter(t=>!t.instrument.percussion&&t.notes.length)
   const tempo=Math.max(40,Math.min(200,Math.round(file.header.tempos[0]?.bpm||120)))
   if(!tracks.length||!Number.isFinite(tempo))throw Error()
   select.replaceChildren(new Option(L('All melodic tracks','Alle Melodiespuren'),'-1'))
   tracks.forEach((t,i)=>select.add(new Option((i+1)+' · '+(t.name||t.instrument.name)+' ('+t.notes.length+')',i)))
   select.hidden=tracks.length===1
   select.onchange=()=>{
    try{
     const sequence=reduceMidi(file,select.value==='-1'?tracks:[tracks[+select.value]])
     const bass=sequence.some(n=>n[3])
     status.textContent=sequence.length+L(' steps · ',' Schritte · ')+tempo+' BPM · '+(bass?L('Two parts','Zwei Stimmen'):L('Melody only','Nur Melodie'))
     submit.hidden=false
     submit.onclick=()=>{
      const entry=[opening?.[0]||L('My MIDI','Meine MIDI'),opening?.[2]||'MIDI',tempo,sequence,L('Local MIDI','Lokale MIDI'),opening?.[5]]
      const existing=songs.findIndex(s=>Array.isArray(s[3])&&s[0]===entry[0])
      const pos=existing<0?songs.length:existing
      songs[pos]=entry;dialog.close();both=bass;loadSong(pos)
     }
    }catch{submit.hidden=true;status.textContent=L('Select a track with 2–4096 steps.','Wähle eine Spur mit 2–4096 Schritten.')}
   }
   select.onchange()
  }catch{status.textContent=L('Choose a valid MIDI file with pitched notes, up to 1 MB.','Wähle eine gültige MIDI mit Melodienoten bis 1 MB.')}
 }
}
