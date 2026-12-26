// One explicitly selected input. No output ports, device writes or SysEx.
const midiInput=(()=>{
 let access=null,input=null,connecting=false,previousLabel=0,error=''
 const pedals=new Set()
 const supported=!!navigator.requestMIDIAccess&&window.isSecureContext
 function ports(){
  return access?[...access.inputs.values()].filter(p=>p.state==='connected'):[]
 }
 function reset(){
  pedals.clear()
  updatePedal()
  for(const id of [...held.keys()])if(String(id).startsWith('midi:'))release(id)
  flush()
 }
 function message(event){
  const [status,pitch,value]=event.data
  const cmd=status&240,channel=status&15,id='midi:'+channel+':'+pitch
  if(cmd===128||cmd===144&&value===0){release(id);return}
  if(cmd===176){
   if(pitch===64){
    if(value>=64)pedals.add(channel)
    else pedals.delete(channel)
    updatePedal()
   }else if(pitch===120||pitch===123)reset()
   else if(pitch===121){pedals.delete(channel);updatePedal()}
   return
  }
  if(cmd!==144||pitch<21||pitch>108||!value||document.hidden)return
  if(dialog.open){
   if($('midiStatus'))$('midiStatus').textContent=note(pitch)+' · '+L('Velocity ','Anschlag ')+value
   else return
  }
  if(held.has(id))release(id)
  if(dialog.open){
   strike(id,pitch,value)
   return
  }
  press(id,pitch,value)
 }
 function detach(){
  if(!input)return
  const old=input
  old.onmidimessage=null
  input=null
  pauseRun()
  reset()
  old.close().catch(()=>{})
  label=previousLabel
  draw()
 }
 function update(){
  $('midi').setAttribute('aria-pressed',!!input)
  $('midi').title=input?.name||L('Connect a MIDI piano','MIDI-Piano verbinden')
  const select=$('midiPorts')
  if(!select)return
  const list=ports(),selected=input?.id||select.value
  select.replaceChildren()
  for(const port of list)select.add(new Option(port.name||port.manufacturer||'MIDI',port.id))
  if(list.some(p=>p.id===selected))select.value=selected
  select.hidden=!list.length
  select.disabled=connecting
  $('midiConnect').disabled=connecting||!supported
  $('midiConnect').textContent=connecting?L('Connecting…','Verbinde…'):!access?L('Find MIDI devices','MIDI-Geräte suchen'):!list.length?L('Refresh','Aktualisieren'):L('Connect piano','Piano verbinden')
  $('midiDisconnect').hidden=!input
  $('midiStatus').textContent=error||(!supported?L('Web MIDI is unavailable here. Open the HTTPS site in desktop Chrome or Edge.','Web MIDI ist hier nicht verfügbar. Öffne die HTTPS-Seite in Chrome oder Edge am Computer.'):input?L('Connected · ','Verbunden · ')+(input.name||'MIDI'):access&&!list.length?L('No MIDI input found. Connect a keyboard and check the cable.','Kein MIDI-Eingang gefunden. Verbinde dein Keyboard und prüfe das Kabel.'):access?L('Choose an input.','Wähle einen Eingang.'):L('Connect your piano and allow MIDI access in the browser.','Schließe dein Piano an und erlaube den MIDI-Zugriff im Browser.'))
 }
 function changed(){
  if(input&&input.state!=='connected'){
   detach()
   error=L('Piano disconnected. Reconnect and select it again.','Verbindung getrennt. Schließe das Piano wieder an und wähle es erneut aus.')
  }
  update()
 }
 async function connect(){
  if(connecting||!supported)return
  audio()
  const selected=$('midiPorts').value
  connecting=true;error='';update()
  try{
   if(!access){
    access=await navigator.requestMIDIAccess({sysex:false})
    access.onstatechange=changed
   }
   if(!dialog.open||!$('midiPorts'))return
   const list=ports()
   const target=selected?list.find(p=>p.id===selected):list.length===1?list[0]:null
   if(!target)return
   if(target!==input){
    await target.open()
    if(target.state!=='connected'||!dialog.open||!$('midiPorts')){await target.close();return}
    detach()
    input=target
    previousLabel=label
    label=3;octave=0
    input.onmidimessage=message
    draw()
   }
   dialog.close()
  }catch(e){
   error=['NotAllowedError','SecurityError'].includes(e.name)
    ?L('Allow MIDI in the site permissions, then try again.','Erlaube MIDI in den Website-Berechtigungen und versuche es erneut.')
    :L('Could not open the input. Check your piano and try again.','Eingang nicht verfügbar. Prüfe das Piano und versuche es erneut.')
  }finally{connecting=false;update()}
 }
 $('midi').onclick=()=>{
  panel('MIDI · Piano',`
   <small id="midiStatus" role="status"></small>
   <select id="midiPorts" aria-label="MIDI input" hidden></select>
   <button id="midiConnect" aria-pressed="true"></button>
   <button id="midiDisconnect" hidden>${L('Disconnect','Verbindung trennen')}</button>
   <label><input id="midiLocal" type="checkbox"> ${L('Play MIDI keys through Nocturne','MIDI-Tasten über Nocturne hören')}</label>
   <small>${L('Turn this off if your piano already makes sound. The backing part still plays.','Bei einem Piano mit eigenem Klang kannst du dies ausschalten. Die Begleitung bleibt hörbar.')}</small>
   <hr><small>${L('The first connection opens all 88 keys. Practice follows the displayed pitches. Middle C is C4.','Beim Verbinden siehst du alle 88 Tasten. Spiele beim Üben die angezeigten Töne. Das mittlere C ist C4.')}</small>
   <button id="midiDone">${L('Done','Fertig')}</button>`)
  $('midiLocal').checked=midiSound
  $('midiLocal').onchange=e=>{reset();midiSound=e.target.checked;savePref('midiSound',midiSound)}
  $('midiConnect').onclick=connect
  $('midiDisconnect').onclick=()=>{detach();error='';update()}
  $('midiDone').onclick=()=>dialog.close()
  update()
 }
 window.addEventListener('blur',()=>{pedals.clear();updatePedal()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&input)reset()})
 return {get connected(){return !!input},get sustain(){return pedals.size>0}}
})()
