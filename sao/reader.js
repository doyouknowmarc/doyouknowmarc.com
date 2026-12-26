import {pinCard,release,updateButtons} from './space.js'
const world=document.querySelector('#world')
const base = location.pathname.startsWith('/sao/') ? location.origin : 'https://doyouknowmarc.com'
export const cards=new Map()
let grab=null

// Copy only reading content. No site scripts, embeds, cookies or forms in the cards.
async function read(url,body){
  const res=await fetch(url,{credentials:'omit'})
  if(!res.ok) throw Error(res.status)
  const template=document.createElement('template')
  template.innerHTML=await res.text()
  const source=template.content.querySelector('main article')
  if(!source)throw Error('Missing article')
  source.querySelectorAll('.post-actions,.eyebrow,script,style').forEach(el=>el.remove())
  const out=document.createDocumentFragment()
  for(const node of source.querySelectorAll('h1,h2,h3,p,li,pre,figcaption,img,video,tr,blockquote')){
    if(node.parentElement.closest('li,blockquote,pre,tr'))continue
    if(node.matches('video')){
      const path=node.getAttribute('src')||node.querySelector('source')?.getAttribute('src')
      if(!path)continue
      const src=new URL(path,url)
      if(src.origin!==base)continue
      const video=document.createElement('video')
      video.controls=video.playsInline=true
      video.preload='none'
      video.src=src.href
      video.ariaLabel=node.getAttribute('aria-label')||'Video'
      const poster=node.getAttribute('poster')
      if(poster && new URL(poster,url).origin===base)video.poster=new URL(poster,url)
      for(const source of node.querySelectorAll('track[src]')){
        const href=new URL(source.getAttribute('src'),url)
        if(href.origin!==base)continue
        const track=document.createElement('track')
        Object.assign(track,{kind:'captions',src:href.href,label:source.label,srclang:source.srclang})
        video.crossOrigin='anonymous'
        video.append(track)
      }
      const play=document.createElement('button')
      play.className='play'
      play.textContent='▷ Video starten'
      video.onplay=()=>{
        for(const v of world.querySelectorAll('video'))if(v!==video)v.pause()
        play.textContent='Ⅱ Pause'
      }
      video.onpause=()=>play.textContent='▷ Abspielen'
      play.onclick=async()=>{
        if(!video.paused)return video.pause()
        try{await video.play()}catch{
          video.muted=true
          try{await video.play()}catch{play.textContent='Im Original öffnen ↗';play.onclick=()=>window.open(url,'_blank','noopener')}
        }
      }
      out.append(video,play)
    }else if(node.matches('img')){
      const path=node.getAttribute('src')
      if(!path)continue
      const src=new URL(path,url)
      if(src.origin!==base)continue
      const img=new Image()
      img.alt=node.getAttribute('alt')||''
      img.loading='lazy'
      img.src=src
      out.append(img)
    }else{
      const block=document.createElement(node.matches('h1,h2,h3')?'h3':'p')
      block.textContent=node.matches('tr')?Array.from(node.cells,c=>c.textContent.trim()).join(' · '):
        (node.matches('li')?'• ':'')+node.textContent.trim()
      if(node.matches('figcaption,.byline'))block.className='caption'
      if(block.textContent)out.append(block)
    }
  }
  body.replaceChildren(out)
}
function place(card,x,y){
  const margin=Math.min(80,innerHeight*.13)
  card.style.left=Math.max(0,Math.min(x,innerWidth-card.offsetWidth))+'px'
  card.style.top=Math.max(margin,Math.min(y,innerHeight-card.offsetHeight-margin))+'px'
}
export function front(card){
  if(card.classList.contains('front'))return
  document.dispatchEvent(new Event('focuschange'))
  for(const item of cards.values())item.classList.remove('front')
  card.classList.add('front')
  card.style.zIndex=String(cards.size+1)
  const all=[...cards.values()].sort((a,b)=>a.style.zIndex-b.style.zIndex)
  all.forEach((c,i)=>c.style.zIndex=i+1)
}
export function arrange(){
  const list=[...cards.values()].filter(c=>!c.classList.contains("pinned"))
  const n=list.length
  if(!n)return
  const w=list[0].offsetWidth,h=list[0].offsetHeight
  const step=Math.min(w+18,(innerWidth-w-12)/Math.max(1,n-1))
  list.forEach((c,i)=>place(c,(innerWidth-w)/2+(i-(n-1)/2)*step,
      (innerHeight-h)/2+ (step<w && n>1 ? (i/(n-1)-.5)*innerHeight*.13 : 0)))
}
window.addEventListener('resize',()=>cards.forEach(c=>!c.classList.contains("pinned")&&place(c,c.offsetLeft,c.offsetTop)))
export function openPost(label,slug){
  if(cards.has(slug)){
    const card=cards.get(slug)
    if(card.classList.contains('away'))release(card)
    return front(card)
  }
  const url=base+'/blog/'+slug+'/'
  const card=document.createElement('section')
  card.className='reader'
  card.innerHTML='<div class="handle"><span>⠿</span><strong></strong><button aria-label="Beitrag schließen">×</button></div><div class="paper" tabindex="0" lang="en">Lädt …</div><div class="tools"><a target="_blank" rel="noopener">Original ↗</a><button class="pin">Anheften</button><button aria-label="Hoch">↑</button><button aria-label="Weiterlesen">↓</button></div>'
  card.querySelector('strong').textContent=label
  card.querySelector('a').href=url
  const body=card.querySelector('.paper')
  const [close,pin,up,down]=card.querySelectorAll('button')
  pin.disabled=!document.body.classList.contains('ready')
  pin.onclick=()=>{front(card);pinCard(card)}
  close.onclick=()=>{
    release(card)
    for(const video of card.querySelectorAll('video'))video.pause()
    cards.delete(slug)
    card.remove()
    const next=[...cards.values()].sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]
    if(next)front(next)
    document.dispatchEvent(new Event('readerclose'))
  }
  up.onclick=()=>body.scrollBy({top:-body.clientHeight*.8,behavior:'smooth'})
  down.onclick=()=>body.scrollBy({top:body.clientHeight*.8,behavior:'smooth'})
  const handle=card.querySelector('.handle')
  let press
  card.onpointerdown=e=>{
    front(card)
    if(!e.target.closest('.handle')||e.target.closest('button'))return
    if(card.classList.contains('pinned'))return
    press={x:e.clientX,y:e.clientY}
    handle.setPointerCapture(e.pointerId)
    beginGrab(e.target,{x:e.clientX,y:e.clientY},e.pointerId)
  }
  card.onpointermove=e=>moveGrab({x:e.clientX,y:e.clientY},e.pointerId)
  handle.onclick=e=>{
    if(press && Math.hypot(e.clientX-press.x,e.clientY-press.y)<6 && !e.target.closest('button')&&!card.classList.contains('pinned'))document.dispatchEvent(new CustomEvent('arm',{detail:card}))
  }
  card.onlostpointercapture=e=>endGrab(e.pointerId)
  cards.set(slug,card)
  world.append(card)
  updateButtons()
  front(card)
  const w=card.offsetWidth,h=card.offsetHeight
  const slot=innerWidth<w*2+32 ? 2 : (cards.size-1)%3
  place(card,slot===0?Math.max(12,(innerWidth-2*w-20)/2):slot===1?Math.min(innerWidth-w-12,(innerWidth+20)/2):(innerWidth-w)/2,
    (innerHeight-h)/2+(innerWidth<w*2+32 ? 0 : slot*22))
  read(url,body).catch(()=>body.textContent='Laden fehlgeschlagen. Öffne den Beitrag über „Original“.')
}
export function beginGrab(el,p,id='hand'){
  const card=el?.closest('.reader')
  if(!card || grab || card.classList.contains('pinned') || el.closest('button,a'))return false
  front(card)
  grab={id,card,x:p.x-card.offsetLeft,y:p.y-card.offsetTop}
  card.classList.add('grabbed')
  return true
}
export function moveGrab(p,id='hand'){
  if(grab?.id!==id)return
  place(grab.card,p.x-grab.x,p.y-grab.y)
}
export function endGrab(id='hand'){
  if(grab?.id!==id)return
  grab.card.classList.remove('grabbed')
  grab=null
}
