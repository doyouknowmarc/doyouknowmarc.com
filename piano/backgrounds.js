// Uploaded pictures never leave the browser. Store only a resized JPEG.
const backgrounds=(()=>{
 const trigger=$('theme')
 trigger.ariaLabel=trigger.querySelector('span').textContent=L('Background','Hintergrund')
 let picture=pref('picture','')
 function usePicture(){
  if(picture)document.body.style.setProperty('--upload','url('+picture+')')
  else document.body.style.removeProperty('--upload')
 }
 usePicture()
 async function resize(file){
  if(!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error()
  const src=URL.createObjectURL(file)
  try{
   const img=new Image()
   img.src=src;await img.decode()
   const scale=Math.min(1,1920/img.naturalWidth,1440/img.naturalHeight)
   const canvas=document.createElement('canvas')
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
   canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
   return canvas.toDataURL('image/jpeg',.84)
  }finally{URL.revokeObjectURL(src)}
 }
 trigger.onclick=()=>{
  panel(trigger.ariaLabel,`
   <button id="automatic">${L('Match background to song','Hintergrund dem Song anpassen')}</button>
   <small>${L('Choose a picture below to keep it across songs.','Wähle unten ein festes Bild für alle Songs.')}</small>
   <div id="looks"></div>
   <input type="file" id="photoFile" accept="image/jpeg,image/png,image/webp" hidden>
   <div class="imports"><button id="upload">${L('Choose my own image','Eigenes Bild wählen')}</button><button id="forget">${L('Remove image','Bild entfernen')}</button></div>
   <small role="status" id="photoInfo">${L('JPG, PNG or WebP · Stored only in this browser','JPG, PNG oder WebP · Nur in diesem Browser gespeichert')}</small>
   <hr><label for="power">${L('Effect intensity','Effektstärke')} <output id="percent"></output></label>
   <input type="range" min="0" max="150" step="10" id="power" value="${visuals.power*100}">
   <div class="imports"><button id="demo">${L('Test effect ♪','Effekt testen ♪')}</button><button id="done" aria-pressed="true">${L('Done','Fertig')}</button></div>`)
  dialog.dataset.panel='gallery'
  function render(){
   $('automatic').setAttribute('aria-pressed',visuals.automatic)
   $('forget').hidden=!picture
   $('looks').replaceChildren()
   const choices={...visuals.titles}
   if(picture)choices.custom=L('My image','Mein Bild')
   for(const [name,title] of Object.entries(choices)){
    const b=document.createElement('button'),image=document.createElement('i')
    b.dataset.look=name
    visuals.thumbnail(image,name)
    b.append(image,title)
    b.setAttribute('aria-pressed',!visuals.automatic&&visuals.theme===name)
    b.onclick=()=>{visuals.apply(name,false);render();$('looks').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
    $('looks').append(b)
   }
  }
  $('automatic').onclick=()=>{visuals.apply(library.art(current),true);render()}
  $('upload').onclick=()=>$('photoFile').click()
  $('photoFile').onchange=async e=>{
   const input=e.target,file=input.files[0]
   if(!file)return
   try{
    const data=await resize(file)
    if(!dialog.open||!input.isConnected)return
    picture=data;usePicture();savePref('picture',data)
    visuals.apply('custom',false);render()
    $('photoInfo').textContent=pref('picture','')===data?L('Saved in this browser.','In diesem Browser gespeichert.'):L('Storage full. Active for this session only.','Speicher voll. Nur für diese Sitzung aktiv.')
   }catch{if(input.isConnected)$('photoInfo').textContent=L('Cannot open this image. Try JPG, PNG or WebP.','Bild nicht lesbar. Bitte JPG, PNG oder WebP wählen.')}
   input.value=''
  }
  $('forget').onclick=()=>{
   picture='';usePicture();savePref('picture','')
   if(visuals.theme==='custom')visuals.apply(library.art(current),true)
   $('photoInfo').textContent=L('Image removed.','Bild entfernt.');render()
  }
  $('power').oninput=()=>{
   visuals.strength(+$('power').value/100)
   $('percent').textContent=$('power').value+' %'
   $('power').style.setProperty('--v',visuals.power/1.5*100+'%')
  }
  $('power').oninput()
  $('demo').onclick=()=>{
   dialog.close()
   const n=60,end=light(n),release=voice(n)
   setTimeout(()=>{release();end()},350)
  }
  $('done').onclick=()=>dialog.close()
  render()
 }
})()
