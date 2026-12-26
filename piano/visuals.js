// Original, locally rendered stages. A 2D layer doubles as the WebGL fallback.
const visuals=(()=>{
 const art=$('scene'),gpu=$('shader'),fx=$('sparks'),ctx=art.getContext('2d'),pen=fx.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let theme='classic',power=reduced?0:1,gl,program,texture,frame=0,particles=[],origin=0,impact=-1e5
 const titles={classic:'Classic',pixel:'Pixel Drive',ink:'Dust & Ink',fun:'Fun',castle:'Skybound',surge:'Limit Break',lagoon:'Zanarkand',winter:'Frost',blossom:L('Magnolia','Magnolie'),reef:L('Ocean','Ozean'),heights:L('Sky garden','Himmelsgarten'),meadow:L('Clockwork','Uhrwerk')}
 const scenery=['winter','blossom','reef','heights','meadow']
 const still=()=>['classic','castle','lagoon',...scenery].includes(theme)
 function weather(){
  const snow=$('snow')
  const count=theme==='winter'&&!reduced?Math.round(Math.min(innerWidth/13,130)*power):0
  snow.replaceChildren()
  for(let i=0;i<count;i++){
   const flake=document.createElement('i'),depth=Math.random()
   flake.style.cssText='left:'+Math.random()*100+'%;width:'+(1.6+depth*4)+'px;opacity:'+(.35+.6*depth)+';animation-duration:'+(13-depth*8)+'s;animation-delay:-'+Math.random()*16+'s;--drift:'+(Math.random()*80-40)+'px'
   snow.append(flake)
  }
 }
 let seed
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function box(x,y,w,h,color){
  ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
 }
 function ramp(y,end,...colors){
  const g=ctx.createLinearGradient(0,y,0,end)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function polygon(points,color,line=0){
  ctx.beginPath()
  points.forEach(([x,y])=>ctx.lineTo(x,y))
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
  if(line){ctx.lineWidth=line;ctx.strokeStyle='#1b1220';ctx.stroke()}
 }
 function arcade(){
  art.width=480;art.height=144
  box(0,0,480,144,ramp(0,113,'#08062c','#25115d','#993898','#f56891','#ffa971'))
  for(let i=0;i<165;i++){
   let x=rand()*480,y=rand()*78
   box(x,y,1,1,'#ffeeff')
   if(i%14===0){box(x-1,y,3,1,'#ffd9ff');box(x,y-1,1,3,'#ffd9ff')}
  }
  const sun=ramp(27,107,'#fff9a6','#ffb54f','#ff4e97','#ff188e')
  for(let y=-39;y<=39;y++){
   let w=Math.round(Math.sqrt(39**2-y**2))
   if(y<-4||y%6>Math.floor((y+5)/13))box(240-w,68+y,2*w,1,sun)
  }
  for(let i=0;i<45;i++)box(rand()*480,52+rand()*43,rand()*44,1,'#ffb4ca77')
  for(let layer=0;layer<3;layer++){
   for(let x=0;x<480;){
    const w=4+Math.floor(rand()*16),h=5+Math.floor(rand()*(layer===0?38:63)*Math.min(1,Math.abs(240-x)/135))
    const y=108-h,wall=['#852a88','#39115e','#120e35'][layer]
    box(x,y,w,h,wall);box(x+1,y-2,w/2,3,wall)
    if(rand()<.4){box(x+2,y-10,1,10,wall);box(x+2,y-10,1,1,'#ff6788')}
    box(x+(x>240?0:w-1),y,1,h,layer===2?'#29dedc':'#ff64a5')
    for(let j=x+2;j<x+w-2;j+=3)for(let k=y+2;k<106;k+=4)
     if(rand()<.35)box(j,k,1,2,rand()>.5?'#ff88c8':'#63d6ff')
    x+=w+Math.floor(rand()*3)
   }
  }
  box(0,108,480,36,ramp(108,144,'#492384','#0d0a30'))
  for(let y of [108,110,113,118,126,139])box(0,y,480,1,'#df54ea')
  for(let j=-15;j<=15;j++)for(let y=0;y<36;y++)box(240+j*(y+5)*1.5,108+y,Math.max(1,Math.abs(j)*1.5),1,'#934dee')
  polygon([[224,108],[256,108],[401,144],[79,144]],'#110b32')
  for(let i of [-1,1]){
   for(let y=0;y<36;y++){
    box(240+i*(16+4*y),108+y,5,1,'#51fbff')
    if(y%9<5)box(240+i*(5+y*1.35),108+y,3,1,'#fa90ea')
   }
  }
 }
 function canyon(){
  art.width=1440;art.height=432
  const ink='#1b1220'
  box(0,0,1440,432,ramp(0,324,'#162536','#367e89','#ffd582','#ff8645'))
  for(let i=0;i<42;i++){
   const x=rand()*1440,y=95+rand()*148,w=40+rand()*300
   polygon([[x,y],[x+w*.48,y-8],[x+w*.39,y-4],[x+w,y-8],[x+w*.33,y+2]],'#ffdd9b73')
  }
  ctx.beginPath();ctx.arc(720,218,101,0,Math.PI*2);ctx.fillStyle='#ffed9f';ctx.fill()
  for(let i=0;i<50;i++){
   const x=rand()*1440
   polygon([[x,345],[x+42,270-rand()*54],[x+78,266],[x+135,345]],'#cd5a3b')
  }
  function mesa(x,y,w){
   const h=355-y
   const pts=[[x-w*.44,355],[x,y+h*.54],[x+13,y+h*.48],[x+19,y+17],[x+33,y+12],[x+35,y],[x+w*.85,y+4],[x+w*.88,y+19],[x+w,y+20],[x+w*.99,y+h*.64],[x+w*1.5,355]]
   polygon(pts,'#e36631',5)
   ctx.save();ctx.clip()
   const left=x<720
   ctx.translate(x+(left?0:w),y);ctx.scale(left?1:-1,1)
   polygon([[-130,-10],[w*.66,0],[w*.55,h*.29],[w*.65,h*.25],[w*.47,h*.51],[w*.54,h*.48],[w*.36,h*.77],[w*.94,h],[-130,h]],'#722d32')
   polygon([[-130,-10],[w*.32,0],[w*.19,h*.48],[w*.3,h*.43],[w*.06,h*.79],[w*.38,h],[-130,h]],ink)
   for(let i=0;i<34;i++){
    const a=rand()*w,b=rand()*h
    polygon([[a,b],[a+rand()*50,b-4],[a+10,b+2]],a>w*.6?'#ffbc53':ink)
   }
   for(let i=0;i<12;i++){
    const a=rand()*w
    polygon([[a,0],[a+rand()*7,0],[a-10,rand()*h*.9]],ink)
   }
   ctx.restore()
  }
  ;[[0,120,222],[240,185,122],[382,145,98],[503,237,57],[897,220,82],[998,126,140],[1155,178,132],[1280,98,195]].forEach(v=>mesa(...v))
  polygon([[0,288],[330,306],[540,344],[720,315],[995,330],[1160,306],[1440,277],[1440,432],[0,432]],'#a13f2b',5)
  polygon([[0,357],[510,374],[718,322],[657,370],[950,336],[1147,377],[1440,340],[1440,432],[0,432]],'#f38c3e')
  for(let j=0;j<90;j++){
   let x=rand()*1440,y=338+rand()*94
   polygon([[x,y],[x+rand()*110,y-5],[x+20,y+rand()*4]],'#702735')
  }
  function cactus(x,y,h){
   ctx.save();ctx.translate(x,y);ctx.scale(h/100,h/100)
   ctx.strokeStyle=ink;ctx.lineWidth=10;ctx.lineCap='round'
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-100);ctx.moveTo(-26,-74);ctx.lineTo(-26,-47);ctx.lineTo(0,-40);ctx.moveTo(23,-86);ctx.lineTo(23,-64);ctx.lineTo(0,-57);ctx.stroke();ctx.restore()
  }
  ;[[112,392,183],[295,382,69],[562,370,54],[838,346,35],[1142,395,124],[1330,370,195]].forEach(v=>cactus(...v))
  for(let side of [-1,1]){
   ctx.save();ctx.translate(side===1?0:1440,0);ctx.scale(side,1)
   polygon([[0,294],[175,383],[310,360],[560,433],[0,433]],ink)
   for(let i=0;i<30;i++){
    const y=rand()*432
    polygon([[0,y],[rand()*262,200+(y-200)*.65],[0,y+rand()*15]],'#19101eb0')
   }
   ctx.restore()
  }
 }
 function party(){
  art.width=1440;art.height=432
  box(0,0,1440,432,ramp(0,420,'#514ac1','#4ebee9','#ffdeae'))
  function oval(x,y,w,h,c){
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
  }
  for(let i=0;i<60;i++)oval(rand()*1440,rand()*300,2,2,'#fff8df')
  for(const [x,y] of [[150,240],[960,190],[1260,140],[525,165],[730,270]]){
   for(let j=0;j<5;j++)oval(x+j*35,y,43,22+rand()*30,'#fff9ef')
  }
  for(const [i,c] of ['#ff647d','#ffac53','#fff593','#67f6cc','#8d80ef'].entries()){
   ctx.beginPath();ctx.arc(720,455,343-21*i,Math.PI,2*Math.PI);ctx.strokeStyle=c;ctx.lineWidth=22;ctx.stroke()
  }
  for(let i=0;i<16;i++){
   oval(i*112,455,130,74+rand()*52,i%2?'#9356c3':'#fc8bcc')
  }
  for(const [x,y,r,c] of [[233,142,42,'#ff8368'],[1156,230,65,'#ff507d'],[716,260,55,'#ffbd38'],[480,228,28,'#65f2cf']]){
   ctx.save();ctx.translate(x,y);ctx.scale(r/50,r/50)
   polygon([[-35,30],[35,30],[11,85],[-11,85]],'#ffe6cf')
   box(-14,79,28,21,'#783978')
   oval(0,0,50,56,c);oval(-21,-29,10,12,'#ffffffaa')
   for(const a of [-15,15]){oval(a,3,4,7,'#40204d');oval(a*1.6,15,7,4,'#ff7889')}
   ctx.beginPath();ctx.arc(0,10,9,0,Math.PI);ctx.lineWidth=4;ctx.strokeStyle='#40204d';ctx.stroke()
   ctx.restore()
  }
 }
 function surge(){
  art.width=1440;art.height=432
  box(0,0,1440,432,ramp(0,350,'#091c6b','#0868d0','#31daf7','#fff8ba'))
  function circle(x,y,r,c){
   ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
  for(let i=0;i<80;i++){
   let x=rand()*1440,y=rand()*245
   circle(x,y,rand()*1.7,'#fff9')
  }
  for(const [x,y,r] of [[250,156,56],[1060,116,29]]){
   circle(x,y,r,'#cfffff88');circle(x+6,y+5,r-3,'#488ada')
  }
  for(let i=0;i<22;i++){
   const x=rand()*1440,y=160+rand()*128
   const w=65+rand()*190
   polygon([[x-w,y],[x,y-6],[x+w,y-4],[x+10,y+6]],'#c5fcff')
   for(let j=0;j<7;j++){
    const a=x+rand()*w*.65,b=rand()*24+3
    circle(a,y-b*.65,b,'#c5fcff');circle(a,y-b,b*.87,'#fffdeb')
   }
  }
  for(let i=0;i<3;i++){
   const pts=[[0,432]]
   for(let x=0;x<=1500;x+=30)pts.push([x,264+i*40+rand()*43-60*Math.abs(x-720)/720])
   polygon([...pts,[1500,432]],['#3498b7','#18609a','#14426e'][i])
  }
  for(let side of [-1,1]){
   ctx.save();ctx.translate(side===1?0:1440,0);ctx.scale(side,1)
   for(let [x,y,w] of [[470,285,79],[280,216,139],[40,149,184],[-90,233,200]]){
    y+=rand()*45
    polygon([[x-40,432],[x,y],[x+w,y-20],[x+w+47,432]],'#362759',3)
    polygon([[x+w*.57,432],[x+w*.73,y],[x+w,y-16],[x+w+47,432]],'#de6636')
    for(let i=0;i<20;i++){
     let a=x+w*rand()
     polygon([[a,y-5],[a+rand()*20,y],[a+rand()*25,y+rand()*(432-y)]],i%2?'#94414a':'#ffb74f')
    }
    polygon([[x-6,y+9],[x-8,y-7],[x+w-6,y-30],[x+w+5,y-6],[x+w*.7,y-7]],'#72d64e',2)
    polygon([[x-8,y-8],[x+w*.4,y-31],[x+w-5,y-31],[x+w,y-21]],'#edff85')
   }
   for(let i=0;i<33;i++){
    const y=rand()*432
    polygon([[0,y],[rand()*350,242+(y-242)*.54],[0,y+rand()*5]],'#ffffff66')
   }
   ctx.restore()
  }
  for(let j=0;j<3;j++){
   const a=200-j*54
   const pts=[[720-a,432]]
   for(let i=0;i<=44;i++){
    const k=(i-22)/22
    pts.push([720+k*a,432-(1-Math.abs(k))*(i%2?175:286+rand()*116)*(1-j*.2)])
   }
   polygon([...pts,[720+a,432]],['#ff9623a8','#ffe748','#fffabe'][j])
  }
  for(let i=0;i<42;i++){
   const x=510+rand()*420,y=rand()*250+155
   polygon([[x,y],[x+(x-720)*.08,y-24],[x+4,y-6]],'#fffd98')
  }
 }
 function setup(){
  gl=gpu.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl)return
  program=gl.createProgram()
  function compile(type,src){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader)
  }
  compile(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv;void main(){uv=vec2(pos.x,-pos.y)*.5+.5;gl_Position=vec4(pos,0.,1.);}')
  compile(gl.FRAGMENT_SHADER,`precision mediump float;
    varying vec2 uv;
    uniform sampler2D scene;
    uniform float t,x,p,ink;
    void main(){
      vec2 d=(uv-vec2(x,1.))*vec2(3.333,1.);
      float r=length(d), wave=1.-smoothstep(.0,.09,abs(r-t*1.25));
      float a=wave*p*max(0.,1.-t);
      vec2 q=uv+.012*a*d;
      vec3 c=texture2D(scene,q).rgb;
      if(ink>.5){
        float l=dot(c,vec3(.3,.6,.1));
        vec2 dotGrid=fract(mat2(.866,-.5,.5,.866)*(q*vec2(240.,72.)))-.5;
        c*=.98-.26*(1.-smoothstep(.0,.42*(1.-l)+.01,length(dotGrid)));
        c=mix(c,vec3(1.,.88,.41),step(.27,a)*.64);
      }else{
        c.r=texture2D(scene,q+vec2(.007*a,0.)).r;
        c*=.925+.075*sin(q.y*905.);
        c+=a*vec3(.08,.51,.73);
      }
      gl_FragColor=vec4(c,1.);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL link failed')
  gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const pos=gl.getAttribLocation(program,'pos')
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST)
 }
 function shade(elapsed){
  if(gpu.hidden)return
  for(const [name,value] of Object.entries({t:Math.min(2,elapsed),x:origin,p:power,ink:theme==='ink'?1:0}))
   gl.uniform1f(gl.getUniformLocation(program,name),value)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function stage(){
  document.body.dataset.theme=theme
  cancelAnimationFrame(frame);frame=0;particles=[];impact=-1e5
  pen.clearRect(0,0,fx.width,fx.height)
  gpu.hidden=art.hidden=true
  document.body.classList.toggle('scenic',scenery.includes(theme))
  weather()
  if(still())return
  seed=4873
  if(theme==='surge'){surge();art.hidden=false;return}
  if(theme==='fun'){party();art.hidden=false;return}
  if(theme==='pixel')arcade();else canyon()
  art.hidden=false
  try{
   if(!gl)setup()
   if(!gl||gl.isContextLost())return
   gpu.width=1440;gpu.height=432;gl.viewport(0,0,1440,432)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art)
   gpu.hidden=false;shade(2);art.hidden=true
  }catch{gpu.hidden=true}
 }
 gpu.onwebglcontextlost=e=>{e.preventDefault();gpu.hidden=true;art.hidden=still()}
 gpu.onwebglcontextrestored=()=>{gl=null;stage()}
 function animate(now){
  const age=Math.max(0,now-impact)*.001
  shade(age)
  pen.clearRect(0,0,fx.width,fx.height)
  particles=particles.filter(v=>{
   const s=Math.max(0,now-v.time)*.001
   if(s>v.life)return false
   const x=v.x+v.dx*s,y=fx.height-s*v.dy+240*s*s
   pen.globalAlpha=Math.min(1,4*(1-s/v.life))
   pen.fillStyle=v.color
   if(theme==='winter'){
    pen.save();pen.translate(x,y);pen.rotate(s*2+v.dx);pen.strokeStyle=v.color
    pen.lineWidth=1.35;pen.shadowColor='#9ceeff';pen.shadowBlur=6
    pen.beginPath()
    for(let arm=0;arm<6;arm++){
     const r=v.size
     pen.rotate(Math.PI/3)
     pen.moveTo(0,0);pen.lineTo(0,r)
     pen.moveTo(-r*.32,r*.77);pen.lineTo(0,r*.5);pen.lineTo(r*.32,r*.77)
    }
    pen.stroke();pen.restore()
   }else if(theme==='blossom'||theme==='reef'){
    pen.save();pen.translate(x,y);pen.rotate(v.dx+s*3)
    pen.beginPath()
    if(theme==='blossom'){
     pen.ellipse(0,0,v.size*.58,v.size,0,0,Math.PI*2);pen.fill()
    }else{
     pen.arc(0,0,v.size*.7,0,Math.PI*2);pen.lineWidth=1.5;pen.strokeStyle=v.color;pen.stroke()
     pen.fillRect(-v.size*.37,-v.size*.42,2,2)
    }
    pen.restore()
   }else if(theme==='castle'||theme==='surge'||theme==='heights'||theme==='meadow'){
    pen.save();pen.translate(x,y)
    pen.shadowColor=v.color;pen.shadowBlur=9
    if(theme!=='surge'){
     pen.rotate(s*4);pen.beginPath()
     for(let j=0;j<8;j++){
      const radius=v.size*(j%2 ? .28 : 1.55)
      pen.lineTo(Math.cos(j*Math.PI/4)*radius,Math.sin(j*Math.PI/4)*radius)
     }
     pen.closePath();pen.fill()
    }else{
     pen.rotate(v.dx/430);pen.beginPath();pen.moveTo(-2,6);pen.lineTo(0,-v.size*5);pen.lineTo(3,8);pen.fill()
    }
    pen.restore()
   }else if(theme==='fun'){
    pen.save();pen.translate(x,y);pen.rotate(s*9+v.dx);pen.fillRect(-4,-7,8,14);pen.restore()
   }else if(theme==='pixel'){
    pen.fillRect(4*Math.round(x/4),4*Math.round(y/4),v.size,v.size)
   }else{
    pen.save();pen.translate(x,y);pen.rotate(Math.atan2(480*s-v.dy,v.dx))
    pen.beginPath();pen.moveTo(-v.size*4,0);pen.lineTo(v.size,-v.size*.5);pen.lineTo(v.size*2,0);pen.lineTo(v.size,v.size*.5);pen.closePath()
    pen.fill();pen.lineWidth=1.5;pen.strokeStyle='#130e17';pen.stroke();pen.restore()
   }
   return true
  })
  frame=age<1||particles.length?requestAnimationFrame(animate):0
 }
 function hit(k,n){
  if(!power)return true
  if(theme==='classic')return false
  if(fx.width!==fx.clientWidth||fx.height!==fx.clientHeight){fx.width=fx.clientWidth;fx.height=fx.clientHeight}
  const x=k.getBoundingClientRect().left+k.offsetWidth/2
  origin=.5+(x-fx.width/2)/Math.max(fx.width,fx.height*10/3)
  impact=performance.now()
  const colors=theme==='blossom'?['#ffb9c9','#ff8198','#fff0e2','#ffc195']:theme==='reef'?['#c2ffef','#fff','#5ef6fa','#86d4ff']:theme==='heights'||theme==='meadow'?['#fbffa6','#ffdb83','#fff','#b9efff']:theme==='winter'?['#ffffff','#c2fcff','#83d5ff','#e5ddff']:theme==='lagoon'?['#adffff','#7fe5ff','#fff3bf','#c6bdff']:theme==='castle'?['#ffe798','#fafaff','#89edff','#ffd9bb']:theme==='surge'?['#ff9815','#ffeb30','#8cfcff','#fff']:theme==='fun'?['#ffe349','#ff62a9','#8affdd','#fff']:theme==='pixel'?['#fe65eb','#ffeb52','#30fbff','#fff']:['#fff6b8','#ff6421','#ffe83d','#241729']
  for(let i=0;i<Math.round(26*power);i++){
   const angle=Math.random()*2.2-1.1,speed=(160+Math.random()*275)*(run ? .65 : 1)
   particles.push({x,time:impact,life:.36+Math.random()*.55,dx:Math.sin(angle)*speed,dy:Math.cos(angle)*speed,
    color:colors[(n+i)%4],size:theme==='pixel'?(i%2?4:8):3+Math.random()*6})
  }
  particles=particles.slice(-340)
  if(!frame)frame=requestAnimationFrame(animate)
  return true
 }
 function save(){
  try{localStorage.setItem('nocturne-look',JSON.stringify({theme,power}))}catch{}
 }
 try{
  const prefs=JSON.parse(localStorage.getItem('nocturne-look'))
  if(prefs&&Object.hasOwn(titles,prefs.theme))theme=prefs.theme
  if(prefs&&Number.isFinite(prefs.power))power=Math.min(1.5,Math.max(0,prefs.power))
 }catch{}
 $('theme').onclick=()=>{
  panel(L("Themes & effects","Design & Effekte"),`<div id="looks"></div>
   <label for="power">${L('Effect intensity','Effektstärke')} <output id="percent"></output></label>
   <input type="range" min="0" max="150" step="10" id="power" value="${power*100}">
   <button id="demo">${L('Test effect ♪','Effekt testen ♪')}</button><button id="done" aria-pressed="true">${L('Done','Fertig')}</button>`)
  function preview(){
   const n=Object.keys(keys).map(Number)[Math.floor(Object.keys(keys).length*.5)]
   const end=light(n)
   const release=voice(n)
   setTimeout(()=>{release();end()},350)
  }
  for(const [name,title] of Object.entries(titles)){
   const b=document.createElement('button')
   b.dataset.look=name
   b.innerHTML='<i></i>'+title
   b.setAttribute('aria-pressed',theme===name)
   b.onclick=()=>{
    theme=name;stage();save()
    for(const btn of $('looks').children)btn.setAttribute('aria-pressed',btn===b)
   }
   $('looks').append(b)
  }
  $('power').oninput=()=>{
   power=+$('power').value/100;weather()
   $('percent').textContent=$('power').value+' %'
   $('power').style.setProperty('--v',power/1.5*100+'%')
   save()
  }
  $('power').oninput()
  $('demo').onclick=()=>{dialog.close();preview()}
  $('done').onclick=()=>dialog.close()
 }
 stage()
 return {hit,select(name){theme=name;stage();save()},get power(){return power}}
})()
