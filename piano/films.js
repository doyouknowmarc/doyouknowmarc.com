// The keyboard reduction and full piano voicings share one set of note times.
const filmStart=songs.length
for(const f of filmScores){
 if(f.slug==='reflection')f.title=L('Reflection · Spiegelbild','Spiegelbild · Reflection')
 songs.push([f.title,f.film,f.bpm,f.sequence,f.excerpt?L('Excerpt','Auszug'):L('Film music','Filmmusik'),f.theme])
}
