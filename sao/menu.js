import {setupSpace,scanMarker,stopSpace} from './space.js'
import {front,openPost,arrange,cards,beginGrab,moveGrab,endGrab} from './reader.js'
import {handPose,swipeDetector} from './gesture.js'
const $ = s=>document.querySelector(s)
const video=$('#feed'), menu=$('#menu'), rows=$('#rows'), cursor=$('#cursor'), camera=$('#camera')
const paths={
  player:'M12 2a5 5 0 1 0 .01 0M3 22v-3q0-6 9-6t9 6v3',
  group:'M9 3a4 4 0 1 0 .01 0M1 21v-3q0-5 8-5t8 5v3M15 4q8 3 0 7 3-4 0-7M17 13q6 0 6 8h-4q1-5-2-8',
  chat:'M2 3h20v15H10l-6 4v-4H2zM6 8v2h12V8zm0 4v2h8v-2z',
  map:'M2 5l6-3v17l-6 3zm8-3 5 3v17l-5-3zm7 3 6-3v17l-6 3z',
  gear:'M10 1h4l1 3 2 1 3-1 2 4-2 2v4l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-4L2 8l2-4 3 1 2-1zM12 7a5 5 0 1 0 .01 0',
  sword:'M22 2l-1 5L10 17l3 3-2 2-4-4-4 4-2-2 4-4-4-4 2-2 3 3L17 3z',
  bag:'M3 6h5V2h8v4h5l2 16H1zm7 0h4V4h-4z',
  star:'M12 1l3 7 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z',
  lock:'M4 10h2V7a6 6 0 0 1 12 0v3h2v12H4zm5 0h6V7a3 3 0 0 0-6 0z',
  sound:'M2 9h5l6-5v16l-6-5H2zm14-2q6 5 0 10l-1-2q4-3 0-6zm3-4q10 9 0 18l-1-2q8-7 0-14z',
  mute:'M2 9h5l6-5v16l-6-5H2zm14-1 3 3 3-3 1 1-3 3 3 3-1 1-3-3-3 3-1-1 3-3-3-3z',
  close:'M4 6l2-2 6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6z',
  camera:'M1 5h15v14H1zm17 5 5-4v12l-5-4z',
  back:'M11 3l2 2-6 6h15v3H7l6 5-2 2-10-9z'
}
const icon = name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+paths[name]+'"/></svg>'
let audio, enabled=true
function chime(notes=[1046,1568]){
  if (!enabled || !window.AudioContext) return
  audio ??= new AudioContext()
  audio.resume()
  notes.forEach((hz,i)=>{
    const tone=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+i*.065
    tone.frequency.setValueAtTime(hz,t)
    tone.frequency.exponentialRampToValueAtTime(hz*1.012,t+.09)
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.linearRampToValueAtTime(.055,t+.006)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.48)
    tone.connect(gain).connect(audio.destination)
    tone.start(t)
    tone.stop(t+.5)
  })
}
function toggleSound(){
  enabled=!enabled
  $('#sound').innerHTML=icon(enabled?'sound':'mute')
  $('#sound').ariaLabel=enabled?'Ton ausschalten':'Ton einschalten'
  if (category===4) render()
  chime()
}
$('#sound').innerHTML=icon('sound')
$('#sound').onclick=toggleSound
$('#close').innerHTML=icon('close')
const sections=[
  ['star','Musik & Audio',[
    ['star','Beethoven mit einer Taste','nocturne'],
    ['sound','MixSplit','mixsplit'],
    ['chat','Livestream retten','livestream-audio-rescue'],
    ['sound','Stimme im Browser','browser-tts']]],
  ['chat','Sprache & KI',[
    ['chat','Talking on Top','talking-on-top-release'],
    ['gear','Modellwahl','talking-on-top'],
    ['map','Live-Untertitel','talking-on-top-benchmarks'],
    ['player','KI im Verkauf','voice-sales-interview']]],
  ['map','Tools & Workshops',[
    ['star','Rally Riot','rally-riot'],
    ['sword','Fix-It King','fix-it-king'],
    ['star','Lesen mit Gesten','gesture-reader'],
    ['chat','Transkripta','transkripta'],
    ['gear','PortWatch','portwatch'],
    ['map','SpaceScreens','spacescreens'],
    ['group','Workshop in Horn','junge-wirtschaft-horn']]],
  ['bag','Lesetisch',[]],
  ['gear','System',[]]]
let category=0, stream, tracker, loading=false
function button(parent,symbol,label,action){
  const b=document.createElement('button')
  b.innerHTML=icon(symbol)
  b.append(label)
  b.disabled=!action
  b.onclick=action
  parent.append(b)
  return b
}
sections.forEach(([symbol,label],i)=>{
  const b=button($('nav'),symbol,'',()=>{category=i;render();chime([880,1318])})
  b.ariaLabel=b.title=label
  b.style.setProperty('--n',i)
})
function render(){
  const [,title,items]=sections[category]
  Array.from($('nav').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===category))
  $('h1').textContent=title
  rows.replaceChildren()
  if(category===4){
    button(rows,enabled?'sound':'mute','Ton '+(enabled?'an':'aus'),toggleSound)
    button(rows,'camera',camera.textContent,toggleCamera)
    button(rows,'chat','Gestenhilfe',()=>help(true))
    button(rows,'lock','Logout',null)
  }else if(category===3){
    button(rows,'map','Anordnen ('+cards.size+')',cards.size?()=>{arrange();display(false)}:null)
    button(rows,'back','Zum Lesetisch',()=>display(false))
    button(rows,'chat','Gestenhilfe',()=>help(true))
  }else items.forEach(([symbol,label,slug],i)=>{
    const b=button(rows,symbol,label,()=>{
      openPost(label,slug)
      display(false)
    })
    b.title=label
    b.classList.toggle('selected',i===0)
    if(cards.has(slug))b.classList.add('is-open')
  })
}
function help(show){
  resetInteraction()
  $('aside').hidden=!show
  $('#world').inert=show||!menu.hidden
  $('main').inert=$('footer').inert=$('header').inert=show
  if(show) $('#ok').focus()
  chime()
}
$('#help').onclick=()=>help(true)
$('#ok').onclick=()=>help(false)
function hint(){
  $('#hint').textContent=menu.hidden && cards.size ? (stream?'1 Finger zum Auswählen · 2 zum Scrollen':'An der Leiste ziehen zum Verschieben') : stream ? (menu.hidden?'Mit dem Zeigefinger nach unten wischen':'Zum Auswählen kurz auf ein Feld zeigen') : ''
}
function display(show){
  resetInteraction()
  menu.hidden=!show
  $('#open').hidden=show
  $('#world').inert=show
  if(show){endGrab();render()}
  if(stream)blocked=performance.now()+350
  hint()
  chime(show?[659,988,1318,1976,2637]:[1568,1046,784])
}
$('#close').onclick=()=>display(false)
$('#open').onclick=()=>display(true)
document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('placing') || e.repeat || $('#space').open || e.target.closest('video')) return
  if(e.key==='Escape'){
    if(!$('aside').hidden) help(false)
    else display(false)
  }
  if(e.code==='Space' && !e.target.closest('.paper') && $('aside').hidden){
    e.preventDefault()
    display(menu.hidden)
  }
})
document.addEventListener('pointercancel',()=>start=null)
let start
document.addEventListener('pointerdown',e=>{if(!document.body.classList.contains('xr') && !cards.size && !e.target.closest('button,aside,.reader,a,dialog')) start=e})
document.addEventListener('pointerup',e=>{
  if(!cards.size && start && Math.abs(start.clientY-e.clientY)>innerHeight*.15 && $('aside').hidden) display(e.clientY>start.clientY)
  start=null
})
render()

// Same model and confidence thresholds as the Runenklinge hand tracker.
async function loadTracker(){
  const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
  const {FilesetResolver,HandLandmarker}=await import(base+'/vision_bundle.mjs')
  const files=await FilesetResolver.forVisionTasks(base+'/wasm')
  const modelAssetPath='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
  const create=delegate=>HandLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath,delegate},runningMode:'VIDEO',numHands:1,
    minHandDetectionConfidence:.6,minHandPresenceConfidence:.5,minTrackingConfidence:.5
  })
  try{return await create('GPU')}catch{return create('CPU')}
}
const swipe=swipeDetector()
let target,since=0,pos,blocked=0,lastFrame=-1,frame
let armed,armTimer,reading,originY,originScroll,baseline,twoSince=null
function disarm(){
  clearTimeout(armTimer)
  armed?.classList.remove('armed')
  armed=null
}
function resetReading(){
  reading?.closest('.reader')?.classList.remove('reading')
  twoSince=null
  reading=null
}
function resetInteraction(){
  disarm()
  resetReading()
  aim(null,performance.now())
  endGrab()
  dragging=pinched=false
  cursor.classList.remove('holding')
  swipe(null,performance.now(),innerHeight)
}
function arm(card){
  disarm()
  resetReading()
  front(card)
  armed=card
  card.classList.add('armed')
  armTimer=setTimeout(disarm,5500)
  chime([830,1245])
}
document.addEventListener('arm',e=>arm(e.detail))
document.addEventListener('focuschange',()=>{disarm();resetReading()})
document.addEventListener('readerclose',()=>{resetInteraction();hint()})
function aim(b,time){
  if(target!==b){
    target?.classList.remove('aim')
    target=b
    target?.classList.add('aim')
    since=time
    baseline=pos
  }
  if(b && since!==Infinity && Math.hypot(pos.x-baseline.x,pos.y-baseline.y)>22){
    baseline=pos
    since=time
  }
  const duration=b?.matches('.paper')?340:b?.matches('.handle')?440:b?.matches('.handle button')?1050:710
  const progress=b && since!==Infinity?Math.min(1,(time-since)/duration):0
  cursor.style.setProperty('--progress',progress*360+'deg')
  if(progress<1)return
  since=Infinity
  if(b.matches('.paper')){
    const card=b.closest('.reader')
    front(card)
    disarm()
  }else if(b.matches('.handle')){
    arm(b.closest('.reader'))
  }else{
    blocked=time+500
    disarm()
    b.click()
  }
}
function track(point,time){
  cursor.hidden=!point
  const allowSwipe=!cards.size && $('aside').hidden && time>=blocked
  const direction=swipe(allowSwipe?point:null,time,innerHeight,!menu.hidden)
  if(!point){pos=null;aim(null,time);resetReading();return}
  pos=pos?{x:pos.x*.55+point.x*.45,y:pos.y*.55+point.y*.45}:point
  cursor.style.left=pos.x+'px'
  cursor.style.top=pos.y+'px'
  if(time<blocked)return
  if(direction===(menu.hidden?1:-1)){
    display(menu.hidden)
    return
  }
  const el=document.elementFromPoint(pos.x,pos.y)
  let b=el?.closest('button:enabled')
  if(!b && !el?.closest('button,a,video')){
    b=el?.closest('.paper,.handle')
    if(b?.matches('.pinned .handle'))b=null
  }
  if(armed && b?.matches('.paper'))b=null
  aim(b?.id==='camera'||b?.id==='room'?null:b,time)
}
// Scroll the focused card even if the fingers cross another window.
function scrollFocused(point,time){
  swipe(null,time,innerHeight)
  aim(null,time)
  cursor.hidden=false
  if(twoSince===null){
    twoSince=time
    pos=point
  }
  pos={x:pos.x*.55+point.x*.45,y:pos.y*.55+point.y*.45}
  cursor.style.left=pos.x+'px'
  cursor.style.top=pos.y+'px'
  if(time<blocked || time-twoSince<90 || !menu.hidden || !$('aside').hidden)return
  const body=$('.reader.front:not(.away) .paper')
  if(!body)return
  if(!reading){
    disarm()
    reading=body
    originY=pos.y
    originScroll=body.scrollTop
    body.closest('.reader').classList.add('reading')
  }
  const dy=originY-pos.y
  body.scrollTop=originScroll+Math.sign(dy)*Math.max(0,Math.abs(dy)-8)*1.65
  cursor.style.setProperty('--progress','360deg')
}
let pinched=false,dragging=false,lostAt=0
function processHand(lm,time){
  if($('#space').open){resetInteraction();cursor.hidden=true;return}
  if(!lm){
    if(!lostAt)lostAt=time
    if(time-lostAt>160){endGrab();pinched=dragging=false;cursor.classList.remove('holding')}
    track(null,time)
    return
  }
  lostAt=0
  const pose=handPose(lm,video.videoWidth,video.videoHeight,innerWidth,innerHeight,pinched)
  if(pose.closed && menu.hidden && $('aside').hidden){
    swipe(null,time,innerHeight)
    aim(null,time)
    resetReading()
    const p=pose.center
    if(!pinched){
      if(armed?.isConnected && time>=blocked){
        dragging=beginGrab(armed.querySelector('.handle'),p)
        disarm()
        if(dragging)chime([740])
      }
      pinched=true
      pos=p
    }
    pos ??= p
    pos={x:pos.x*.42+p.x*.58,y:pos.y*.42+p.y*.58}
    cursor.hidden=false
    cursor.classList.toggle('holding',dragging)
    cursor.style.left=pos.x+'px'
    cursor.style.top=pos.y+'px'
    if(dragging)moveGrab(pos)
    return
  }
  if(pinched){
    endGrab()
    blocked=time+350
    if(dragging)chime([1108])
    pinched=dragging=false
  }
  cursor.classList.remove('holding')
  if(pose.scrollPoint)return scrollFocused(pose.scrollPoint,time)
  if(twoSince!==null){
    resetReading()
    pos=null
    blocked=Math.max(blocked,time+220)
  }
  track(pose.tip,time)
}
function tick(){
  if(!stream)return
  if(video.readyState>=2 && lastFrame!==video.currentTime){
    lastFrame=video.currentTime
    const time=performance.now()
    try {
      const lm=tracker.detectForVideo(video,time).landmarks[0]
      processHand(lm,time)
      scanMarker(video,time)
    } catch(e){
      console.error(e)
      stopCamera()
      $('#hint').textContent='Handerkennung unterbrochen. Kamera erneut starten.'
      return
    }
  }
  if(stream) frame=requestAnimationFrame(tick)
}
function cameraLabel(){
  camera.disabled=loading && !stream
  camera.innerHTML=icon('camera')+(stream?'Kamera stoppen':loading?'Kamera lädt …':'Kamera starten')
  if(category===4)render()
}
function stopCamera(){
  stopSpace()
  resetInteraction()
  pinched=dragging=false
  cancelAnimationFrame(frame)
  stream?.getTracks().forEach(t=>t.stop())
  stream=null
  video.srcObject=null
  document.body.classList.remove('live')
  track(null,performance.now())
  cameraLabel()
  hint()
}
async function toggleCamera(){
  if(stream){stopCamera();return}
  if(loading)return
  loading=true
  cameraLabel()
  chime([784])
  $('#hint').textContent='Kamerazugriff erlauben'
  try {
    stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'user'},audio:false})
    video.srcObject=stream
    await video.play()
    document.body.classList.add('live')
    display(false)
    cameraLabel()
    $('#hint').textContent='Handerkennung lädt …'
    tracker ??= await loadTracker()
    if(!stream)return
    stream.getVideoTracks()[0].onended=stopCamera
    hint()
    tick()
  } catch(e){
    console.error(e)
    const message=stream?'Handerkennung konnte nicht laden. Internetverbindung prüfen.':'Kein Kamerazugriff. Berechtigung und Kamera prüfen.'
    stopCamera()
    $('#hint').textContent=message
  } finally {loading=false;cameraLabel()}
}
camera.onclick=toggleCamera
cameraLabel()
window.addEventListener('pagehide',stopCamera)

setupSpace({
  stopCamera,
  startCamera:async()=>{if(!stream)await toggleCamera();return !!stream},
  hideMenu:()=>display(false)
})
