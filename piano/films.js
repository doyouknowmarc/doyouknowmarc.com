// The keyboard reduction and full piano voicings share one set of note times.
const filmStart=songs.length
for(const f of filmScores){
 if(f.slug==='reflection')f.title=L('Reflection · Spiegelbild','Spiegelbild · Reflection')
 songs.push([f.title,f.film,f.bpm,f.sequence,f.excerpt?L('Excerpt','Auszug'):L('Film music','Filmmusik'),f.theme])
}
function filmMenu(){
 const entries=filmScores.map(f=>{
  const last=f.sequence.at(-1),seconds=Math.round((last[1]+last[2])*60/f.bpm)
  const length=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  const film=german&&f.film==='Frozen'?'Die Eiskönigin':f.film
  return '<span class="filmTitle">'+f.title+'</span><small>'+film+' · '+length+(f.excerpt?L(' excerpt',' Auszug'):'')+'</small>'
 })
 choose(L('Film music','Filmmusik'),entries,current-filmStart,i=>loadSong(filmStart+i))
 const list=$('options')
 list.querySelectorAll('button').forEach((btn,i)=>{
  btn.classList.add('filmItem')
  btn.dataset.film=filmScores[i].slug
  btn.dataset.art=filmScores[i].theme
 })
 list.insertAdjacentHTML('afterbegin','<small>'+L('Choose a song, then press ▶ to listen or Falling notes to learn.','Wähle ein Lied und drücke ▶ zum Anhören oder „Fallende Noten“ zum Üben.')+'</small>')
 list.insertAdjacentHTML('beforeend','<details><summary>'+L('MIDI sources','MIDI-Quellen')+'</summary>'+filmScores.map(f=>'<small><a target="_blank" rel="noopener noreferrer" href="'+f.source+'">'+f.title+' · '+f.credit+' ↗</a></small>').join('')+'</details>')
 dialog.scrollTop=0
}
