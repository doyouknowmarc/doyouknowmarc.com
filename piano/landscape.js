function landscape(canvas,seed=977){
 const c=canvas.getContext('2d'),W=1800,H=540
 canvas.width=W;canvas.height=H
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const gradient=(a,b,...colors)=>{
  let g=c.createLinearGradient(0,a,0,b)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function glow(x,y,r,color){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.fillStyle=gradient(0,410,'#070917','#131940','#353578','#946cc7','#ffacca')
 c.fillRect(0,0,W,H)
 glow(1050,350,430,'#ff98bf75')
 for(let i=0;i<1250;i++){
  let x=rand()*W,y=rand()*360,r=rand()**6*1.45+.35
  c.globalAlpha=rand()*.7+.22
  if(r>1.6){glow(x,y,9,'#bedfff99');c.fillStyle='#ffffffaa';c.fillRect(x-.45,y-5,1,10);c.fillRect(x-5,y-.45,10,1)}
  c.fillStyle='white';c.beginPath();c.arc(x,y,r,0,7);c.fill()
 }
 c.globalAlpha=1
 for(const [x,y,d] of [[510,140,125],[1410,205,65]]){
  let g=c.createLinearGradient(x,y,x+d,y-d*.36);g.addColorStop(0,'white');g.addColorStop(1,'transparent')
  c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y-d*.36);c.lineTo(x,y+2);c.fill()
 }
 glow(900,210,180,'#ffc6ed99');glow(900,210,86,'#fff1db88')
 c.fillStyle='#fff6e3';c.beginPath();c.arc(900,210,46,0,7);c.fill()
 function pine(x,y,h){
  c.beginPath();c.moveTo(x,y-h)
  for(let k=1;k<=10;k++){
   c.lineTo(x+h*k*.019,y-h+k*h*.1);c.lineTo(x+h*k*.009,y-h+k*h*.095)
  }
  for(let k=10;k>0;k--){
   c.lineTo(x-h*k*.019,y-h+k*h*.1);c.lineTo(x-h*k*.009,y-h+k*h*.085)
  }
  c.fill()
 }
 function ridge(points,top,bottom,trees=0){
  let h=Array(W),noise=0
  for(let x=0;x<W;x++){
   let t=x/W*(points.length-1),i=Math.floor(t)
   noise=noise*.95+rand()*4-2
   h[x]=points[i]+(points[i+1]-points[i])*(t-i)+noise+4*Math.sin(x/19)+6*Math.sin(x/48)
  }
  c.fillStyle=gradient(Math.min(...points),Math.min(520,Math.max(...points)),top,bottom)
  for(let x=0;x<W;x++){
   c.fillRect(x,h[x],1,H)
   if(trees && rand()<.36)pine(x,h[x]+4,trees*(.16+rand()**3)*Math.min(1,Math.abs(x-900)/630))
  }
 }
 ridge([200,235,198,269,226,298,273,321,304,348,315,292,310,249,272,203,264,212,230],'#484894','#b684cd')
 ridge([200,245,280,253,321,308,353,335,361,351,314,335,260,299,209,246,190],'#303879','#7861ac')
 ridge([235,285,268,329,348,366,380,360,344,305,272,284,217],'#161e51','#4d458c',24)
 c.fillStyle=gradient(376,H,'#ae88df','#48458f','#131938');c.fillRect(0,376,W,H-376)
 for(let i=0;i<4800;i++){
  let y=rand()*164,x=rand()*W
  c.fillStyle=Math.abs(x-900)<rand()*(68+y*.95)?'#ffe1eb88':rand()>.5?'#ead6ff22':'#24235744'
  c.fillRect(x,376+y,rand()*(12+y*.22),rand()*1.7)
 }
 ridge([242,310,353,389,410,451,503,444,420,380,350,299,249],'#0e1636','#242358',62)
 ridge([291,375,419,458,482,535,560,539,494,466,415,380,294],'#070d22','#080b1b',145)
}
landscape(document.querySelector('#sky'))
