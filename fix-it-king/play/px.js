// Tiny pixel-art toolkit: indexed-free RGBA layers, auto outline + shading, 5x7 font, PNG export.
const hex=c=>c.length===4?[1,2,3].map(i=>parseInt(c[i]+c[i],16)):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const F={A:'01110100011000111111100011000110001',B:'11110100011000111110100011000111110',C:'01111100001000010000100001000001111',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',G:'01111100001000010011100011000101111',H:'10001100011000111111100011000110001',J:'00111000100001000010000101001001100',K:'10001100101010011000101001001010001',L:'10000100001000010000100001000011111',M:'10001110111010110101100011000110001',N:'10001110011010110011100011000110001',O:'01110100011000110001100011000101110',P:'11110100011000111110100001000010000',Q:'01110100011000110001101011001001101',R:'11110100011000111110101001001010001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',V:'10001100011000110001100010101000100',W:'10001100011000110101101011101110001',X:'10001100010101000100010101000110001',Y:'10001100010101000100001000010000100',Z:'11111000010001000100010001000011111',0:'01110100011001110101110011000101110',2:'01110100010000100110010001000011111',3:'11110000010000101110000010000111110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'01110100001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010000101110','?':'01110100010000100110001000000000100','/':'00001000010001000100010001000010000','+':'00000001000010011111001000010000000','&':'01100100101010001000101011001001101'};
const N={I:['111','010','010','010','010','010','111'],1:['010','110','010','010','010','010','111'],'!':['1','1','1','1','1','0','1'],'.':['0','0','0','0','0','0','1'],',':['00','00','00','00','00','01','10'],"'":['1','1','0','0','0','0','0'],'-':['000','000','000','111','000','000','000'],':':['0','0','1','0','1','0','0'],' ':['000','000','000','000','000','000','000'],'°':['111','101','111','000','000','000','000'],'"':['101','101','000','000','000','000','000'],'>':['1000','1100','1110','1111','1110','1100','1000']};
const glyph=c=>N[c]||(F[c]?F[c].match(/.{5}/g):N[' ']);
// the scene keeps its 320x172 coordinates and gets a margin: 20 left and right, 28 on top
const OX=20,OY=28,VW=360,VH=200;
class L{
 constructor(w,h){this.ox=w?0:OX;this.oy=w?0:OY;this.w=w=w||VW;this.h=h=h||VH;this.d=new Array(w*h).fill(null)}
 set(x,y,c){x=Math.round(x)+this.ox;y=Math.round(y)+this.oy;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c===null?null:(typeof c==='string'?hex(c):c)}
 get(x,y){x+=this.ox;y+=this.oy;return x>=0&&y>=0&&x<this.w&&y<this.h?this.d[y*this.w+x]:null}
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this}
 rr(x,y,w,h,c,k=2){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=Math.min(i,w-1-i),b=Math.min(j,h-1-j);if(a+b>=k)this.set(x+i,y+j,c)}return this}
 e(cx,cy,rx,ry,c){for(let y=Math.floor(-ry);y<=ry;y++)for(let x=Math.floor(-rx);x<=rx;x++)if((x*x)/(rx*rx+.4*rx)+(y*y)/(ry*ry+.4*ry)<=1)this.set(cx+x,cy+y,c);return this}
 ln(x0,y0,x1,y1,c,t=0){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*1.5));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;t?this.e(Math.round(x),Math.round(y),t,t,c):this.set(x,y,c)}return this}
 path(p,c,t=0){for(let i=1;i<p.length;i++)this.ln(...p[i-1],...p[i],c,t);return this}
 p(pts,c){const ys=pts.map(q=>q[1]);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){const xs=[];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],yy=y+.01;if((a[1]<=yy)!=(b[1]<=yy))xs.push(a[0]+(yy-a[1])/(b[1]-a[1])*(b[0]-a[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<=Math.round(xs[i+1]);x++)this.set(x,y,c)}return this}
 tw(s,k=1){return [...s.toUpperCase()].reduce((a,c)=>a+(glyph(c)[0].length+1)*k,0)-k}
 t(s,x,y,c,k=1){for(const ch of s.toUpperCase()){const g=glyph(ch);g.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')this.r(x+i*k,y+j*k,k,k,c)}));x+=(g[0].length+1)*k}return this}
 tc(s,x,y,c,k=1){return this.t(s,Math.round(x-this.tw(s,k)/2),y,c,k)}
 glow(cx,cy,rx,ry,c,a=.5,only){const q=hex(c);for(let y=-this.oy;y<this.h-this.oy;y++)for(let x=-this.ox;x<this.w-this.ox;x++){const v=1-Math.hypot((x-cx)/rx,(y-cy)/ry);if(v<=0)continue;const st=Math.floor(v*5+B[(y&3)*4+(x&3)]/16)/5*a,o=this.get(x,y);if(o)this.set(x,y,o.map((m,i)=>Math.round(m+(q[i]-m)*Math.min(1,st))))}return this}
 // auto form shading: light from upper-left
 shade(k=2){const s=this.d.slice(),g=(x,y)=>{x+=this.ox;y+=this.oy;return x>=0&&y>=0&&x<this.w&&y<this.h?s[y*this.w+x]:null};for(let y=-this.oy;y<this.h-this.oy;y++)for(let x=-this.ox;x<this.w-this.ox;x++){const o=g(x,y);if(!o)continue;if(!g(x+k,y+1)||!g(x,y+k))this.set(x,y,o.map((v,i)=>Math.round(v*[.7,.7,.8][i])));else if(!g(x-1,y-1))this.set(x,y,o.map(v=>Math.min(255,Math.round(v*1.12+14))))}return this}
 out(c='#1c1524'){const s=this.d.slice(),g=(x,y)=>{x+=this.ox;y+=this.oy;return x>=0&&y>=0&&x<this.w&&y<this.h?s[y*this.w+x]:null};for(let y=-this.oy;y<this.h-this.oy;y++)for(let x=-this.ox;x<this.w-this.ox;x++)if(!g(x,y)&&(g(x+1,y)||g(x-1,y)||g(x,y+1)||g(x,y-1)))this.set(x,y,c);return this}
 put(l,dx=0,dy=0){for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){const o=l.d[y*l.w+x];if(o)this.set(x-l.ox+dx,y-l.oy+dy,o)}return this}
 canvas(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const x=c.getContext('2d'),m=x.createImageData(this.w,this.h);this.d.forEach((o,i)=>{if(o){m.data[i*4]=o[0];m.data[i*4+1]=o[1];m.data[i*4+2]=o[2];m.data[i*4+3]=255}});x.putImageData(m,0,0);return c}
}
const S=(fn,o={})=>{const l=new L();fn(l);if(!o.flat)l.shade(o.k||2);return l.out(o.c)};
// text straight onto a 2D context
function ctxText(c,s,x,y,col,k=1){c.fillStyle=col;for(const ch of s.toUpperCase()){const g=glyph(ch);g.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')c.fillRect(x+i*k,y+j*k,k,k)}));x+=(g[0].length+1)*k}}
