const $=id=>document.getElementById(id)
let german=location.search.includes('lang=de')||(!location.search.includes('lang=en')&&navigator.language.startsWith('de'))
const t=(en,de)=>german?de:en
let lesson=0, step=0, running=false, sound=true, timer, audio, bar=0
const colors=['#fff2dc','#ffd283']
for(let i=0;i<60;i++){
  $('dial').insertAdjacentHTML('beforeend',`<path transform="rotate(${6*i} 270 155)" d="M270 19v${i%5?4:11}"/>`)
}
for(const [x,y,s] of [[46,56,1],[66,73,.45],[93,266,.7],[488,240,1],[471,225,.4],[450,42,.7],[270,155,.7]]){
  $('stars').insertAdjacentHTML('beforeend',`<use href="#star" transform="translate(${x} ${y}) scale(${s})"/>`)
}
// Each pose stores the two shoes per dancer, left first. Angles run clockwise.
// One bar as seen from above. Facing down, the follower's right is screen left.
// On two her right shoe travels left and up, staying outside the planted left.
function gentleTurn(){
  const frames=[[[327,195,0],[357,195,0],[357,115,180],[327,115,180]]]
  const moves=[
    [[1,337,144,30],[2,352,68,210]],
    [[0,230,68,90],[3,310,68,270]],
    [[1,230,98,90],[2,310,98,270]]
  ]
  for(let bar=0;bar<4;bar++){
    for(const beat of moves){
      const frame=frames.at(-1).slice()
      for(let [shoe,x,y,angle] of beat){
        // Partners exchange forward/back roles after every quarter turn.
        for(let j=0;j<bar;j++) [x,y]=[270+y-155,155-(x-270)]
        if(bar%2)shoe=(shoe+2)%4
        frame[shoe]=[x,y,bar*90+180*(shoe>>1)+angle%180]
      }
      frames.push(frame)
    }
  }
  return frames
}
const poses=[]
for(let mode=0;mode<3;mode++){
  if(mode===1){poses.push(gentleTurn());continue}
  const frames=[]
  for(let n=0;n<=6;n++){
    const frame=[]
    for(let person=0;person<2;person++){
      for(let foot=0;foot<2;foot++){
        const id=person*2+foot, side=foot?1:-1
        if(n && (n+person)%2!==foot){frame.push(frames[n-1][id]);continue}
        if(!mode){
          const dir=person?-1:1
          frame.push([135+270*person+dir*(n===2||n===3||n===4?-44:44)+side*19,155+dir*(n>=1&&n<=3?-51:51),0])
        }else{
          const half=Math.ceil(n/3), angle=half*90*mode+180*person
          const a=angle*Math.PI/180
          const y=243-88*half
          const x=270-27*Math.cos(a)
          const radius=36
          if(n%3===1){
            const forward=(half===1)!==Boolean(person)
            frame.push([forward?235:309,y+44+(forward?26:-39),angle-135])
          }else frame.push([x+side*15*Math.cos(a)-radius*Math.sin(a),y+side*15*Math.sin(a)+radius*Math.cos(a),angle])
        }
      }
    }
    frames.push(frame)
  }
  poses.push(frames)
}
const lengthOfCycle=()=>poses[lesson].length-1
let solo=0,recording=false,percent=10,animation
const clip=$('clip'),song=$('song')
const bpm=()=>recording?2.02*percent:+$('speed').value

function draw(animate=false){
  cancelAnimationFrame(animation)
  const n=Math.max(step,0),now=poses[lesson][n],before=poses[lesson][Math.max(n-1,0)]
  const start=performance.now(),duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1800,39000/bpm()):0
  function paint(time){
    const f=duration?Math.min(1,Math.max(0,(time-start)/duration)):1
    let traces='',shoes=''
    now.forEach(([x,y,a],i)=>{
      const [u,v,b]=before[i],active=n>0&&now[i]!==before[i],color=colors[i>>1]
      const scale=lesson===2?.71:lesson?.82:1.24
      const bend=active&&lesson===2&&n%3===2?(u<270?-76:16):0
      const camera=lesson===2?((Math.max(0,n-1)+(n?f:0))/6-.5)*176:0
      const transform=(X,Y,A)=>`translate(${X} ${Y+camera}) rotate(${A}) scale(${scale})`
      if(active){
        traces+=`<g class="person${i>>1}"><use href="#shoe" transform="${transform(u,v,b)}" fill="none" stroke="${color}" stroke-dasharray="3 3" opacity=".6"/><path transform="translate(0 ${camera})" d="M${u} ${v}Q${(u+x)/2+bend} ${(v+y)/2} ${x} ${y}" stroke="${color}" stroke-width="2" stroke-dasharray="3 5"/></g>`
      }
      const p=f*f*(3-2*f)
      shoes+=`<g class="person${i>>1}" transform="${transform(u+(x-u)*p+2*bend*p*(1-p),v+(y-v)*p,b+(a-b)*p)}"><use href="#shoe" fill="${color}" fill-opacity="${active||!n?1:.25}" stroke="${color}"/><text transform="rotate(${-b-(a-b)*p} 0 -5)" y="0" text-anchor="middle" fill="${active||!n?'#53142b':color}" font-family="Arial" font-weight="bold" font-size="15">${i%2?'R':'L'}</text></g>`
    })
    $('feet').innerHTML=traces+shoes
    if(f<1)animation=requestAnimationFrame(paint)
  }
  paint(start)
}
let counting=true,spoken
const samples={}
function prepareVoice(){
  if(!audio)return
  const lang=t('en','de')
  if(samples[lang])return
  // Decode the tiny inline PCM cues synchronously before starting the clock.
  samples[lang]=voiceClips[lang].map(encoded=>{
    const pcm=atob(encoded)
    const buffer=audio.createBuffer(1,pcm.length/2,24000)
    const channel=buffer.getChannelData(0)
    for(let i=0;i<channel.length;i++){
      const n=pcm.charCodeAt(2*i)+256*pcm.charCodeAt(2*i+1)
      channel[i]=(n>=32768?n-65536:n)/32768
    }
    return buffer
  })
}
function countBeat(){
  if(!audio||!sound||!counting||step<1)return
  const beat=(step-1)%3
  spoken?.stop()
  const source=audio.createBufferSource(),gain=audio.createGain()
  spoken=source
  source.buffer=samples[t('en','de')][beat]
  source.playbackRate.value=Math.max(1,bpm()/115)
  gain.gain.value=beat===0?1:.82
  source.connect(gain).connect(audio.destination)
  source.start()
}
function cue(n,p){
  const right=(n+p)%2
  const foot=right?t('Right','Rechts'):t('Left','Links')
  const side=right?(lesson===1?t('Back right','Rechts zurück'):t('To right','Nach rechts')):t('To left','Nach links')
  const close=t('Close','Zu')
  const action=[t('Forward','Vor'),side,close,t('Back','Zurück'),side,close][(n-1+3*p)%6]
  return {foot,action}
}
function update(move=false){
  $('countVoice').textContent=counting?t('Voice on','Stimme an'):t('Voice off','Stimme aus')
  $('countVoice').setAttribute('aria-pressed',counting)
  $('counter').innerHTML=[1,2,3].map(n=>'<span class="'+(step>0&&(step-1)%3+1===n?'current':'')+'">'+n+'</span>').join('')
  if(move)countBeat()

  $('progress').textContent=step<0?t('Count in','Einzählen'):(t('Step ','Schritt ')+step+' / '+lengthOfCycle())
  $('play').textContent=running?t('Ⅱ Pause','Ⅱ Pause'):step>0&&(step<lengthOfCycle()||recording&&loopTime!==null)?t('▶ Resume','▶ Weiter'):t('▶ Start','▶ Start')
  $('music').textContent='♫ '+(sound?t('Sound on','Ton an'):t('Sound off','Ton aus'))
  $('music').setAttribute('aria-pressed',sound)
  Array.from($('beats').children).forEach((el,i)=>el.setAttribute('aria-pressed',step===i+1))
  $('cues').innerHTML=[0,1].map(p=>{
    const {foot,action}=cue(Math.max(1,step),p)
    const next=cue(Math.max(1,step+1),p)
    return `<div class="cue"><small>${step<0?t('Count in','Einzählen'):step===0?t('Free foot','Freier Fuß'):foot}</small>${step<0?4+step:step===0?foot:action}<div class="upcoming">${t('Next','Dann')} · ${next.foot[0]} · ${next.action}</div></div>`
  }).join('')
  draw(move)
}
function render(){
  document.documentElement.lang=german?'de':'en'
  $('lang').textContent=t('DE','EN')
  $('intro').textContent=t('A Viennese waltz refresher for two. Ready for midnight?','Wiener Walzer für zwei. Bereit für Mitternacht?')
  const labels=t(['The basics','Gentle turn','Advanced'],['Grundschritt','Vierteldrehung','Fortgeschritten'])
  $('lessons').innerHTML=labels.map((l,i)=>`<button aria-pressed="${lesson===i}">0${i+1}　${l}</button>`).join('')
  Array.from($('lessons').children).forEach((el,i)=>el.onclick=()=>select(i))
  $('roles').innerHTML=t('<span>He · Lead</span><span>She · Follow</span>','<span>Er · führt</span><span>Sie · folgt</span>')
  $('level').textContent=['01','02','03'][lesson]+'　/　'+(lesson?t('Overhead view','Von oben'):t('Your own view','Eigene Sicht'))
  $('title').textContent=t(['Six steps, on repeat','Turn to the right','The Viennese turn'],['Sechs Schritte im Takt','Nach rechts drehen','Die Rechtsdrehung'])[lesson]
  $('tip').textContent=t([
    'Feet together. He starts right forward, she starts left back. Tap ❯ for one step or Start to count along.',
    'He starts below, she starts above. Turn together like clock hands, a quarter turn every three beats. Keep the steps small.',
    'Travel up the floor. Turn halfway every three beats. Whoever steps forward takes the longer path around the other.'
  ],[
    'Füße zusammen. Er rechts vor, sie links zurück. Tippt auf ❯ für einen Schritt oder auf Start zum Mitzählen.',
    'Er startet unten, sie oben. Dreht euch wie die Zeiger einer Uhr, eine Vierteldrehung pro Takt. Bleibt bei kleinen Schritten.',
    'Tanzt nach oben. Pro Takt schafft ihr eine halbe Drehung. Wer vorwärts geht, nimmt den längeren Weg außen herum.'
  ])[lesson]
  $('beats').innerHTML=Array.from({length:lengthOfCycle()},(_,i)=>`<button aria-label="${t('Step','Schritt')} ${i+1}">${i%3+1}</button>`).join('')
  Array.from($('beats').children).forEach((el,i)=>el.onclick=()=>seek(i+1))
  ;['prev','next','reset'].forEach((id,i)=>$(id).setAttribute('aria-label',t(['Previous step','Next step','Reset'],['Schritt zurück','Nächster Schritt','Von vorne'])[i]))
  $('tempo').textContent='Tempo'
  $('advance').textContent=labels[(lesson+1)%3]+' →'
  $('remember').textContent=['„Vor, seit, zu. Zurück, seit, zu.“','„Wie die Uhr, zu zweit.“','„Vorne außen, hinten klein.“'][lesson]
  $('rhyme').textContent=t([
    'He goes forward on his right, she goes back on her left. Swap on the next ONE. Close means take weight, even on three.',
    'Start with the same six steps. He faces 12, then 3, then 6. She faces 6, then 9, then 12. Repeat from there.',
    'Forward goes around, backward makes room. You swap jobs every three beats. Keep moving counterclockwise around the room.'
  ],[
    'Er rechts vor, sie links zurück. Bei der nächsten Eins tauscht ihr. Auch beim Schließen auf drei das Gewicht wechseln!',
    'Er schaut auf 12, dann auf 3, dann auf 6 Uhr. Sie schaut auf 6, dann auf 9, dann auf 12 Uhr. Von dort weiterdrehen.',
    'Wer vorgeht, tanzt außen herum. Wer zurückgeht, macht Platz. Alle drei Schläge wechselt ihr. Im Saal geht’s gegen den Uhrzeigersinn weiter.'
  ])[lesson]
  $('notes').innerHTML=t([
    ['Find your hold','Face each other, each slightly to your own left so your right feet can pass between your partner’s feet. His left holds her right. His right hand rests on her left shoulder blade, her left on his upper arm.'],
    ['Hear the ONE','Try the arrows first. With Start you get four seconds per step at 15 BPM. Say ONE, two, three as you move. Try the music loop at 10% when you can close your feet without looking down. The full recording plays separately without counting.'],
    ['Lost the beat?','On a clear patch, sway on ONE and hold for two, three. Shift onto his left and her right, then restart on the next ONE. Use the numbered buttons to check a step.']
  ],[
    ['Tanzhaltung','Steht einander gegenüber, beide etwas nach links versetzt. Der rechte Fuß hat so Platz zwischen den Füßen des anderen. Seine Linke hält ihre Rechte. Seine Rechte liegt an ihrem linken Schulterblatt, ihre Linke an seinem Oberarm.'],
    ['Hört die Eins','Probiert zuerst die Pfeile. Bei 15 BPM habt ihr vier Sekunden pro Schritt. Sprecht EINS, zwei, drei mit. Könnt ihr die Füße schließen, ohne hinzuschauen? Versucht den Loop bei 10 %. Die ganze Aufnahme läuft separat ohne Zählen.'],
    ['Takt verloren?','Wo Platz ist, auf eins wiegen und auf zwei, drei warten. Gewicht auf seinen linken und ihren rechten Fuß bringen. Bei der nächsten Eins wieder los. Tippt auf eine Zahl, um einen Schritt anzusehen.']
  ]).map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join('')
  if(lesson===1)$('tip').textContent+=t(' On two, whoever is going back steps diagonally back to their right.',' Wer rückwärts geht, setzt auf zwei den rechten Fuß schräg nach rechts hinten.')
  $('full').textContent=t('Full performance · No counting','Ganze Aufnahme · Ohne Zählen')
  $('jump').textContent=t('Skip intro →','Zum Walzer →')
  choices('focus',t(['Both','He only','She only'],['Beide','Nur er','Nur sie']),solo,i=>{
    solo=i;applyFocus()
  })
  applyFocus()
  choices('track',t(['Practice beat','♫ Donauwalzer loop'],['Übungstakt','♫ Donauwalzer-Loop']),+recording,i=>{
    if(recording===!!i)return
    recording=!!i;select(lesson)
  })
  tempoUI()
  update()
}
function tone(hz,amp,length){
  if(!audio||!sound)return
  if(counting)amp*=.32
  const voice=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
  voice.frequency.value=hz
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(amp,now+.012)
  gain.gain.exponentialRampToValueAtTime(.0001,now+length)
  voice.connect(gain).connect(audio.destination)
  voice.start(now);voice.stop(now+length)
}
function tick(){
  if(!running)return
  if(step<0)tone(step===-3?880:660,.13,.16)
  else{
    const chord=[[131,330,392,523],[98,294,392,494],[110,330,440,523],[87,262,349,440],[98,294,392,494],[131,262,330,392]][bar%6]
    if(step%3===1){tone(chord[0],.25,.62);tone(chord[0]*2,.14,.4)}
    else chord.slice(1).forEach(f=>tone(f,.065,.24))
    if(step%3===0)bar++
  }
  update(true)
  scheduleNext()
}
function scheduleNext(){
  clearTimeout(timer)
  timer=setTimeout(()=>{step=step===-1||step===lengthOfCycle()?1:step+1;tick()},60000/bpm())
}
let runID=0
function stop(){
  runID++;spoken?.stop()
  running=false;clearTimeout(timer);cancelAnimationFrame(syncID);clip.pause()
}
function seek(n){stop();if(sound)enableAudio();song.pause();step=n;loopTime=null;update(n>0)}
function select(i){stop();song.pause();loopTime=null;lesson=i;step=bar=0;render()}
function enableAudio(){
  try{audio??=new AudioContext();audio.resume();prepareVoice()}catch{sound=false}
}
$('play').onclick=()=>{
  if(running){stop();if(step<0)step=0;update();return}
  song.pause()
  if(sound)enableAudio()
  if(recording){playLoop();return}
  running=true
  if(step<=0||step===lengthOfCycle()){step=bpm()<30?1:-3;bar=0}else step++
  tick()
}
$('next').onclick=()=>seek(step<1||step===lengthOfCycle()?1:step+1)
$('prev').onclick=()=>seek(step>0?step-1:lengthOfCycle())
$('reset').onclick=()=>seek(0)
$('advance').onclick=()=>select((lesson+1)%3)
$('music').onclick=()=>{sound=!sound;clip.muted=!sound;if(sound)enableAudio();else spoken?.stop();update()}

$('countVoice').onclick=()=>{
  counting=!counting
  if(counting){sound=true;clip.muted=false;enableAudio()}else spoken?.stop()
  update()
}
function choices(id,labels,selected,change){
  $(id).replaceChildren(...labels.map((text,i)=>{
    const button=document.createElement('button')
    button.textContent=text
    button.setAttribute('aria-pressed',selected===i)
    button.onclick=()=>change(i)
    return button
  }))
}
function applyFocus(){
  document.querySelector('.studio').dataset.solo=solo
  Array.from($('focus').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===solo))
}
// Relative downbeats of 16 bars in the Marine Band performance, starting at 70.04s.
const bars=[0,.91,1.85,2.71,3.57,4.49,5.35,6.26,7.2,8.05,8.95,9.85,10.69,11.58,12.48,13.38,14.26]
const times=bars.slice(0,-1).flatMap((a,i)=>[0,1,2].map(j=>a+(bars[i+1]-a)*j/3))
let loopTime=null,syncID
function followMusic(){
  if(!running||!recording)return
  loopTime=clip.currentTime*Math.max(percent,10)/100
  const beat=times.findLastIndex(time=>time<=loopTime)%lengthOfCycle()+1
  if(step!==beat){step=beat;update(true)}
  syncID=requestAnimationFrame(followMusic)
}
function playLoop(){
  const base=Math.max(percent,10)
  const src='loop-'+base+'.mp3'
  if(clip.getAttribute('src')!==src)clip.src=src
  clip.muted=!sound
  const offset=loopTime??times[step%lengthOfCycle()]
  clip.defaultPlaybackRate=clip.playbackRate=percent/base
  clip.currentTime=offset*100/base
  running=true
  update()
  const version=runID
  clip.play().then(()=>{if(version!==runID)return;cancelAnimationFrame(syncID);followMusic()}).catch(e=>{
    if(version!==runID||e.name==='AbortError')return
    stop();update();$('play').textContent=t('Retry','Erneut versuchen')
  })
}
function tempoUI(){
  if(running&&!recording)scheduleNext()
  $('speed').hidden=recording
  const values=recording?[5,10,25,50,75,100]:[10,15,20,30,60,90,174]
  const current=recording?percent:+$('speed').value
  const seconds=(60/bpm()).toFixed(1)
  $('rate').textContent=current+(recording?'%':' BPM')+' · '+seconds+t(' s / step',' s / Schritt')
  $('tempo').textContent=t('Pace','Tempo')
  choices('presets',values.map(v=>v+(recording?'%':'')),values.indexOf(current),i=>{
    if(recording){
      const resume=running
      stop();percent=values[i]
      if(resume)playLoop()
    }else $('speed').value=values[i]
    tempoUI()
  })
}
$('speed').oninput=tempoUI
song.onplay=()=>{stop();if(step<0)step=0;update()}
let factor=5
function setSongSpeed(){
  const target=Number($('songSpeed').value)
  const position=song.currentTime/factor,wasPlaying=!song.paused
  const newFactor=target<.25?5:1
  if(newFactor!==factor){
    factor=newFactor
    song.src=factor===5?'donau-slow.mp3':'donau.mp3'
    song.currentTime=position*factor
  }
  song.defaultPlaybackRate=song.playbackRate=target*factor
  if(wasPlaying&&song.paused)song.play().catch(()=>{})
}
$('songSpeed').onchange=setSongSpeed
setSongSpeed()
$('jump').onclick=()=>{song.currentTime=70.04*factor;song.play()}
$('lang').onclick=()=>{german=!german;prepareVoice();history.replaceState(null,'','?lang='+t('en','de'));render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)$('play').click()})
render()
