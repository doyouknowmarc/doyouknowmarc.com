const C={ink:'#1c1524',wall:'#2f7f86',wall2:'#27707a',grout:'#1f5d69',cream:'#f3ead6',cream2:'#d9ccb4',red:'#e8402f',gold:'#f7c02c',gold2:'#c98512',steel:'#aeb9c4',steel2:'#6d7a8a',blue:'#2c5aa8',skin:'#eeb087',hair:'#5b2f22',shirt:'#d8492f',wood:'#a8663a',copper:'#d07a3c'};
function room(l,fy=140){
 l.r(-20,-28,360,200,C.wall);
 for(let y=-36;y<fy;y+=12)for(let x=-32;x<340;x+=20){const ox=(y/12&1)?10:0;l.r(x+ox,y,19,11,((x*7+y*13)%5===0)?C.wall2:C.wall);l.r(x+ox+19,y,1,12,C.grout)}
 for(let y=-25;y<fy;y+=12)l.r(-20,y,360,1,C.grout);
 l.r(-20,fy-6,360,6,'#174552');l.r(-20,fy-6,360,1,'#4aa0a2');
 for(let y=fy;y<180;y++){const z=1/(y-fy+30);for(let x=-20;x<340;x++){const u=Math.floor((x-160)*z*2.3+100.5),v=Math.floor(z*230);l.set(x,y,(u+v)&1?'#c9b48f':'#e6d6b6')}}
 l.r(-20,fy,360,2,'#6b5840');
}
function sock(l,x,y,c,f=1){l.p([[x,y],[x+5*f,y],[x+5*f,y+7],[x+10*f,y+9],[x+9*f,y+13],[x+1*f,y+12]],c);l.r(Math.min(x,x+5*f),y,6,2,'#ffffff')}
function machine(l,x,y,{code='F08',red=true,lock=true,laundry=true,open=false,w=100,h=112}={}){
 l.put(S(s=>{s.rr(x,y,w,h,C.cream,3);s.r(x+6,y+h,10,3,'#333');s.r(x+w-16,y+h,10,3,'#333')},{k:4}));
 l.r(x+1,y+23,w-2,1,C.cream2);l.r(x+1,y+24,w-2,1,'#fffaf0');
 // drawer
 l.r(x+5,y+5,30,14,C.cream2);l.r(x+6,y+6,28,12,'#fbf5e6');l.r(x+9,y+13,20,3,C.cream2);
 l.r(x+9,y+8,14,2,'#3a4f8c');
 // dial
 l.put(S(s=>s.e(x+46,y+12,7,7,'#cfd5da')));l.ln(x+46,y+12,x+50,y+8,'#333');
 // display
 l.r(x+58,y+4,36,16,C.ink);
 // door
 const cx=x+w/2,cy=y+66;
 l.put(S(s=>s.e(cx,cy,37,37,'#e6dcc6'),{k:3,c:'#7d7468'}));
 l.put(S(s=>s.e(cx,cy,29,29,'#4a5a72'),{flat:1}));
 const g=new L();g.e(cx,cy,28,28,'#1d2b45');
 if(laundry){g.e(cx-10,cy+14,16,12,'#e9e2f2');g.e(cx+12,cy+16,14,11,'#d8492f');g.e(cx+2,cy+8,12,8,'#f2b93b');g.e(cx-14,cy+4,7,7,'#5aa77c');sock(g,cx+8,cy-10,'#ff8fa3',1);sock(g,cx-6,cy-14,'#7fd0e0',-1);
  for(const[a,b]of[[-20,20],[-3,17],[14,24],[4,10]])g.ln(cx+a,cy+b,cx+a+7,cy+b-4,C.ink)}
 else{for(let a=0;a<30;a++)g.set(cx-20+(a%6)*8,cy-16+Math.floor(a/6)*8,'#6d7a8a')}
 const m=new L();m.e(cx,cy,28,28,'#ffffff');for(let i=0;i<m.d.length;i++)if(m.d[i]&&g.d[i])l.d[i]=g.d[i];
 if(!open)for(let i=0;i<9;i++)l.ln(cx-20+i,cy-9-i,cx-9+i,cy-21,'#a9c4da');
 if(open){l.put(S(s=>s.e(cx+46,cy,12,37,'#e6dcc6'),{k:3}));l.put(S(s=>s.e(cx+45,cy,8,29,'#4a5a72'),{flat:1}));l.r(cx+37,cy-9,16,18,C.ink);l.r(cx+38,cy-8,14,16,'#fff');l.r(cx+38,cy-8,14,4,C.red);for(let i=0;i<4;i++)l.r(cx+40,cy-2+i*2,10-(i&1)*3,1,'#444')}
 l.r(x+10,y+60,4,14,'#b8ad98');
 l.r(x+5,y+h-8,w-10,1,C.cream2);
}
function crown(s,cx,y,k=1){s.p([[cx-10*k,y+10*k],[cx-12*k,y],[cx-6*k,y+5*k],[cx,y-3*k],[cx+6*k,y+5*k],[cx+12*k,y],[cx+10*k,y+10*k]],C.gold);
 s.e(cx-12*k,y-1,1.6*k,1.6*k,C.gold);s.e(cx+12*k,y-1,1.6*k,1.6*k,C.gold);s.e(cx,y-4*k,2*k,2*k,C.gold);}
function ratchet(s,x,y,x2,y2){s.ln(x,y,x2,y2,'#d5dde4',1);s.ln(x,y,x+(x2-x)*.45,y+(y2-y)*.45,'#c22f2a',2);s.e(x2,y2,5,5,'#d5dde4');}
const LOOKS=[{skin:'#eeb087',hair:'#5b2f22',shirt:'#d8492f',sh:'#b43a26'},{skin:'#9c6240',hair:'#1f1820',shirt:'#e9a52c',sh:'#c98512',long:1},{skin:'#f3c6a4',hair:'#c9c4cc',shirt:'#3f9a78',sh:'#2f7d60',glasses:1}];
function hero(l,cx,fy,pose='win',crowned=true,look=LOOKS[0]){
 Object.assign(C,{skin:look.skin,hair:look.hair,shirt:look.shirt});const sh=look.sh,st=pose==='w1'?5:pose==='w2'?-5:0;
 if(look.long)l.put(S(s=>{s.e(cx,fy-104,14,14,C.hair);s.r(cx-14,fy-104,29,20,C.hair)},{k:3}));
 if(pose==='win')l.put(S(s=>ratchet(s,cx-27,fy-122,cx-21,fy-154)));
 l.put(S(s=>{s.ln(cx-6,fy-46,cx-11+st,fy-8,C.blue,6);s.ln(cx+6,fy-46,cx+12-st,fy-8,C.blue,6)},{k:3}));
 l.put(S(s=>{s.rr(cx-23+st,fy-9,19,9,'#6b3d24',3);s.rr(cx+5-st,fy-9,19,9,'#6b3d24',3)}));

 // arms
 l.put(S(s=>{if(pose==='win'){s.path([[cx-14,fy-83],[cx-27,fy-94],[cx-27,fy-112]],C.shirt,5)}else{s.path([[cx-14,fy-83],[cx-21,fy-68],[cx-14,fy-56]],C.shirt,5)}
  s.path(pose==='reach'?[[cx+14,fy-83],[cx+26,fy-76],[cx+38,fy-80]]:[[cx+14,fy-83],[cx+27,fy-70],[cx+17,fy-58]],C.shirt,5)}));
 l.put(S(s=>{if(pose==='win')s.e(cx-27,fy-120,5,5,C.skin);else s.e(cx-11,fy-54,4,4,C.skin);pose==='reach'?s.e(cx+45,fy-82,4,4,C.skin):s.e(cx+13,fy-55,4,4,C.skin)}));
 if(pose==='win')for(let i=0;i<3;i++)l.r(cx-31,fy-121+i*2,6,1,sh);
 // torso
 l.put(S(s=>{s.p([[cx-17,fy-88],[cx-8,fy-93],[cx+8,fy-93],[cx+17,fy-88],[cx+13,fy-44],[cx-13,fy-44]],C.shirt)},{k:3}));
 for(let y=fy-88;y<fy-46;y+=6)for(let x=cx-14;x<cx+14;x++)l.set(x,y,sh);for(let x=cx-12;x<cx+14;x+=6)l.r(x,fy-90,1,44,sh);
 l.put(S(s=>{s.r(cx-9,fy-74,19,20,C.blue);s.p([[cx-14,fy-56],[cx+14,fy-56],[cx+14,fy-40],[cx-14,fy-40]],C.blue)},{k:3}));
 l.ln(cx-8,fy-74,cx-11,fy-90,C.blue,1);l.ln(cx+8,fy-74,cx+11,fy-90,C.blue,1);
 l.r(cx-9,fy-73,3,3,C.gold);l.r(cx+7,fy-73,3,3,C.gold);l.r(cx-5,fy-68,11,8,'#214785');l.r(cx-5,fy-68,11,1,'#5b86cf');
 l.put(S(s=>{s.r(cx-15,fy-48,31,5,'#8a5530')}));l.r(cx-2,fy-48,5,5,C.gold);
 // head
 l.put(S(s=>{s.r(cx-4,fy-96,9,7,'#d9966c');}));
 l.put(S(s=>{s.e(cx-12,fy-104,2,3,C.skin);s.e(cx+12,fy-104,2,3,C.skin);s.e(cx,fy-105,11,12,C.skin)}));
 l.put(S(s=>{s.p([[cx-12,fy-105],[cx-12,fy-114],[cx-6,fy-119],[cx+7,fy-119],[cx+12,fy-114],[cx+12,fy-105],[cx+9,fy-110],[cx+3,fy-112],[cx-7,fy-110]],C.hair)}));
 const ey=fy-106;l.r(cx-6,ey,3,4,'#fff');l.r(cx+4,ey,3,4,'#fff');l.r(cx-5,ey+1,2,3,C.ink);l.r(cx+5,ey+1,2,3,C.ink);
 l.r(cx-7,ey-3,5,1,C.hair);l.r(cx+4,ey-3,5,1,C.hair);l.r(cx,ey+3,2,3,'#d08a62');
 if(pose==='win'){l.r(cx-5,ey+8,11,3,'#fff');l.r(cx-6,ey+7,13,1,C.ink);l.r(cx-4,ey+11,9,1,C.ink);l.set(cx-6,ey+8,C.ink);l.set(cx+6,ey+8,C.ink)}
 else{l.r(cx-3,ey+9,8,1,C.ink);l.set(cx-4,ey+10,C.ink)}
 l.r(cx+7,ey+6,3,1,'#3a3a44');
 if(look.glasses){for(const q of[-8,2]){l.r(cx+q,ey-1,7,1,C.ink);l.r(cx+q,ey+4,7,1,C.ink);l.r(cx+q,ey-1,1,6,C.ink);l.r(cx+q+6,ey-1,1,6,C.ink)}l.r(cx-1,ey+1,3,1,C.ink)}
 if(!crowned)return;
 l.put(S(s=>crown(s,cx,fy-126)));l.r(cx-9,fy-118,19,1,C.gold2);l.r(cx-1,fy-122,3,3,C.red);l.r(cx-7,fy-121,2,2,'#57c7d6');l.r(cx+6,fy-121,2,2,'#57c7d6');
}
function cat(l,x,y,jumper){const g='#6b6470';l.put(S(s=>{s.path([[x+10,y-3],[x+18,y-4],[x+20,y-12]],g,1.5);s.e(x+2,y-9,8,9,g);s.e(x,y-21,7,6,g);s.p([[x-7,y-22],[x-6,y-30],[x-1,y-25]],g);s.p([[x+1,y-25],[x+6,y-30],[x+7,y-22]],g)}));
 l.r(x-4,y-22,2,3,'#f4e04d');l.r(x+2,y-22,2,3,'#f4e04d');l.set(x-3,y-21,C.ink);l.set(x+3,y-21,C.ink);l.r(x-1,y-18,2,1,'#ff9fa8');l.r(x-1,y-13,4,8,'#8e8794');l.r(x-7,y-23,14,1,'#4d4752');if(jumper)l.put(S(s=>s.rr(x-6,y-15,16,10,'#ff8fa3',2)))}
function toolbox(l,x,y){l.put(S(s=>{s.r(x+10,y-24,20,2,'#333');s.r(x+10,y-24,2,6,'#333');s.r(x+28,y-24,2,6,'#333');s.rr(x,y-18,40,18,C.red,2)},{k:3}));l.r(x+1,y-11,38,1,'#8f1f1c');l.r(x+17,y-13,6,5,C.gold)}
function basket(l,x,y,full=true){if(full)l.put(S(s=>{s.e(x+10,y-18,9,6,'#fff');s.e(x+22,y-19,10,7,'#7fd0e0');s.e(x+32,y-17,7,5,'#ff8fa3')}));
 l.put(S(s=>s.p([[x,y-17],[x+42,y-17],[x+37,y],[x+5,y]],'#e9b04f'),{k:3}));for(let j=0;j<3;j++)for(let i=0;i<6;i++)l.r(x+6+i*5+(j&1),y-13+j*4,3,2,'#8d5a1f')}
function element(s,x,y,k=1,c='#97a1ab'){ // loop heater, flange at right
 s.path([[x,y-6*k],[x-34*k,y-6*k],[x-38*k,y-3*k],[x-34*k,y],[x-10*k,y]],c,1.6*k);s.path([[x,y+6*k],[x-34*k,y+6*k],[x-38*k,y+3*k],[x-34*k,y]],c,1.6*k);}
const icons={
 ratchet:(s,x,y)=>ratchet(s,x+4,y+15,x+14,y+5),
 socket:(s,x,y)=>{s.r(x+5,y+3,9,13,'#c4ced6');s.r(x+7,y+5,5,4,'#444c58')},
 towel:(s,x,y)=>{s.rr(x+3,y+4,14,12,'#7fd0e0',2);s.r(x+3,y+8,14,2,'#fff')},
 bowl:(s,x,y)=>s.p([[x+2,y+8],[x+17,y+8],[x+14,y+15],[x+5,y+15]],'#f2b93b'),
 phone:(s,x,y)=>{s.rr(x+5,y+2,10,16,'#39404e',1);s.r(x+6,y+4,8,10,'#8df0c0')},
 meter:(s,x,y)=>{s.rr(x+4,y+2,12,16,C.gold,1);s.r(x+6,y+4,8,4,'#cfe3c0');s.e(x+10,y+13,2,2,'#333')},
 driver:(s,x,y)=>{s.ln(x+15,y+4,x+10,y+9,'#d5dde4',.6);s.ln(x+9,y+10,x+5,y+14,C.red,2)},
 manual:(s,x,y)=>{s.r(x+4,y+3,12,14,'#fff');s.r(x+6,y+6,8,1,'#3a4f8c');s.r(x+6,y+9,8,1,'#888');s.r(x+6,y+12,6,1,'#888')},
 basket:(s,x,y)=>{s.e(x+8,y+7,4,3,'#ff8fa3');s.e(x+13,y+7,3,3,'#7fd0e0');s.p([[x+2,y+8],[x+17,y+8],[x+15,y+16],[x+4,y+16]],'#e9b04f')},
 heater:(s,x,y)=>{s.path([[x+14,y+6],[x+3,y+6],[x+3,y+9],[x+14,y+9]],'#97a1ab',.6);s.path([[x+14,y+12],[x+3,y+12]],'#97a1ab',.6);s.r(x+14,y+4,3,11,'#dfe6ec')}
};
icons.hand=(s,x,y)=>{const c='#eeb087';s.rr(x+5,y+9,10,9,c,2);s.r(x+5,y+3,2,8,c);s.r(x+8,y+1,2,9,c);s.r(x+11,y+2,2,8,c);s.r(x+14,y+5,2,7,c);s.ln(x+4,y+13,x+1,y+9,c,1);for(const i of[7,10,13])s.r(x+i,y+4,1,7,'#a96a48')};
icons.photo=(s,x,y)=>{s.r(x+2,y+3,16,14,'#fff');s.r(x+4,y+5,12,8,'#6d7a8a');s.r(x+6,y+8,8,3,'#dbe2e8')};
icons.part=icons.heater;
const iconCanvas=n=>{const l=new L(22,22);const a=new L(22,22);icons[n](a,1,1);l.put(a.out(C.ink));return l.canvas()};
const cached={};const cache=(k,f)=>cached[k]||(cached[k]=f());
const sprite=(k,f)=>cache(k,()=>{const l=new L();f(l);return l.canvas()});
// recolours the finished hero: overalls become trunks, plus a rubber ring
function swim(l,x,y){const sk=C.skin,B=['#2c5aa8','#8a5530'],near=(a,h)=>{const b=hex(h);return Math.hypot(a[0]/Math.max(1,a[2])-b[0]/b[2],a[1]/Math.max(1,a[2])-b[1]/b[2])<.22};
 const d=new L();for(let j=y-93;j<y;j++)for(let i=x-50;i<x+50;i++){const o=l.get(i,j);if(!o||o[0]+o[1]+o[2]<110)continue;const m=(o[0]+o[1]+o[2])/300,skin=near(o,sk);if(!skin)d.set(i,j,hex(sk).map(v=>Math.min(255,v*Math.min(1,.72+m*.2))|0))}l.put(d);
 l.put(S(s=>s.p([[x-15,y-54],[x+15,y-54],[x+19,y-32],[x+2,y-32],[x,y-40],[x-2,y-32],[x-19,y-32]],'#e8402f'),{k:3}));for(const[a,b]of[[-9,-47],[6,-49],[11,-38],[-13,-37]])l.r(x+a,y+b,3,3,'#fff');
 l.put(S(s=>s.rr(x-25,y-66,51,13,C.gold,6),{k:3}));l.put(S(s=>{s.e(x+20,y-74,7,6,C.gold);s.r(x+26,y-75,6,3,'#e8762c')}));l.r(x+21,y-77,2,2,C.ink)}
// ---------- room ----------
const roomArt=()=>sprite('room',l=>{room(l,112);l.glow(170,30,170,120,'#ffd98a',.4);
 l.r(150,-28,1,34,C.ink);l.put(S(s=>s.p([[142,13],[146,7],[155,7],[159,13]],'#d8492f')));l.r(146,14,10,2,'#fff6cf');
 l.put(S(s=>s.path([[306,-30],[306,52],[286,52]],C.copper,2)));
 l.put(S(s=>s.rr(20,66,20,20,'#f3ead6',2)));l.e(30,76,6,6,'#cbbfa8');l.r(27,76,2,2,C.ink);l.r(32,76,2,2,C.ink);
 l.glow(238,146,66,9,'#1c1524',.9)});
const machineArt=(laundry,open)=>sprite('m'+laundry+open,l=>machine(l,184,30,{w:104,h:112,laundry,open}));
const heroArt=(pose,cr,i)=>sprite('h'+pose+cr+i,l=>hero(l,60,173,pose,cr,LOOKS[i]));
// ---------- back of the machine ----------
const SCREWS=[[70,11],[157,11],[244,11],[70,133],[157,133],[244,133]];
function wire(l,p,c,t=.8){const a=new L();a.path(p,c,t);l.put(a.out('#111'))}
const backArt=(open,left,leads)=>sprite('b'+open+left+leads,l=>{room(l,122);l.glow(150,60,170,110,'#ffd98a',.3);l.glow(160,142,130,10,'#1c1524',.9);
 l.put(S(s=>s.rr(62,4,190,136,C.cream2,3),{k:3}));
 if(!open){l.r(72,18,170,1,'#b8ab92');for(let j=0;j<4;j++)for(let i=0;i<9;i++)l.r(120+i*9,40+j*8,6,3,'#a89c84');l.r(84,96,44,18,'#fffaf0');l.t('WT-86',90,102,C.ink);l.p([[208,92],[222,116],[194,116]],C.gold);l.r(207,99,2,9,C.ink);l.r(207,111,2,2,C.ink);
  [...left].forEach((c,i)=>{const[x,y]=SCREWS[i];if(c==='1'){l.put(S(s=>s.e(x,y,3,3,'#c3ccd4')));l.r(x-2,y,5,1,C.ink);l.r(x,y-2,1,5,C.ink)}else l.e(x,y,1,1,C.ink)});return}
 l.r(70,14,174,120,'#26222e');
 l.put(S(s=>s.e(157,66,58,54,'#6f7986'),{k:4}));for(let r=20;r<54;r+=11)for(let a=0;a<360;a++)l.set(157+Math.cos(a/57.3)*(r+4),66+Math.sin(a/57.3)*r,'#5c6572');
 l.put(S(s=>s.path([[128,50],[204,122]],'#17171c',1)));l.put(S(s=>s.path([[186,48],[222,116]],'#17171c',1)));
 l.put(S(s=>s.e(157,60,34,34,'#c3ccd4'),{k:3}));l.e(157,60,28,28,'#59626e');for(let a=0;a<6;a++)l.ln(157,60,157+Math.cos(a*1.047+.3)*28,60+Math.sin(a*1.047+.3)*28,'#c3ccd4',2);l.put(S(s=>s.e(157,60,6,6,'#dfe6ec')));
 l.put(S(s=>s.rr(196,108,40,22,'#4b525e',3)));for(let i=0;i<6;i++)l.r(204+i*5,112,2,14,'#343a44');l.put(S(s=>s.e(213,118,7,7,'#c3ccd4')));
 l.put(S(s=>s.rr(88,103,58,22,'#dbe2e8',8)));l.put(S(s=>{s.e(98,114,3,3,'#3aa57a');s.e(136,114,3,3,'#3aa57a');s.e(117,114,4,4,'#a8b2bc');s.r(104,111,5,6,'#2b2b33')},{flat:1}));
 const e=leads?[[98,114],[106,114],[126,119],[136,114]]:[[94,92],[104,90],[114,92],[132,94]];
 wire(l,[e[0],[92,100-(leads?0:20)],[80,70],[78,22]],'#2c5aa8');wire(l,[e[3],[136,90],[90,86],[84,60],[82,30]],'#8a5530');wire(l,[e[2],leads?[120,131]:[106,86],leads?[86,131]:[76,80],[74,30]],'#8ecb3f');wire(l,[e[1],[100,88],[92,72],[88,30]],'#e8e2d4');
 l.put(S(s=>s.r(72,18,26,14,'#efe6cf')));l.t('PCB',77,21,'#5b4a2a');
 l.put(S(s=>s.p([[272,72],[314,68],[318,150],[276,152]],C.cream2),{k:3}));for(let i=0;i<4;i++)l.r(284,86+i*6,22,2,'#a89c84')});
// ---------- close-up of the heater ----------
const LEADS={n:{c:'#2c5aa8',at:[44,79],hang:[22,32],top:[8,-30]},s:{c:'#e8e2d4',at:[76,82],hang:[68,32],top:[60,-30]},e:{c:'#8ecb3f',at:[129,90],hang:[114,32],top:[122,-30]},l:{c:'#8a5530',at:[156,79],hang:[160,32],top:[176,-30]}};
const closeArt=G=>{const on=['n','s','e','l'].map(k=>G.leads[k]?1:0).join('');
 const key=['c',on,G.lead||'',G.out,G.inserted,G.nut,G.pushed,G.wiggle,G.wet,G.bowl,G.towel,G.probes,G.meterOn,G.tilt,G.photo&&G.inserted,G.act<5,document.documentElement.lang].join('|');
 for(const k in cached)if(k.startsWith('c|')&&k!==key)delete cached[k];
 return sprite(key,l=>{
 l.r(-20,-28,360,200,'#3a3644');l.put(S(s=>s.e(90,-40,190,120,'#6f7986'),{k:5}));for(let i=0;i<4;i++)for(let a=0;a<180;a++)l.set(90+Math.cos(a/57.3)*(172-i*14),-40+Math.sin(a/57.3)*(106-i*12),'#5c6572');
 l.glow(100,80,150,110,'#ffd98a',.28);l.r(-20,146,360,34,'#6e3338');l.r(-20,146,360,1,'#a05a58');
 l.put(S(s=>s.rr(16,50,168,58,'#2a2832',22),{flat:1}));l.rr(26,58,148,42,'#17141f',18);
 const has=!G.out||G.inserted,nw=G.inserted;
 if(has){const f=new L();const dy=G.wiggle?(G.wiggle&1?-2:2):0;
  f.put(S(s=>s.rr(20,53,160,50,nw?'#e3eaef':'#c4c9c6',20),{k:4}));f.rr(28,59,144,37,nw?'#cbd5dd':'#b3b7b0',14);f.rr(29,60,142,35,nw?'#e3eaef':'#c4c9c6',14);
  if(!nw){for(let i=0;i<60;i++)f.r(30+(i*37)%136,60+(i*23)%33,1+(i%3),1,'#efe9da');f.glow(150,70,30,20,'#5a3a2a',.6)}
  f.rr(66,55,76,14,C.ink,2);f.rr(67,56,74,12,'#fffaf0',2);f.t('2000W 230V',75,59,C.ink);
  for(const x of[44,156]){f.put(S(s=>s.e(x,79,10,10,'#97a1ab')));f.put(S(s=>s.e(x,79,6,6,'#3aa57a')));f.put(S(s=>s.r(x-2,74,5,11,'#e6ecf0')))}
  f.put(S(s=>s.e(76,82,7,7,'#1c1524'),{flat:1}));f.e(76,82,4,4,'#4a4458');if(!G.leads.s){for(let a=0;a<360;a+=4)f.set(76+Math.cos(a/57.3)*9,82+Math.sin(a/57.3)*9,C.red);f.t('SENSOR',59,93,C.ink)}
  const nr=7+(G.nut?2:0);f.put(S(s=>s.p([[104,72],[114,72],[119,81],[114,90],[104,90],[99,81]],G.nut?'#c9d2da':'#aeb9c4'),{k:3}));if(!G.pushed)f.put(S(s=>s.e(109,81,4,4,'#e6ecf0')));f.e(109,81,2,2,G.pushed?'#1c1524':'#8b97a3');if(G.nut)for(let i=0;i<G.nut;i++)f.r(120+i*3,71,2,2,C.gold);
  f.put(S(s=>s.r(125,84,9,13,'#c9a64a')));l.put(f,0,dy)}
 else{l.rr(34,64,132,30,'#0b0910',14);l.path([[60,90],[90,92],[130,90]],'#2f6f86',1)}
 for(const k in LEADS){const q=LEADS[k],c=G.leads[k],p=c?q.at:q.hang,sel=G.lead===k;
  wire(l,[q.top,c?[(q.top[0]+p[0])/2+6,34]:[(q.top[0]+p[0])/2,p[1]/2],p],q.c,1.5);l.put(S(s=>s.r(p[0]-5,p[1]-4,11,12,sel?C.gold:k==='s'?'#e8e2d4':'#f7f2e4')));l.r(p[0]-2,p[1]-1,5,3,q.c);
  if(!G.photo&&!c&&!sel){const q=new L();q.t('?',p[0]+9,p[1]-6,C.gold,2);l.put(q.out(C.ink))};
  if(G.wet&&!c)for(const d of[-3,2])l.e(p[0]+d,p[1]+10,1,2,'#7fd0e0')}
 if(G.bowl)l.put(S(s=>s.p([[76,128],[142,128],[134,148],[84,148]],'#f2b93b'),{k:3}));if(G.bowl&&G.out)l.r(80,131,59,3,'#7fd0e0');
 if(G.towel){l.put(S(s=>s.rr(20,142,190,12,'#7fd0e0',3),{k:3}));l.r(26,147,178,2,'#e9fbff')}
 if(G.out&&!G.bowl){l.e(100,150,86,6,'#4a93ab');l.e(92,149,60,3,'#7fd0e0');for(let i=0;i<22;i++)l.e(22+(i*47)%160,50+(i*31)%80,1+i%2,1+i%3,'#7fd0e0')}
 // right-hand panel
 if(G.tilting){}
 if(G.photo&&G.inserted){l.put(S(s=>s.r(212,16,92,76,'#fffaf0'),{k:3}));l.r(218,22,80,52,'#4a4654');l.rr(228,48,60,20,'#dbe2e8',8);[[236,'#2c5aa8'],[248,'#e8e2d4'],[270,'#8ecb3f'],[280,'#8a5530']].forEach(([x,c])=>{l.path([[x,58],[x,24]],c,.8);l.r(x-2,56,5,4,C.ink)});l.e(259,58,2,2,'#6d7a8a')}
 else if(G.meterOn){l.put(S(s=>s.rr(214,10,82,124,C.gold,5),{k:4}));l.rr(221,17,68,106,'#33313d',3);l.r(226,22,58,28,'#c9dcb4');l.r(226,22,58,2,'#9fb58a');l.t(G.probes===3?(nw?'26.4':'O.L'):'---',234,29,'#22301d',2);l.put(S(s=>s.e(255,78,16,16,'#5a5866')));l.ln(255,78,264,67,'#fff',1);l.t('200',270,58,'#fff6df');l.e(243,110,2,2,'#111');l.e(268,110,2,2,C.red);
  if(G.probes&1){wire(l,[[243,110],[200,140],[90,136],[56,100]],'#2b2b33',1.5);l.put(S(s=>s.ln(59,104,52,93,'#444a56',3)));l.ln(50,90,45,82,'#eef3f6',.6)}
  if(G.probes&2){wire(l,[[268,110],[232,130],[190,120],[170,98]],'#c22f2a',1.5);l.put(S(s=>s.ln(174,103,166,92,C.red,3)));l.ln(164,89,158,81,'#eef3f6',.6)}}
 // the label again, big enough to read, until the part is ordered
 if(G.act<5){l.ln(104,104,104,112,C.gold,1);l.put(S(s=>s.rr(28,110,150,36,'#fffaf0',3),{flat:1}));l.t('2000W 230V',44,115,C.ink,2);l.e(48,137,3,3,C.ink);for(let a=0;a<360;a+=5)l.set(48+Math.cos(a/57.3)*5,137+Math.sin(a/57.3)*5,C.red);l.t(document.documentElement.lang==='de'?'MIT SENSORLOCH':'WITH SENSOR HOLE',58,134,C.ink)}
 })};
// side view used while sliding the new heater in
function sideView(c,tilt,pushed){c.fillStyle='#1c1524';c.fillRect(200,14,112,92);c.fillStyle='#fffaf0';c.fillRect(202,16,108,88);c.fillStyle='#9fb0bd';c.fillRect(214,18,5,34);c.fillRect(214,70,5,32);c.fillStyle='#d5e6ec';c.fillRect(219,18,89,84);
 c.fillStyle='#6d7a8a';c.fillRect(288,52,4,4);c.fillRect(288,66,4,4);c.fillRect(290,52,3,18);
 const dx=pushed?0:-14;for(let i=0;i<74;i++){const y=61+Math.round(i*tilt*.13);c.fillStyle=i%9<5?'#c33b28':'#97473a';if(217+dx+i>202)c.fillRect(217+dx+i,y-1,1,3)}c.fillStyle='#444b57';c.fillRect(210+dx,50,5,22);}

const tapArt=open=>sprite('tap'+open,l=>{l.put(S(s=>s.rr(300,29,13,11,'#b86a30',2)));l.put(S(s=>open?s.rr(303,22,7,25,C.red,2):s.rr(294,31,25,7,C.red,2)));l.put(S(s=>s.e(306,34,2,2,'#ffd45a')))});
// signs that point at things people overlook
const tagArt=(txt,dir)=>cache('tag'+txt+dir,()=>{const w=txt.length*6+9,l=new L(w+14,28),x=dir==='left'?9:1,y=dir==='up'?9:1;
 l.r(x,y,w,15,C.ink);l.r(x+1,y+1,w-2,13,C.gold);l.t(txt,x+5,y+4,C.ink);
 for(let i=0;i<7;i++){if(dir==='down'){l.r(x+(w>>1)-7+i,16+i,15-i*2,1,C.ink);if(i<6)l.r(x+(w>>1)-6+i,15+i,13-i*2,1,C.gold)}
  if(dir==='up'){l.r(x+(w>>1)-7+i,8-i,15-i*2,1,C.ink);if(i<6)l.r(x+(w>>1)-6+i,9-i,13-i*2,1,C.gold)}
  if(dir==='left'){l.r(8-i,y+i,1,15-i*2,C.ink);if(i<6)l.r(9-i,y+1+i,1,13-i*2,C.gold)}}
 return l.canvas()});
const bubbleArt=()=>cache('bubble',()=>{const l=new L(22,24);l.rr(0,0,21,18,C.ink,3);l.rr(1,1,19,16,'#fff',3);l.r(6,17,5,3,C.ink);l.r(7,16,3,3,'#fff');l.r(6,20,2,2,C.ink);l.t('?',8,5,C.red);return l.canvas()});

// portraits for the speaker box, 36x36
const FACES={
 cat(l){const g='#6b6470';l.r(0,0,36,36,'#e9a7b4');l.put(S(s=>{s.e(18,37,13,9,g);s.e(18,21,13,11,g);s.p([[5,20],[6,3],[16,12]],g);s.p([[20,12],[30,3],[31,20]],g)},{k:3}));l.p([[8,13],[8,8],[12,12]],'#e58f9d');l.p([[24,12],[28,8],[28,13]],'#e58f9d');
  for(const x of[9,22]){l.rr(x,17,6,7,'#f4e04d',2);l.r(x+2,18,2,5,C.ink)}l.r(16,25,4,2,'#ff9fa8');l.r(17,27,2,2,C.ink);l.r(14,29,3,1,C.ink);l.r(19,29,3,1,C.ink);for(const y of[25,28]){l.r(1,y,6,1,'#d9d3dc');l.r(29,y,6,1,'#d9d3dc')}},
 ms(l){l.r(0,0,36,36,'#8fc7d6');const h='#8c3b2c',k='#f0bd97';l.put(S(s=>{s.e(18,4,6,5,h);s.e(18,15,13,12,h);s.rr(5,34,27,8,'#3f5fae',3)},{k:3}));l.put(S(s=>{s.r(15,26,7,8,k);s.rr(9,10,19,19,k,6)}));l.r(9,9,19,4,h);l.r(9,12,5,3,h);
  for(const x of[11,20]){l.r(x,16,7,6,'#3a2a3e');l.r(x+1,17,5,4,'#fff');l.r(x+2,18,2,3,C.ink)}l.r(18,18,2,1,'#3a2a3e');l.r(17,22,3,2,'#d9976f');l.r(14,25,9,2,'#c2352f');
  l.r(6,15,4,8,C.ink);l.r(7,16,2,6,C.gold);l.ln(7,23,12,29,C.ink,.6);l.r(12,28,3,2,C.ink)},
 line(l){l.r(0,0,36,36,'#57a8bd');l.put(S(s=>{s.path([[8,12],[13,6],[23,6],[28,12]],C.red,3);s.rr(3,10,10,8,C.red,2);s.rr(23,10,10,8,C.red,2);s.p([[10,18],[26,18],[31,32],[5,32]],C.red)},{k:3}));l.put(S(s=>s.e(18,25,6,5,'#fff6df')));l.t('?',16,22,C.ink)},
 box(l){l.r(0,0,36,36,'#3a7f88');l.put(S(s=>s.rr(3,2,30,33,'#f1e9d5',3),{k:3}));l.r(5,5,26,8,C.ink);l.t('F08',9,6,'#ff5a40');l.put(S(s=>s.e(18,24,10,9,'#d9cdb8')));l.e(18,24,7,7,'#1d2b45');l.r(14,21,2,3,'#ff5a40');l.r(20,21,2,3,'#ff5a40');l.r(14,27,8,1,'#ff5a40')}};
const portrait=k=>cache('face'+k,()=>{const l=new L(36,36);FACES[k](l);return l.canvas()});
