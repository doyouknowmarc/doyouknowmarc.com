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
const poses=[]
for(let mode=0;mode<3;mode++){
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
          const [cx,y]=mode===1?[[270,201],[316,155],[270,109]][half]:[270,243-88*half]
          const x=cx-(mode===2?27*Math.cos(a):0)
          const radius=mode===1?57:36
          if(n%3===1){
            // Both partners move down the same lane. The forward dancer goes around.
            const forward=(half===1)!==Boolean(person)
            frame.push([mode===1?(half===1?forward?295:310:forward?320:220):(forward?235:309),
              mode===1?(half===1?forward?158:89:forward?107:123):y+44+(forward?26:-39),
              angle-mode*90+(mode===1?30:45)])
          }else frame.push([x+side*15*Math.cos(a)-radius*Math.sin(a),y+side*15*Math.sin(a)+radius*Math.cos(a),angle])
        }
      }
    }
    frames.push(frame)
  }
  poses.push(frames)
}
let animation
function draw(animate=false){
  cancelAnimationFrame(animation)
  const n=Math.max(step,0),now=poses[lesson][n],before=poses[lesson][Math.max(n-1,0)]
  const start=performance.now(),duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(380,34000/+$('speed').value):0
  function paint(time){
    const f=duration?Math.min(1,Math.max(0,(time-start)/duration)):1
    let traces='',shoes=''
    now.forEach(([x,y,a],i)=>{
      const [u,v,b]=before[i],active=n>0&&now[i]!==before[i],color=colors[i>>1]
      const scale=lesson===2?.71:lesson?.82:1.24
      const bend=active&&lesson===2&&n%3===2?(u<270?-76:16):0
      const transform=(X,Y,A)=>`translate(${X} ${Y}) rotate(${A}) scale(${scale})`
      if(active){
        traces+=`<use href="#shoe" transform="${transform(u,v,b)}" fill="none" stroke="${color}" stroke-dasharray="3 3" opacity=".6"/><path d="M${u} ${v}Q${(u+x)/2+bend} ${(v+y)/2} ${x} ${y}" stroke="${color}" stroke-width="2" stroke-dasharray="3 5"/>`
      }
      const p=f*f*(3-2*f)
      shoes+=`<g transform="${transform(u+(x-u)*p+2*bend*p*(1-p),v+(y-v)*p,b+(a-b)*p)}"><use href="#shoe" fill="${color}" fill-opacity="${active||!n?1:.25}" stroke="${color}"/><text transform="rotate(${-b-(a-b)*p} 0 -5)" y="0" text-anchor="middle" fill="${active||!n?'#53142b':color}" font-family="Arial" font-weight="bold" font-size="15">${i%2?'R':'L'}</text></g>`
    })
    $('feet').innerHTML=traces+shoes
    if(f<1)animation=requestAnimationFrame(paint)
  }
  paint(start)
}
function update(move=false){
  $('play').textContent=running?t('Ⅱ Pause','Ⅱ Pause'):step>0&&step<6?t('▶ Resume','▶ Weiter'):t('▶ Start','▶ Start')
  $('music').textContent='♫ '+(sound?t('Sound on','Ton an'):t('Sound off','Ton aus'))
  $('music').setAttribute('aria-pressed',sound)
  Array.from($('beats').children).forEach((el,i)=>el.setAttribute('aria-pressed',step===i+1))
  $('cues').innerHTML=[0,1].map(p=>{
    const right=(Math.max(step,1)+p)%2
    const foot=right?t('Right','Rechts'):t('Left','Links')
    const action=[t('Forward','Vor'),(right?t('To right','Nach rechts'):t('To left','Nach links')),t('Close','Zu'),t('Back','Zurück'),(right?t('To right','Nach rechts'):t('To left','Nach links')),t('Close','Zu')][(step-1+3*p)%6]
    return `<div class="cue"><small>${step<0?t('Count in','Einzählen'):step===0?t('Free foot','Freier Fuß'):foot}</small>${step<0?4+step:step===0?foot:action}</div>`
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
    'Read your half as if looking down at your feet. Start together, feet side by side. Step onto the bright foot on every beat.',
    'He starts below, she starts above. Turn together like clock hands, a quarter turn every three beats. Keep the steps small.',
    'Travel up the floor. Turn halfway every three beats. Whoever steps forward takes the longer path around the other.'
  ],[
    'Ihr seht jeweils eure eigenen Füße. Startet mit geschlossenen Füßen. Verlagert bei jedem Schlag das Gewicht auf den hellen Fuß.',
    'Er startet unten, sie oben. Dreht euch wie die Zeiger einer Uhr, eine Vierteldrehung pro Takt. Bleibt bei kleinen Schritten.',
    'Tanzt nach oben. Pro Takt schafft ihr eine halbe Drehung. Wer vorwärts geht, nimmt den längeren Weg außen herum.'
  ])[lesson]
  $('beats').innerHTML=Array.from({length:6},(_,i)=>`<button aria-label="${t('Step','Schritt')} ${i+1}">${i%3+1}</button>`).join('')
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
    ['Hear the ONE','Wait for the steady bass after the intro. Count ONE-two-three. Start after the three count-in notes. Try the steps solo at 81 BPM, then together. The box is a drill. Add the right turn before building toward 174 BPM.'],
    ['Lost the beat?','On a clear patch, sway on ONE and hold for two, three. Shift onto his left and her right, then restart on the next ONE. Use the numbered buttons to check a step.']
  ],[
    ['Tanzhaltung','Steht einander gegenüber, beide etwas nach links versetzt. Der rechte Fuß hat so Platz zwischen den Füßen des anderen. Seine Linke hält ihre Rechte. Seine Rechte liegt an ihrem linken Schulterblatt, ihre Linke an seinem Oberarm.'],
    ['Hört die Eins','Wartet nach dem Intro auf den Bass. EINS-zwei-drei. Nach drei Einzähltönen geht’s los. Übt die Box zuerst allein bei 81 BPM, dann zu zweit. Nehmt die Rechtsdrehung dazu und steigert euch langsam bis 174 BPM.'],
    ['Takt verloren?','Wo Platz ist, auf eins wiegen und auf zwei, drei warten. Gewicht auf seinen linken und ihren rechten Fuß bringen. Bei der nächsten Eins wieder los. Tippt auf eine Zahl, um einen Schritt anzusehen.']
  ]).map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join('')
  if(lesson)$('tip').textContent+=t(' After six the diagram resets. Keep dancing.',' Nach sechs springt das Bild zurück. Tanzt weiter.')
  update()
}
function tone(hz,amp,length){
  if(!audio||!sound)return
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
  timer=setTimeout(()=>{step=step===-1||step===6?1:step+1;tick()},60000/+$('speed').value)
}
function stop(){running=false;clearTimeout(timer)}
function seek(n){stop();step=n;update(n>0)}
function select(i){stop();lesson=i;step=bar=0;render()}
function enableAudio(){
  try{audio??=new AudioContext();audio.resume()}catch{sound=false}
}
$('play').onclick=()=>{
  if(running){stop();if(step<0)step=0;update();return}
  if(sound)enableAudio()
  running=true
  if(step<=0||step===6){step=-3;bar=0}else step++
  tick()
}
$('next').onclick=()=>seek(step<1||step===6?1:step+1)
$('prev').onclick=()=>seek(step>0?step-1:6)
$('reset').onclick=()=>seek(0)
$('advance').onclick=()=>select((lesson+1)%3)
$('music').onclick=()=>{sound=!sound;if(sound)enableAudio();update()}
$('speed').oninput=()=>$('rate').textContent=$('speed').value+' BPM'
$('lang').onclick=()=>{german=!german;history.replaceState(null,'','?lang='+t('en','de'));render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)$('play').click()})
$('speed').oninput()
render()
