// One catalogue for the picker, deep links, and transport.
const library=(()=>{
 const animeStart=songs.length
 function restore(i){
  const [title,,artist,,,look]=openings[i]
  let data=openingLessons[i]
  try{
   const saved=JSON.parse(localStorage.getItem('nocturne.lesson.'+i))
   if(saved?.sequence?.length&&saved.tempo>0)data=saved
  }catch{}
  songs[animeStart+i]=[title,artist,data.tempo,data.sequence,'MIDI',look||['ink','pixel'][i-3]]
 }
 openings.forEach((_,i)=>restore(i))
 // Append after the openings to preserve stored favorites and numbered links.
 const classicStart=songs.length
 for(const c of newClassics)songs.push([c.title,c.composer,c.tempo,c.score,L('Piano','Klavier'),c.theme])
 const builtins=songs.length
 const saved=pref('favorites',[])
 const favorites=new Set(Array.isArray(saved)?saved:[])
 const groups={all:L('All','Alle'),favorites:L('Favorites','Favoriten'),films:L('Films','Filme'),anime:'Anime',games:'Games',piano:'Piano',own:L('My music','Eigene')}
 function category(i){
  if(i>=builtins)return 'own'
  if(i>=classicStart)return 'piano'
  if(i>=animeStart)return 'anime'
  if(i>=filmStart)return 'films'
  return i===zanarkandIndex?'games':'piano'
 }
 // Keep named lesson art stable across language changes.
 const pianoScenes={'Jingle Bells':'winter','London Bridge':'heights','Happy Birthday':'fun',
  'Greensleeves':'meadow','Auld Lang Syne':'winter','When the Saints':'surge',
  'Morning Mood':'meadow','Morgenstimmung':'meadow','Amazing Grace':'reef'}
 function art(i){return songs[i][5]||pianoScenes[songs[i][0]]||'classic'}
 function cover(el,i){
  el.dataset.look=art(i)
  visuals.thumbnail(el,art(i))
 }
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
 const order=()=>songs.map((_,i)=>i).sort((a,b)=>songs[a][0].localeCompare(songs[b][0],document.documentElement.lang))
 let group='all',query=''
 function matches(){
  const terms=normalize(query).trim().split(/\s+/)
  return order().filter(i=>{
   const [title,composer]=songs[i]
   const text=normalize([title,composer,newClassics[i-classicStart]?.aliases,openings[i-animeStart]?.[1],composer==='Frozen'?'Die Eiskönigin':'',composer==='Moana'?'Vaiana':''].join(' '))
   return (group==='all'||category(i)===group||(group==='favorites'&&favorites.has(i)))&&terms.every(t=>text.includes(t))
  })
 }
 function open(filter='all'){
  group=filter;query=''
  panel(L('Song library','Songbibliothek'),`
   <input type="search" id="searchSongs" autocomplete="off">
   <div id="genres"></div>
   <div id="results"></div>
   <div class="imports"><button id="importMidi">+ ${L('Import MIDI or audio','MIDI oder Audio importieren')}</button><button id="compose">+ ${L('Write melody','Melodie eingeben')}</button></div>`)
  dialog.dataset.panel='library'
  const search=$('searchSongs'),list=$('results')
  search.ariaLabel=search.placeholder=L('Search by title, film or artist','Titel, Film oder Künstler suchen')
  function render(){
   for(const button of $('genres').children)button.setAttribute('aria-pressed',group===button.dataset.group)
   list.replaceChildren()
   const ids=matches()
   if(!ids.length&&group==='favorites'&&!query)list.textContent=L('Tap the star beside a song to save it here.','Tippe auf den Stern neben einem Song, um ihn hier zu speichern.')
   else if(!ids.length)list.textContent=group==='own'&&!query?L('Import music or enter a melody below.','Importiere Musik oder gib eine Melodie ein.'):L('No matches in this category.','Keine Treffer in dieser Kategorie.')
   for(const i of ids){
    const [title,composer,bpm]=songs[i],opening=openings[i-animeStart],film=filmScores[i-filmStart]
    const row=document.createElement('div')
    row.className='songRow'
    const b=document.createElement('button')
    b.dataset.song=i
    b.setAttribute('aria-pressed',i===current)
    b.innerHTML='<i></i><span><strong></strong><small></small></span>'
    cover(b.firstChild,i)
    b.querySelector('strong').textContent=title
    b.querySelector('small').textContent=[opening?.[1]||composer,bpm+' BPM',newClassics[i-classicStart]?.sections?L('Short version','Kurzfassung'):film?.excerpt||i===animeStart+2?L('Excerpt','Auszug'):''].filter(Boolean).join(' · ')
    b.onclick=()=>{dialog.close();if(i!==current)loadSong(i)}
    row.append(b)
    if(i<builtins){
     const star=document.createElement('button')
     star.className='favorite'
     star.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 15 8.5 22 9.5 17 14.5 18.3 21.6 12 18.2 5.7 21.6 7 14.5 2 9.5 9 8.5Z"/></svg>'
     function mark(){
      const on=favorites.has(i)
      star.setAttribute('aria-pressed',on)
      star.ariaLabel=star.title=(on?L('Remove from favorites','Aus Favoriten entfernen'):L('Add to favorites','Zu Favoriten hinzufügen'))+' · '+title
     }
     star.onclick=()=>{
      if(favorites.has(i))favorites.delete(i)
      else favorites.add(i)
      savePref('favorites',[...favorites]);mark()
      if(group==='favorites'){
       const scroll=list.scrollTop,position=ids.indexOf(i)
       render();list.scrollTop=scroll
       const stars=list.querySelectorAll('.favorite')
       ;(stars[position]||stars[position-1]||search).focus({preventScroll:true})
      }
     }
     mark();row.append(star)
    }
    if(opening){
     const more=document.createElement('button')
     more.className='details';more.textContent='•••'
     more.ariaLabel=more.title=L('Tutorial and MIDI','Tutorial und MIDI')+' · '+title
     more.onclick=()=>animeSong(i-animeStart)
     row.append(more)
    }
    list.append(row)
   }
   const credits=ids.map(i=>filmScores[i-filmStart]).filter(Boolean)
   if(ids.includes(classicStart)){
    const info=document.createElement('details')
    info.innerHTML='<summary>Flohwalzer · '+L('Credits','Quelle')+'</summary><a href="https://commons.wikimedia.org/wiki/File:Flohwalzer_F-sharp.mid" target="_blank" rel="noopener">Michael Bednarek · Flohwalzer F-sharp.mid ↗</a><small>'+L('Adapted rhythm, note lengths and hand parts. Original MIDI and adaptation','Rhythmus, Tonlängen und Handaufteilung angepasst. Original-MIDI und Bearbeitung')+' · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0 ↗</a></small>'
    list.append(info)
   }
   if(credits.length){
    const details=document.createElement('details')
    details.innerHTML='<summary>'+L('MIDI sources','MIDI-Quellen')+'</summary>'
    for(const f of credits){
     const a=document.createElement('a')
     a.href=f.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent=f.title+' · '+f.credit+' ↗'
     details.append(a)
    }
    list.append(details)
   }
   list.scrollTop=0
  }
  for(const [id,title] of Object.entries(groups)){
   const b=document.createElement('button')
   b.textContent=title;b.dataset.group=id
   b.onclick=()=>{group=id;render()}
   $('genres').append(b)
  }
  search.oninput=()=>{query=search.value;render()}
  search.onkeydown=e=>{
   if(e.isComposing)return
   const first=list.querySelector('[data-song]')
   if(e.key==='Enter')first?.click()
   if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}
  }
  list.onkeydown=e=>{
   if(!e.target.matches('[data-song]')||!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return
   const entries=[...list.querySelectorAll('[data-song]')]
   const columns=getComputedStyle(list).gridTemplateColumns.split(' ').length
   const delta={ArrowDown:columns,ArrowUp:-columns,ArrowLeft:-1,ArrowRight:1}
   const target=entries.indexOf(e.target)+delta[e.key]
   e.preventDefault()
   if(target<0)search.focus()
   else entries[Math.min(target,entries.length-1)].focus()
  }
  $('importMidi').onclick=()=>midiPanel()
  $('compose').onclick=customSong
  render()
  if(matchMedia('(pointer:fine)').matches)search.focus()
  const selected=list.querySelector('[data-song][aria-pressed=true]')
  if(selected&&list.scrollHeight>list.clientHeight){
   const box=list.getBoundingClientRect(),row=selected.getBoundingClientRect()
   list.scrollTop=row.top-box.top-(box.height-row.height)/2
  }
 }
 $('browse').textContent=L('Song library','Songbibliothek')
 $('songs').onclick=()=>open()
 $('next').onclick=()=>{
  const ids=order()
  loadSong(ids[(ids.indexOf(current)+1)%ids.length])
 }
 function syncLink(i){
  if(location.protocol==='file:')return
  const hash=newClassics[i-classicStart]?.slug||filmScores[i-filmStart]?.slug||(i===zanarkandIndex?'zanarkand':i===1||i>=builtins?'':'song-'+i)
  const root=location.pathname.replace(/(?:flohwalzer|goodbye-my-lover)\/(index\.html)?$/,'')
  const target=['flohwalzer','goodbye-my-lover'].includes(hash)&&root==='/piano/'?root+hash+'/'+location.search:root+location.search+(hash?'#'+hash:'')
  history.replaceState(null,'',target)
 }
 function classicIndex(slug){
  const pos=newClassics.findIndex(c=>c.slug===slug)
  return pos<0?-1:classicStart+pos
 }
 return {open,art,cover,restore,syncLink,classicIndex,lesson:i=>newClassics[i-classicStart]}
})()
