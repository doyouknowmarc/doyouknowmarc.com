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
 const builtins=songs.length
 const groups={all:L('All','Alle'),films:L('Films','Filme'),anime:'Anime',games:'Games',piano:'Piano',own:L('My music','Eigene')}
 function category(i){
  if(i>=builtins)return 'own'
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
   const text=normalize([title,composer,openings[i-animeStart]?.[1],composer==='Frozen'?'Die Eiskönigin':'',composer==='Moana'?'Vaiana':''].join(' '))
   return (group==='all'||category(i)===group)&&terms.every(t=>text.includes(t))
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
   if(!ids.length)list.textContent=group==='own'&&!query?L('Import music or enter a melody below.','Importiere Musik oder gib eine Melodie ein.'):L('No matches in this category.','Keine Treffer in dieser Kategorie.')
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
    b.querySelector('small').textContent=[opening?.[1]||composer,bpm+' BPM',film?.excerpt||i===animeStart+2?L('Excerpt','Auszug'):''].filter(Boolean).join(' · ')
    b.onclick=()=>{dialog.close();loadSong(i)}
    row.append(b)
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
  search.onkeydown=e=>{if(e.key==='Enter')list.querySelector('[data-song]')?.click()}
  $('importMidi').onclick=()=>midiPanel()
  $('compose').onclick=customSong
  render()
  if(matchMedia('(pointer:fine)').matches)search.focus()
 }
 $('browse').textContent=L('Song library','Songbibliothek')
 $('songs').onclick=()=>open()
 $('next').onclick=()=>{
  const ids=order()
  loadSong(ids[(ids.indexOf(current)+1)%ids.length])
 }
 function syncLink(i){
  if(location.protocol==='file:')return
  const hash=filmScores[i-filmStart]?.slug||(i===zanarkandIndex?'zanarkand':i===1||i>=builtins?'':'song-'+i)
  history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''))
 }
 return {open,art,cover,restore,syncLink}
})()
