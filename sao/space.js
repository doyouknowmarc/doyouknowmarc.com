// Article centers are world points. Text stays upright and readable like a billboard.
const $=s=>document.querySelector(s)
const pins=new Map()
let placing=null
let mode='', session, hit, plane, lastSeen, detector, busy=false
const status=$('#tracking')
const scan=document.createElement('canvas')
const ctx=scan.getContext('2d',{willReadFrequently:true})
function state(text,ready=false){
  if(status.textContent!==text)status.textContent=text
  document.body.classList.toggle('ready',ready)
}
export function updateButtons(){
  if(mode==='xr')$('#placeHere').disabled=!hit
  for(const card of document.querySelectorAll('.reader')){
    const b=card.querySelector('.pin')
    const label=pins.has(card)?'Lösen':mode==='xr'?'Ziel wählen':'Anheften'
    if(b.textContent!==label)b.textContent=label
    b.disabled=!pins.has(card)&&mode!=='xr'&&!plane
  }
}
function project(card,x,y,visible=true){
  card.classList.toggle('away',!visible || !Number.isFinite(x+y))
  if(visible && Number.isFinite(x+y)){
    card.style.left=x-card.offsetWidth/2+'px'
    card.style.top=y-card.offsetHeight/2+'px'
  }
}
export function release(card){
  const pin=pins.get(card)
  if(!pin)return
  pins.delete(card)
  pin.anchor?.delete()
  card.classList.remove('pinned','away')
  card.style.left=pin.left
  card.style.top=pin.top
  updateButtons()
}
function aimAt(card){
  placing=card
  document.body.classList.toggle('placing',!!card)
}
export function pinCard(card){
  if(mode==='xr'&&!pins.has(card)&&!placing)return aimAt(card)
  aimAt(null)
  if(pins.has(card))return release(card)
  if(!mode || !(mode==='marker'?plane:hit))return
  const pin={left:card.style.left,top:card.style.top}
  if(mode==='marker'){
    const r=card.getBoundingClientRect()
    pin.uv=plane.inverse(r.left+r.width/2,r.top+r.height/2)
    if(!pin.uv.every(Number.isFinite))return
  }else{
    Object.assign(pin,{point:hit.point,pending:true})
  }
  pins.set(card,pin)
  card.classList.add('pinned')
  updateButtons()
}
function clear(){
  aimAt(null)
  for(const card of pins.keys())release(card)
  mode=''
  session=plane=hit=null
  document.body.classList.remove('spatial','xr','ready')
  state('')
  $('#room').textContent='Raum'
  window.dispatchEvent(new Event('resize'))
}
export function stopSpace(){
  if(session)session.end().catch(clear)
  else clear()
}
function start(modeName){
  mode=modeName
  document.body.classList.add('spatial')
  $('#room').textContent='AR aus'
  updateButtons()
}
// Projective mapping of the unit marker square to its four camera corners.
export function mapping([a,b,c,d]){
  const i=b.x-c.x,j=d.x-c.x,k=b.y-c.y,l=d.y-c.y
  const u=a.x-b.x+c.x-d.x,v=a.y-b.y+c.y-d.y
  const g=(u*l-v*j)/(i*l-j*k),h=(i*v-k*u)/(i*l-j*k)
  const A=b.x*(1+g)-a.x,B=d.x*(1+h)-a.x
  const C=b.y*(1+g)-a.y,D=d.y*(1+h)-a.y
  return {
    inverse(x,y){
      const p=A-g*x,q=B-h*x,r=C-g*y,s=D-h*y
      return [((x-a.x)*s-(y-a.y)*q)/(p*s-q*r),((y-a.y)*p-(x-a.x)*r)/(p*s-q*r)]
    },
    at(x,y){
      const z=1+g*x+h*y
      return [(A*x+B*y+a.x)/z,(C*x+D*y+a.y)/z,z>0]
    }
  }
}
let previous, lastScan=0
export function scanMarker(video,t){
  if(mode!=='marker'||t-lastScan<60)return
  lastScan=t
  const w=video.videoWidth,h=video.videoHeight
  const scale=Math.max(innerWidth/w,innerHeight/h)
  if(scan.width!==640 || scan.height!==Math.round(640*h/w)){
    scan.width=640
    scan.height=Math.round(640*h/w)
  }
  ctx.drawImage(video,0,0,scan.width,scan.height)
  const marker=detector.detect(ctx.getImageData(0,0,scan.width,scan.height)).find(m=>m.id===433)
  if(marker){
    lastSeen=t
    const corners=marker.corners.map((p,n)=>{
      const x=innerWidth/2+(.5-p.x/scan.width)*w*scale
      const y=innerHeight/2+(p.y/scan.height-.5)*h*scale
      const old=previous?.[n]
      if(!old)return {x,y}
      const f=Math.min(1,.16+Math.hypot(x-old.x,y-old.y)/25)
      return {x:old.x+(x-old.x)*f,y:old.y+(y-old.y)*f}
    })
    previous=corners
    plane=mapping(corners)
    state('Marker erkannt · Fenster platzieren und anheften',true)
    for(const [card,pin] of pins)project(card,...plane.at(...pin.uv))
  }else if(!lastSeen||t-lastSeen>320){
    plane=previous=null
    state('Marker vollständig ins Bild halten')
    for(const card of pins.keys())project(card,0,0,false)
  }
  updateButtons()
}
async function startXR(){
  const xr=await navigator.xr.requestSession('immersive-ar',{
    requiredFeatures:['hit-test','dom-overlay'],optionalFeatures:['anchors'],
    domOverlay:{root:document.body}
  })
  session=xr
  xr.addEventListener('end',clear,{once:true})
  const gl=document.createElement('canvas').getContext('webgl',{xrCompatible:true,alpha:true})
  if(!gl)throw Error()
  const layer=new XRWebGLLayer(xr,gl)
  xr.updateRenderState({baseLayer:layer})
  const local=await xr.requestReferenceSpace('local')
  const viewer=await xr.requestReferenceSpace('viewer')
  const source=await xr.requestHitTestSource({space:viewer})
  if(xr!==session)return
  document.body.classList.add('xr')
  start('xr')
  function draw(t,frame){
    if(session!==xr)return
    xr.requestAnimationFrame(draw)
    gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer)
    gl.clearColor(0,0,0,0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const view=frame.getViewerPose(local)?.views[0]
    const result=frame.getHitTestResults(source)[0]
    const point=result?.getPose(local)?.transform.position
    hit=point && view?{point}:null
    state(!placing?'Im Beitrag „Ziel wählen“ antippen':hit?'Ziel erkannt':'Kamera langsam auf eine Fläche richten',!!hit)
    updateButtons()
    for(const [card,pin] of pins){
      // createAnchor must run in an active XR frame. Keep the local pose on runtimes without anchors.
      if(pin.pending){
        if(frame.createAnchor && (!xr.enabledFeatures || xr.enabledFeatures.includes('anchors'))){
          try{
            frame.createAnchor(new XRRigidTransform({x:pin.point.x,y:pin.point.y,z:pin.point.z}),local)
              .then(a=>{if(pins.get(card)===pin)pin.anchor=a;else a.delete()}).catch(()=>{})
          }catch{}
        }
        pin.pending=false
      }
      const p=pin.anchor?frame.getPose(pin.anchor.anchorSpace,local)?.transform.position:pin.point
      if(!p||!view){project(card,0,0,false);continue}
      const camera=new DOMPoint(p.x,p.y,p.z).matrixTransform(DOMMatrix.fromFloat32Array(view.transform.inverse.matrix))
      const clip=camera.matrixTransform(DOMMatrix.fromFloat32Array(view.projectionMatrix))
      project(card,(1+clip.x/clip.w)*innerWidth/2,(1-clip.y/clip.w)*innerHeight/2,clip.w>0)
    }
  }
  xr.requestAnimationFrame(draw)
}
export function setupSpace({startCamera,stopCamera,hideMenu}){
  const dialog=$('#space')
  $('#placeHere').onclick=()=>{if(hit && placing)pinCard(placing)}
  $('#cancelPlace').onclick=()=>aimAt(null)
  $('#room').onclick=()=>{
    if(mode)return stopSpace()
    dialog.showModal()
  }
  $('#cancelRoom').onclick=()=>dialog.close()
  navigator.xr?.isSessionSupported('immersive-ar').then(supported=>{
    if(supported){$('#xr').disabled=false;$('#xr').textContent='WebXR starten'}
  }).catch(()=>{})
  async function launch(kind){
    if(busy)return
    busy=true
    dialog.close()
    hideMenu()
    try{
      if(kind==='xr'){
        stopCamera()
        await startXR()
      }else{
        const {Detector}=await import('./aruco.js')
        detector??=new Detector()
        if(!await startCamera())return
        previous=null
        lastSeen=0
        start('marker')
        state('Marker vollständig ins Bild halten')
      }
    }catch(e){
      console.warn(e)
      stopSpace()
      $('#hint').textContent='AR konnte nicht starten. Berechtigung und Gerät prüfen.'
    }finally{busy=false}
  }
  $('#xr').onclick=()=>launch('xr')
  $('#marker').onclick=()=>launch('marker')
}
