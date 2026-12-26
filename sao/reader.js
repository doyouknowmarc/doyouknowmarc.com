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
    if(node.matches('img,video')){
      const path=node.getAttribute('src') || node.getAttribute('poster')
      if(!path || node.matches('video:not([poster])'))continue
      const src=new URL(node.matches('video')?node.getAttribute('poster'):path,url)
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
function front(card){
  for(const item of cards.values())item.classList.remove('front')
  card.classList.add('front')
  card.style.zIndex=String(cards.size+1)
  const all=[...cards.values()].sort((a,b)=>a.style.zIndex-b.style.zIndex)
  all.forEach((c,i)=>c.style.zIndex=i+1)
}
export function arrange(){
  const list=[...cards.values()]
  const n=list.length
  if(!n)return
  const w=list[0].offsetWidth,h=list[0].offsetHeight
  const step=Math.min(w+18,(innerWidth-w-12)/Math.max(1,n-1))
  list.forEach((c,i)=>place(c,(innerWidth-w)/2+(i-(n-1)/2)*step,
      (innerHeight-h)/2+ (step<w && n>1 ? (i/(n-1)-.5)*innerHeight*.13 : 0)))
}
window.addEventListener('resize',()=>cards.forEach(c=>place(c,c.offsetLeft,c.offsetTop)))
export function openPost(label,slug){
  if(cards.has(slug))return front(cards.get(slug))
  const url=base+'/blog/'+slug+'/'
  const card=document.createElement('section')
  card.className='reader'
  card.innerHTML='<div class="handle"><span>⠿</span><strong></strong><button aria-label="Beitrag schließen">×</button></div><div class="paper" tabindex="0" lang="en">Lädt …</div><div class="tools"><a target="_blank" rel="noopener">Original ↗</a><button aria-label="Hoch">↑</button><button aria-label="Weiterlesen">↓</button></div>'
  card.querySelector('strong').textContent=label
  card.querySelector('a').href=url
  const body=card.querySelector('.paper')
  const [close,up,down]=card.querySelectorAll('button')
  close.onclick=()=>{cards.delete(slug);card.remove()}
  up.onclick=()=>body.scrollBy({top:-body.clientHeight*.8,behavior:'smooth'})
  down.onclick=()=>body.scrollBy({top:body.clientHeight*.8,behavior:'smooth'})
  card.onpointerdown=e=>{
    front(card)
    if(!e.target.closest('.handle')||e.target.closest('button'))return
    card.setPointerCapture(e.pointerId)
    beginGrab(e.target,{x:e.clientX,y:e.clientY},e.pointerId)
  }
  card.onpointermove=e=>moveGrab({x:e.clientX,y:e.clientY},e.pointerId)
  card.onlostpointercapture=e=>endGrab(e.pointerId)
  cards.set(slug,card)
  world.append(card)
  front(card)
  const w=card.offsetWidth,h=card.offsetHeight
  const slot=innerWidth<w*2+32 ? 2 : (cards.size-1)%3
  place(card,slot===0?Math.max(12,(innerWidth-2*w-20)/2):slot===1?Math.min(innerWidth-w-12,(innerWidth+20)/2):(innerWidth-w)/2,
    (innerHeight-h)/2+(innerWidth<w*2+32 ? 0 : slot*22))
  read(url,body).catch(()=>body.textContent='Laden fehlgeschlagen. Öffne den Beitrag über „Original“.')
}
export function beginGrab(el,p,id='hand'){
  const card=el?.closest('.reader')
  if(!card || grab || el.closest('button,a'))return false
  front(card)
  const scroll=el.closest('.paper')
  grab={id,card,scroll,x:p.x-card.offsetLeft,y:p.y-card.offsetTop,top:p.y+(scroll?.scrollTop||0)}
  card.classList.add('grabbed')
  return true
}
export function moveGrab(p,id='hand'){
  if(grab?.id!==id)return
  if(grab.scroll)grab.scroll.scrollTop=grab.top-p.y
  else place(grab.card,p.x-grab.x,p.y-grab.y)
}
export function endGrab(id='hand'){
  if(grab?.id!==id)return
  grab.card.classList.remove('grabbed')
  grab=null
}
