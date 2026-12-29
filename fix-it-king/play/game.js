{
// ===== helpers =====
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k){try{return JSON.parse(localStorage.getItem('fixit-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('fixit-'+k,JSON.stringify(v))}catch{}}};
const opt=Object.assign({lang:/^de/.test(navigator.language)?'de':'en',snd:true,slow:false,look:0},store.get('opt'));
const t=p=>Array.isArray(p)?p[opt.lang==='de'?1:0]:p;
const fresh=()=>({v:1,act:1,scene:'room',plug:true,tap:true,mode:'err',needBoot:true,laundry:'in',door:false,misses:0,
 sticker:false,called:false,drained:false,prog:null,cool:false,tools:false,screws:'111111',panel:true,photo:false,
 leads:{n:true,s:true,e:true,l:true},lead:null,probes:0,meterOn:false,measured:false,part:null,bowl:false,towel:false,nut:0,pushed:false,wiggle:0,
 out:false,inserted:false,tilt:3,spun:false,wet:false,fixed:false,refit:false,checked:false,jumper:false,helped:0,
 safe:true,dry:true,clever:true,done:false,msg:null,secs:0});
let G=fresh(),tool=null,anim={hx:148,to:148,pose:'idle'},timers=[],bootEnd=0,bootLen=1,run=null,waiting=0,tip=null,playing=false,finale=0;
const after=(ms,f)=>timers.push(setTimeout(f,ms)),clearT=()=>{timers.forEach(clearTimeout);timers=[];run=null};

// ===== sound =====
let ac,nodes=[];
const au=()=>{if(!opt.snd)return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}catch{return null}};
function tone(f,d=.1,at=0,type='square',v=.05,f2){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.linearRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d);nodes.push(o);o.onended=()=>nodes=nodes.filter(n=>n!==o)}
function noise(d=.3,v=.06,fr=900){const a=au();if(!a)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fr;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start();nodes.push(s);s.onended=()=>nodes=nodes.filter(n=>n!==s)}
const hush=()=>{nodes.forEach(n=>{try{n.stop()}catch{}});nodes=[]};
let fx=[],at={x:160,y:80},shake=0;
const boo=(k,ms=900,x=at.x,y=at.y)=>{fx.push({k,x,y,s:performance.now(),ms});if(k==='x')shake=Math.max(shake,2);else if(['zap','miss','scrape'].includes(k))shake=5};
const sfx={click:()=>tone(520,.05),no:()=>{tone(150,.16);boo('x')},err:()=>{[0,.2,.4].forEach(a=>tone(880,.12,a))},beep:()=>tone(990,.09),plug:()=>{noise(.08,.2,500);tone(90,.08)},ok:()=>{tone(660,.08);tone(990,.12,.08)},
 ratchet:()=>{for(let i=0;i<6;i++)tone(1400,.02,i*.05,'square',.04)},screw:()=>{for(let i=0;i<4;i++)tone(300+i*60,.04,i*.05,'triangle',.1)},water:()=>noise(1.1,.2,700),spin:()=>{noise(2.4,.1,260);tone(60,2.4,0,'sawtooth',.03,130)},scrape:()=>{for(let i=0;i<5;i++)tone(2300+i%2*400,.09,i*.12,'sawtooth',.03)},
 hold:()=>[523,659,784,659,587,698,880,698].forEach((f,i)=>tone(f,.2,i*.22,'triangle',.07)),win:()=>[523,523,523,698,880,784,698,880,1047].forEach((f,i)=>tone(f,i>6?.4:.16,i*.17,'square',.05)),meow:()=>tone(700,.35,0,'triangle',.08,420)};

// ===== talking =====
const say=(en,de)=>{G.msg=[en,de];$('msg').textContent=t(G.msg)};
const JOB=[["Act 1: The hostage","Akt 1: Die Geiselnahme"],["Act 2: The hotline","Akt 2: Die Hotline"],["Act 3: Behind the machine","Akt 3: Hinter der Maschine"],["Act 4: Prove it, then buy it","Akt 4: Erst messen, dann kaufen"],["Act 5: The swap","Akt 5: Der Tausch"],["Finale: The test run","Finale: Der Probelauf"]];
function act(n){if(G.act===n)return;G.act=n;const c=$('card');c.textContent=t(JOB[n-1]);c.classList.remove('on');void c.offsetWidth;c.classList.add('on');sfx.ok()}
const go=x=>{anim.to=x};

// ===== dialogs =====
const dlg=$('dlg');let redraw=null;
function open(fn,cls=''){redraw=fn;dlg.className=cls;const d=$('dbody');d.replaceChildren();fn(d);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
const close=()=>{redraw=null;if(dlg.open)dlg.close();draw()};
dlg.addEventListener('close',()=>{redraw=null;hush();draw()});
const el=(tag,txt,p,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=t(txt);if(cls)e.className=cls;p&&p.append(e);return e};
const btn=(p,txt,f,id)=>{const b=el('button',txt,p);b.onclick=()=>{sfx.click();f()};if(id)b.id=id;return b};

function manual(){open(d=>{el('h2',["Rumpelknecht WT-86: quick guide","Rumpelknecht WT-86: Kurzanleitung"],d);
 el('h3',["The display shows an error code","Das Display zeigt einen Fehlercode"],d);el('p',["Switch off, pull the plug, wait about 1 minute, switch on again. If the fault remains, call customer service.","Ausschalten, Stecker ziehen, etwa 1 Minute warten, wieder einschalten. Bleibt die Störung, Kundendienst rufen."],d);
 el('h3',["Opening the door during a programme","Tür während eines Programms öffnen"],d);el('p',["Press START/PAUSE. When the lock symbol goes out, the door can be opened.","START/PAUSE drücken. Erlischt das Schloss-Symbol, lässt sich die Tür öffnen."],d);
 el('h3',["The display shows H2O","Das Display zeigt H2O"],d);el('p',["No water is coming in. Is the tap open?","Es kommt kein Wasser. Ist der Hahn offen?"],d);
 el('p',["F08 isn't in here.","F08 steht hier nicht."],d);btn(el('div','',d,'row'),["Close","Schließen"],close,'d-close')})}

function stopCard(){G.safe=false;noise(.5,.25,4000);boo('zap',1000);say('BZZZT!','BZZZT!');$('hots').inert=true;after(1000,()=>{$('hots').inert=false;stopDialog()})}
function stopDialog(){open(d=>{el('h2',["STOP. The plug is still in.","STOPP. Der Stecker steckt noch."],d);
 el('p',["There are 230 volts behind this panel. That can kill you. Switching the machine off isn't enough.","Hinter dieser Rückwand sind 230 Volt. Das kann tödlich sein. Ausschalten reicht nicht."],d);
 el('p',["Pull the plug before you touch a screw.","Zieh den Stecker, bevor du eine Schraube anfasst."],d);
 btn(el('div','',d,'row'),["Back to the socket","Zurück zur Steckdose"],()=>{G.scene='room';say("Plug first. Always.","Erst der Stecker. Immer.");close()},'d-close')},'stop')}

function call(node='ivr'){
 const N={
 ivr:{who:["Rumpelknecht hotline","Rumpelknecht-Hotline"],q:["Welcome to Rumpelknecht. How can we help?","Willkommen bei Rumpelknecht. Worum geht es?"],a:[
  [["1: Buy a machine","1: Maschine kaufen"],'hold'],[["2: Leave a compliment","2: Lob aussprechen"],'hold'],[["3: My machine is broken","3: Meine Maschine ist kaputt"],'model']]},
 hold:{who:["Hold music","Warteschleife"],q:["You are caller number 1. Please hold.","Sie sind Anrufer Nummer 1. Bitte warten."],fx:'hold',a:[[["Try another number","Andere Nummer versuchen"],'ivr']]},
 model:{who:["Ms Schleuder, customer service","Frau Schleuder, Kundendienst"],q:["Hello! Which model is it?","Guten Tag! Welches Modell ist es denn?"],a:[[["It's white.","Es ist weiß."],'white'],G.sticker?[["WT-86, it's on the door sticker.","WT-86, steht auf dem Türaufkleber."],'offon']:[["I'll go and look. (hang up)","Ich schaue nach. (auflegen)"],'look']]},
 white:{who:["Ms Schleuder","Frau Schleuder"],q:["They're all white. Look at the sticker inside the door.","Die sind alle weiß. Schauen Sie auf den Aufkleber in der Tür."],a:[[["Right. The sticker.","Stimmt. Der Aufkleber."],'model']]},
 offon:{who:["Ms Schleuder","Frau Schleuder"],q:["Have you tried switching it off and on again?","Haben Sie sie schon aus- und wieder eingeschaltet?"],a:[[["Eleven times.","Elf Mal."],'ask']]},
 ask:{who:["Ms Schleuder","Frau Schleuder"],q:["OK. What do you want to know?","Gut. Was möchten Sie wissen?"],a:[[["What does F08 mean?","Was bedeutet F08?"],'f08'],[["Can you send someone?","Können Sie jemanden schicken?"],'send'],[["What can I try for free?","Was kann ich kostenlos versuchen?"],'free']]},
 f08:{who:["Ms Schleuder","Frau Schleuder"],q:["The heating isn't working. Usually it's the heating element, sometimes a cable or relay. Measure before you buy.","Die Heizung geht nicht. Meistens ist es das Heizelement, manchmal ein Kabel oder Relais. Erst messen, dann kaufen."],a:[[["Another question","Noch eine Frage"],'ask']]},
 send:{who:["Ms Schleuder","Frau Schleuder"],q:["Yes. In three weeks.","Ja. In drei Wochen."],a:[[["Another question","Noch eine Frage"],'ask']]},
 free:{who:["Ms Schleuder","Frau Schleuder"],q:["Run Spin & Drain. Then the hottest programme with an empty drum. That can loosen limescale.","Schleudern & Abpumpen. Dann das heißeste Programm mit leerer Trommel. Das kann Kalk lösen."],a:[[["With my laundry in it?","Mit meiner Wäsche drin?"],'jump']]},
 jump:{who:["Ms Schleuder","Frau Schleuder"],q:["Do you like small jumpers?","Mögen Sie kleine Pullover?"],a:[[["Empty drum. Got it.","Leere Trommel. Verstanden."],'end']]}};
 if(node==='look'){say("The sticker is inside the door. Open it and look.","Der Aufkleber ist innen an der Tür. Aufmachen und nachsehen.");return close()}
 if(node==='end'){G.called=true;tool=null;say("Plan: Spin & Drain first. Then the hottest programme, empty.","Plan: erst Schleudern & Abpumpen. Dann das heißeste Programm, leer.");return close()}
 const n=N[node];if(n.fx)sfx[n.fx]();open(d=>{el('h2',n.who,d);el('p',n.q,d);const c=el('div','',d,'col');n.a.forEach(([q,to],i)=>btn(c,q,()=>{hush();call(to)},'d-'+i))})}

const PROGS=[['3',["Cotton","Baumwolle"],'40-60 °C'],['5',["30 minutes","30 Minuten"],'30 °C'],['8',["Wool","Wolle"],'40 °C'],['9',["Eco","Eco"],'40-60 °C'],['11',["White","Weiß"],["up to 90 °C","bis 90 °C"]],['12',["Allergy","Allergie"],'60 °C'],['spin',["Spin & Drain","Schleudern & Abpumpen"],["no heat","ohne Heizen"]]];
function dial(){open(d=>{el('h2',["Choose a programme","Programm wählen"],d);const c=el('div','',d,'col');PROGS.forEach(([id,n,temp])=>btn(c,`${id==='spin'?'':id+' '}${t(n)}: ${t(temp)}`,()=>{G.prog=id;say(`${n[0]} is selected. START/PAUSE starts it.`,`${n[1]} ist gewählt. START/PAUSE startet.`);close()},'p-'+id))})}

function shop(){open(d=>{el('h2',["PartsPalace","TeilePalast"],d);el('p',["Which one matches the old part?","Welches passt zum alten Teil?"],d);
 const c=el('div','',d,'parts');[['a','1700 W / 230 V',0,'19'],['b','2100 W / 230 V',1,'24'],['c','1700 W / 230 V',1,'27']].forEach(([id,w,hole,eur])=>{const b=btn(c,'',()=>buy(id),'s-'+id);
  const l=new L(100,44);l.put(S(s=>{element(s,56,22,1.3)},{flat:1}));l.put(S(s=>s.rr(56,4,16,36,'#dbe2e8',5)));l.e(64,11,2,2,'#3aa57a');l.e(64,34,2,2,'#3aa57a');l.e(64,19,2,2,'#6d7a8a');if(hole)l.e(64,27,2,2,C.ink);b.append(l.canvas());
  el('b',w,b);el('span',hole?["With hole for the temperature sensor","Mit Loch für den Temperaturfühler"]:["Without sensor hole","Ohne Fühlerloch"],b);el('span','€ '+eur,b)});
 btn(el('div','',d,'row'),["Compare with the old one first","Erst mit dem alten vergleichen"],()=>{say("Check the numbers and the holes on the old one.","Schau dir die Zahlen und Löcher am alten Teil an.");close()},'d-close')})}
function buy(id){if(id==='c'){G.part='new';tool=null;act(5);say("The right part! First, something to catch the water.","Das richtige Teil! Erst brauche ich etwas für das Wasser.")}
 else{G.clever=false;G.swim=true;tone(150,.3);open(d=>{el('h2',["Wrong part","Falsches Teil"],d);const l=new L(200,130);l.r(0,0,200,130,'#bfe3ea');l.r(0,108,200,22,'#8d9aa6');
  l.put(S(s=>s.r(18,28,46,80,'#e8e2d4')));l.put(S(s=>s.r(26,36,30,18,'#57c7d6')));l.t('BUS',31,60,C.ink);
  const h=new L();hero(h,60,173,'idle',false,LOOKS[opt.look]);swim(h,60,173);l.put(h,50,-52);
  l.put(S(s=>s.r(150,78,42,32,'#c99556')));l.r(168,78,6,32,'#e6c48e');for(let q=-2;q<3;q++){l.ln(156+q,82,186+q,106,C.red);l.ln(186+q,82,156+q,106,C.red)}
  const c=l.canvas();c.className='pic';d.append(c);
  el('p',id==='a'?["No hole for the sensor. Back it goes, and my only clothes are still in that basket.","Kein Loch für den Fühler. Geht zurück, und meine Kleidung liegt noch nass im Korb."]:["2100 W is too strong for this machine. Back it goes, and my only clothes are still in that basket.","2100 W ist zu stark für diese Maschine. Geht zurück, und meine Kleidung liegt noch nass im Korb."],d);
  btn(el('div','',d,'row'),["Order again","Noch mal bestellen"],shop,'d-retry')});return}close()}

// ===== machine =====
const HEAT=['3','5','8','9','11','12'];
const locked=()=>['err','boot','pausing','run','f05','h2o'].includes(G.mode)||(G.mode==='off'&&!G.fixed&&G.needBoot);
function boot(){G.mode='boot';bootLen=(opt.slow?12:4)*1000+(G.misses>=3?2000:0);bootEnd=performance.now()+bootLen;sfx.beep();say("It's starting! Hit pause!","Sie startet! Drück Pause!");
 after(bootLen,()=>{if(G.mode!=='boot')return;G.mode='err';G.misses++;sfx.err();boo('miss',1100);const M=[["Too slow. F08 again.","Zu langsam. Wieder F08."],["F08. The sock is keeping count.","F08. Die Socke zählt mit."],["F08. The cat is showing me the button.","F08. Die Katze zeigt mir den Knopf."]];
  say(...(G.laundry==='in'?M[Math.min(G.misses,3)-1]:["F08 again.","Wieder F08."]));draw()})}
function plug(){go(66);sfx.plug();if(G.plug){clearT();G.plug=false;if(G.mode==='run')G.needBoot=!G.fixed;G.mode='off';waiting=1;say("Unplugged. Wait one minute...","Ausgesteckt. Eine Minute warten...");after(1600,()=>{waiting=0;if(!G.plug)say(...(G.act>=3?["Unplugged. No power.","Ausgesteckt. Kein Strom."]:["OK. Plug it in, then be quick.","OK. Einstecken, dann schnell sein."]));draw()})}
 else{if(waiting)return say("Not yet. One minute, the manual says.","Noch nicht. Eine Minute, steht in der Anleitung.");G.plug=true;if(G.needBoot)boot();else{G.mode=G.door?'idle':'idle';say("Power's back.","Strom ist da.")}}}
function start(){go(G.act===1?142:142);const m=G.mode;
 if(m==='off')return sfx.no(),say("No power, no reaction.","Kein Strom, keine Reaktion.");
 if(m==='err'||m==='f05')return sfx.no(),say("No reaction. Not while F08 is on.","Keine Reaktion. Nicht, solange F08 leuchtet.");
 if(m==='boot'){G.mode='pausing';G.needBoot=false;sfx.ok();say("Paused! Wait for the lock light to go out.","Pausiert! Warte, bis das Schloss erlischt.");after(1700,()=>{if(G.mode==='pausing'){G.mode='paused';sfx.beep();say("Click. Unlocked.","Klack. Entriegelt.");draw()}});return}
 if(m==='pausing')return say("The door needs a second.","Die Tür braucht einen Moment.");
 if(m==='paused'){if(G.laundry==='in'){G.needBoot=true;return boot()}G.mode='idle'}
 if(m==='run')return say("Leave it running.","Lass sie laufen.");
 if(m==='h2o')return say("H2O: no water. The tap!","H2O: kein Wasser. Der Hahn!");
 if(G.door)return sfx.no(),say("With the door open? No.","Mit offener Tür? Nein.");
 if(!G.called)return say("I'll call the hotline before I try anything.","Erst rufe ich die Hotline an.");
 if(!G.prog)return say("First choose a programme on the dial.","Erst am Drehknopf ein Programm wählen.");
 if(!G.tap){G.mode='h2o';sfx.err();return say("H2O. The tap is still closed.","H2O. Der Hahn ist noch zu.")}
 if(G.fixed||G.act===6)return finalRun();
 if(G.laundry==='in'){program(1800,()=>{G.mode='err';G.needBoot=true;G.clever=false;G.jail=true;sfx.err();boo('miss',1100);say("F08. Great, I locked my laundry in again.","F08. Super, meine Wäsche ist wieder eingesperrt.")});return say("Wait. Was the laundry still in there?","Moment. War da noch Wäsche drin?")}
 if(G.prog==='spin'){program(3000,()=>{G.drained=true;G.mode='idle';G.prog=null;sfx.beep();say("Drained. Now the hottest programme.","Abgepumpt. Jetzt das heißeste Programm.")});sfx.spin();return say("Pumping the old water out.","Das alte Wasser wird abgepumpt.")}
 if(!G.drained)return say("Ms Schleuder said: Spin & Drain first.","Frau Schleuder sagte: erst Schleudern & Abpumpen.");
 if(G.prog!=='11')return say("There's a hotter one.","Es gibt ein heißeres.");
 program(5200,()=>{G.mode='err';G.needBoot=true;sfx.err();act(3);say("Still cold. F08 again. I need to open the back.","Immer noch kalt. Wieder F08. Ich muss hinten ran.")});sfx.water();say("Set to 90 degrees. It stays at 14.","Auf 90 Grad gestellt. Sie bleibt bei 14.")}
function program(ms,f){G.mode='run';run={s:performance.now(),ms};after(ms,()=>{run=null;f();draw()})}
function finalRun(){if(G.prog!=='11')return say("The test needs the hottest programme.","Für den Test brauche ich das heißeste Programm.");
 G.checked=false;sfx.water();
 if(G.wet){program(3200,()=>{G.mode='f05';sfx.err();boo('miss',1100);say("F05: the sensor plug is wet. Unplug, open it up, dry it.","F05: Der Fühlerstecker ist nass. Ausstecken, aufmachen, trocknen.")});return say("It's getting warm... and then it isn't.","Es wird warm... und dann doch nicht.")}
 G.mode='run';run={s:performance.now(),ms:9000,final:1};say("It's heating! Look underneath: any drips?","Sie heizt! Schau drunter: Tropft es?");after(9000,finish)}
function finish(){if(!run||!run.final)return;if(!G.checked){say("88 degrees. Check for drips first.","88 Grad. Erst schauen, ob es tropft.");return draw()}
 run=null;G.mode='idle';G.done=true;if(G.laundry==='in')G.jumper=true;finale=performance.now();sfx.win();say("90 degrees! No F08!","90 Grad! Kein F08!");draw();after(4600,recap)}

// ===== what can be clicked =====
const H=(id,x,y,w,h,name,act)=>({id,x,y,w,h,name,act});
function hots(){const g=G;if(g.done)return[];
 if(g.scene==='room'){const a=[
  H('plug',8,56,46,44,["plug","Stecker"],plug),
  H('cat',g.misses>=3&&g.act===1?262:74,g.misses>=3&&g.act===1?0:120,40,g.misses>=3&&g.act===1?31:38,["cat","Katze"],()=>{sfx.meow();hint()}),
  H('basket',18,122,52,36,["laundry basket","Wäschekorb"],()=>{go(80);if(g.laundry==='in')return say(...(g.act===1?["Empty. My laundry is in the machine.","Leer. Meine Wäsche ist in der Maschine."]:["Empty. Everything is in the drum.","Leer. Alles ist in der Trommel."]));if(!g.door)return say("Wet, but free.","Nass, aber frei.");g.laundry='in';say("Laundry is back in the drum.","Die Wäsche ist wieder in der Trommel.")}),
  H('display',242,31,40,22,["display","Display"],()=>({err:()=>say("F08. That tells me nothing.","F08. Sagt mir nichts."),off:()=>say("Dark.","Dunkel."),h2o:()=>say("H2O: no water is coming in.","H2O: Es kommt kein Wasser."),f05:()=>say("F05: temperature sensor.","F05: Temperaturfühler.")}[g.mode]||(()=>say("The lock symbol shows whether the door can open.","Das Schloss-Symbol zeigt, ob die Tür aufgeht.")))()),
  H('dial',220,31,21,24,["programme dial","Programmwähler"],()=>{go(142);if(!['idle','paused'].includes(g.mode))return sfx.no(),say("The dial does nothing right now.","Der Drehknopf tut gerade nichts.");dial()}),
  H('door',200,58,62,76,["door","Tür"],()=>{go(142);if(g.door){if(g.laundry==='in'&&g.act===1||g.laundry==='in'&&!g.closing){g.laundry='basket';g.jail=false;sfx.ok();if(g.act===1){act(2);say("Got it! The machine is still broken. I'll call the hotline.","Geschafft! Die Maschine ist aber noch kaputt. Ich rufe die Hotline an.")}else say("Laundry out again.","Wäsche wieder raus.");return}g.door=false;sfx.plug();return say("Door closed.","Tür zu.")}
   if(g.act===3&&g.drained&&!g.cool){g.cool=true;return say("The glass is cold. Safe to touch.","Das Glas ist kalt. Ich kann ran.")}
   if(locked()){sfx.no();return say(...(g.mode==='off'?["Locked, even without power.","Verriegelt, auch ohne Strom."]:g.mode==='pausing'?["Not yet. The lock light is still on.","Noch nicht. Das Schloss-Symbol leuchtet noch."]:["Locked.","Verriegelt."]))}
   if(g.mode==='off')return say("Without power it won't open.","Ohne Strom geht sie nicht auf.");g.door=true;if(g.mode==='paused')g.mode='idle';sfx.ok();say(...(g.laundry==='in'?["It opens! Now grab the laundry.","Sie geht auf! Jetzt die Wäsche schnappen."]:["Door open. There's a sticker inside.","Tür auf. Innen klebt ein Aufkleber."]))}),
  H('start',279,78,41,40,["START/PAUSE","START/PAUSE"],start)];
  if(g.door)a.push(H('sticker',263,56,15,76,["sticker in the door","Aufkleber in der Tür"],()=>{g.sticker=true;sfx.ok();say("Model: Rumpelknecht WT-86.","Modell: Rumpelknecht WT-86.")}));
  if(g.door&&g.laundry==='in')a.push(H('shut',186,136,60,22,["close the door","Tür schließen"],()=>{if(g.act===1)return say("Not with the laundry inside!","Nicht mit der Wäsche drin!");g.door=false;sfx.plug();say("Door closed. With laundry inside.","Tür zu. Mit Wäsche drin.")}));
  if(g.act>=3){a.push(H('tap',290,16,30,34,["water tap","Wasserhahn"],()=>{go(150);g.tap=!g.tap;sfx.screw();if(g.tap&&g.mode==='h2o')g.mode='idle';g.tap?say("Tap open.","Hahn auf."):say("Tap closed.","Hahn zu.")}));
   if(!g.tools)a.push(H('box',108,126,44,32,["toolbox","Werkzeugkasten"],()=>{go(148);g.tools=true;sfx.ok();say("Screwdriver, ratchet, multimeter, towel, bowl.","Schraubendreher, Ratsche, Multimeter, Handtuch, Schüssel.")}));
   a.push(H('behind',164,58,32,74,["behind the machine","hinter die Maschine"],()=>{go(160);if(g.act===6&&!g.wet)return say("All done back there.","Hinten ist alles fertig.");if(g.mode==='run')return say("Not while it's running.","Nicht, solange sie läuft.");g.scene='back';tool=null;say("A back panel with six screws.","Eine Rückwand mit sechs Schrauben.")}))}
  if(g.act===6&&g.mode==='run')a.push(H('under',186,136,92,23,["look underneath","drunter schauen"],()=>{go(150);g.checked=true;sfx.ok();say("Dry. The seal holds.","Trocken. Die Dichtung hält.");if(run&&run.final&&performance.now()-run.s>=run.ms)after(700,finish)}));
  return a}
 if(g.scene==='back'){
  const guard=()=>{if(g.plug){stopCard();return false}if(g.tap){sfx.no();say("The tap is still open. Close it first.","Der Hahn ist noch offen. Erst zudrehen.");return false}if(!g.cool){sfx.no();say("Is it cool? Touch the door glass first.","Ist sie kalt? Erst das Türglas anfassen.");return false}if(!g.tools){say("I need tools. The toolbox is in front.","Ich brauche Werkzeug. Der Kasten steht vorne.");return false}return true};
  if(g.panel)return SCREWS.map(([x,y],i)=>H('screw'+i,Math.max(0,x-16),Math.max(0,y-12),32,28,["screw","Schraube"],tl=>{if(!guard())return;const inn=g.screws[i]==='1',s=g.screws.split('');
    if(tl!=='driver'){return sfx.no(),say("I need the screwdriver.","Ich brauche den Schraubendreher.")}
    if(g.refit){g.screws=inn?'000000':'111111';sfx.screw();return say("All six out.","Alle sechs draußen.")}
    s[i]='0';g.screws=s.join('');sfx.screw();const n=s.filter(c=>c==='1').length;n?say(`${n} to go.`,`Noch ${n}.`):say("All six out. Now lift the panel off.","Alle sechs draußen. Jetzt die Rückwand abnehmen.")})).concat(H('panel',88,34,140,86,["back panel","Rückwand"],tl=>{if(!guard())return;
    if(g.screws!=='000000')return sfx.no(),say("The screws are still holding it.","Die Schrauben halten sie noch.");g.panel=false;sfx.plug();say("The heating element is at the bottom left.","Das Heizelement sitzt unten links.")}));
  return[H('heater',78,94,76,42,["heating element","Heizelement"],tl=>{if(!guard())return;if(tl==='phone')return photo();g.scene='close';tool=null;say(...(g.photo||!g.leads.n?["Up close.","Aus der Nähe."]:["Four plugs. I should take a photo first.","Vier Stecker. Ich sollte erst ein Foto machen."]))}),
   H('pulley',118,22,78,72,["drum pulley","Trommelrad"],()=>{sfx.screw();say("It turns the drum. The belt is fine.","Es dreht die Trommel. Der Riemen ist in Ordnung.")}),
   H('motor',192,102,48,32,["motor","Motor"],()=>say("The motor. It's fine.","Der Motor. Der ist in Ordnung.")),
   H('pcb',70,14,34,24,["control board","Steuerplatine"],()=>say("The heater relay is on here. Next suspect if the heater is fine.","Hier sitzt das Heizungsrelais. Der nächste Verdächtige, falls die Heizung gut ist."))];}
 // close-up
 const a=[],has=!g.out||g.inserted;
 for(const k in LEADS){const q=LEADS[k];if(!g.leads[k])a.push(H('lead-'+k,q.hang[0]-19,q.hang[1]-18,38,34,LN[k],tl=>{if(tl==='towel'&&g.wet)return dryIt();if(!g.inserted||g.nut)return say("Tighten the new heater first.","Erst die neue Heizung festziehen.");g.lead=g.lead===k?null:k;sfx.click();if(g.lead)say("Where does this go?","Wo gehört der hin?")}))}
 if(has){for(const k in LEADS){const q=LEADS[k];a.push(H('at-'+k,q.at[0]-(k==='e'?9:17),q.at[1]-(k==='e'?8:16),k==='e'?22:k==='s'?30:34,k==='e'?26:34,TN[k],tl=>terminal(k,tl)))}
  a.push(H('nut',94,66,28,34,["middle nut","mittlere Mutter"],nut));
  a.push(H('plate',64,52,92,16,["heater plate","Heizungsplatte"],tl=>{if(tl==='towel'&&g.wet)return dryIt();if(tl==='phone')return photo();if(!g.inserted&&g.pushed)return wiggle();say(...(g.photo||g.inserted?["1700 W, 230 V. And a hole for the temperature sensor.","1700 W, 230 V. Und ein Loch für den Temperaturfühler."]:["1700 W, 230 V, a hole for the sensor. Scratched in: N left, L right.","1700 W, 230 V, ein Loch für den Fühler. Eingeritzt: N links, L rechts."]))}))}
 else a.push(H('hole',24,56,152,46,["opening in the tub","Öffnung im Bottich"],tl=>{if(tl==='part')return insert();if(tl==='towel'&&g.wet)return dryIt();say("The new heater goes in here.","Hier kommt die neue Heizung rein.")}));
 a.push(H('floor',16,112,176,46,["floor under the heater","Boden unter der Heizung"],tl=>{if(tl==='bowl'||tl==='towel'){if(tl==='towel'&&g.wet)return dryIt();g[tl]=true;tool=null;sfx.ok();return g.bowl&&g.towel?say("Ready for the water.","Bereit fürs Wasser."):say(...(tl==='bowl'?["Bowl in place. A towel would be good too.","Schüssel steht. Ein Handtuch wäre auch gut."]:["Towel in place. A bowl would be good too.","Handtuch liegt. Eine Schüssel wäre auch gut."]))}
   say("There's still water inside. It'll come out here.","Da ist noch Wasser drin. Es kommt hier raus.")}));
 return a}
const LN={n:["blue plug","blauer Stecker"],s:["white sensor plug","weißer Fühlerstecker"],e:["green-yellow earth plug","grün-gelber Erdungsstecker"],l:["brown plug","brauner Stecker"]};
const TN={n:["left terminal","linker Anschluss"],s:["sensor hole","Fühlerloch"],e:["earth tab","Erdungslasche"],l:["right terminal","rechter Anschluss"]};
const allOff=()=>!Object.values(G.leads).some(Boolean),allOn=()=>Object.values(G.leads).every(Boolean);
function photo(){if(G.inserted&&!G.photo)return say("Too late for the 'before' photo.","Zu spät für das Vorher-Foto.");if(!Object.values(G.leads).every(Boolean))return say("The cables are already off. No use now.","Die Kabel sind schon ab. Bringt nichts mehr.");G.photo=true;tool=null;sfx.ok();say("Got the photo.","Foto gemacht.")}
function dryIt(){G.wet=false;tool=null;sfx.ok();say(...(G.refit?["Dry. Close it up and test again.","Trocken. Alles zu und noch mal testen."]:["Plugs are dry.","Stecker sind trocken."]))}
function terminal(k,tl){const g=G;
 if(tl==='phone')return photo();if(tl==='towel'&&g.wet)return dryIt();
 if(tl==='ratchet')return say("The nut is in the middle.","Die Mutter ist in der Mitte.");
 if(tl==='meter'){if(g.leads.n||g.leads.l)return sfx.no(),say("Pull the two outer plugs first.","Erst die zwei äußeren Stecker abziehen.");if(k==='s'||k==='e')return say("Wrong spot. Use the two outer terminals.","Falsche Stelle. Nimm die zwei äußeren Anschlüsse.");
  g.meterOn=true;g.probes=(g.probes===3?0:g.probes)|(k==='n'?1:2);sfx.beep();if(g.probes!==3)return say("One probe on. Now the other outer terminal.","Eine Messspitze sitzt. Jetzt der andere äußere Anschluss.");
  if(g.inserted)return sfx.ok(),say("31 ohms. A healthy heater!","31 Ohm. Eine gesunde Heizung!");g.measured=true;tone(150,.3);return say("O.L means burned out. A good one reads about 31 ohms. I'll order one by phone.","O.L heißt durchgebrannt. Gut wären etwa 31 Ohm. Ich bestelle eine am Telefon.")}
 if(g.lead){const L0=g.lead;if(g.leads[k])return say("Taken.","Besetzt.");if(L0!==k){sfx.no();g.lead=null;return say(...(g.photo?["That doesn't match my photo.","Das passt nicht zu meinem Foto."]:["Doesn't seem right. The plate has N and L scratched in: blue is N, brown is L.","Scheint falsch. Auf der Platte ist N und L eingeritzt: Blau ist N, Braun ist L."]))}
  g.leads[k]=true;g.lead=null;sfx.plug();return allOn()?say("All four connected. Now step back and close the panel.","Alle vier sitzen. Jetzt zurück und die Rückwand zu."):say("Click. That one sits.","Klack. Der sitzt.")}
 if(g.leads[k]){if(g.inserted)return say("It sits. Hands off.","Sitzt. Finger weg.");g.leads[k]=false;sfx.plug();if(allOff()){act(4);return say("All off. Now measure the two outer terminals.","Alle ab. Jetzt die zwei äußeren Anschlüsse messen.")}return g.photo?say("Off.","Ab."):say("Off. I didn't take a photo...","Ab. Ich habe kein Foto...")}
 say("A plug goes here.","Hier gehört ein Stecker hin.")}
function nut(tl){const g=G;if(tl==='towel'&&g.wet)return dryIt();
 if(tl==='ratchet'){
  if(!g.inserted){if(!allOff())return say("Pull all four plugs off first.","Erst alle vier Stecker abziehen.");if(!g.measured)return say("Measure it first.","Erst messen.");if(!g.part)return say("Order the new part first.","Erst das Ersatzteil bestellen.");
   if(g.nut>=3)return sfx.no(),say("Leave the nut on. Push the bolt in by hand.","Mutter drauf lassen. Bolzen von Hand reindrücken.")}
  else{if(!g.spun)return say("Turn the drum first. It mustn't scrape.","Erst die Trommel drehen. Es darf nicht schleifen.");if(!g.nut)return say("Tight enough.","Fest genug.")}
  if(!g.size)return open(d=>{el('h2',["Which socket goes on the ratchet?","Welche Nuss kommt auf die Ratsche?"],d);const r=el('div','',d,'row');[8,10,13].forEach(n=>btn(r,n+' mm',()=>{if(n===10){g.size=10;close();turn()}else{sfx.no();say(...(n===8?["8 mm: too small, doesn't go on.","8 mm: zu klein, passt nicht drauf."]:["13 mm: too big, it just spins.","13 mm: zu groß, dreht durch."]));close()}},'n-'+n))});return turn()}
 if(!g.inserted&&g.nut===3){if(!g.pushed){g.pushed=true;sfx.plug();return say("The seal is loose. Now wiggle the plate.","Die Dichtung ist locker. Jetzt an der Platte wackeln.")}return say("Pushed in. Now wiggle the plate.","Ist drin. Jetzt an der Platte wackeln.")}
 say(...(g.nut?["Finger-loose. The ratchet does the rest.","Locker. Den Rest macht die Ratsche."]:["Too tight for fingers.","Zu fest für Finger."]))}
function turn(){const g=G;sfx.ratchet();if(!g.inserted){g.nut++;g.nut<3?say("Loose, looser...","Locker, lockerer..."):say("Loose. Leave the nut on and push the bolt in by hand.","Locker. Mutter drauf lassen, Bolzen von Hand reindrücken.")}
 else{g.nut--;g.nut?say("Tighter...","Fester..."):(tool=null,say("Tight. Now the four plugs.","Fest. Jetzt die vier Stecker."))}draw()}
function wiggle(){const g=G;g.wiggle++;sfx.scrape();if(g.wiggle<4)return say(...[["It moves! A bit.","Sie bewegt sich! Ein bisschen."],["Left, right, left...","Links, rechts, links..."],["Almost!","Fast!"]][g.wiggle-1]);
 g.out=true;g.wiggle=0;g.meterOn=false;g.probes=0;sfx.water();if(!(g.bowl&&g.towel)){g.wet=true;g.dry=false;boo('splash',1500);return say("Out, but the plugs got soaked. I need the towel.","Raus, aber die Stecker sind nass. Ich brauche das Handtuch.")}say("Out! The plugs stayed dry. Now the new one.","Raus! Die Stecker sind trocken. Jetzt die neue.")}
function insert(){tool=null;G.tilting=true;G.tilt=G.tilt||3;say("It has to hit the bracket inside. Hold it level, then push.","Sie muss innen in den Halter. Gerade halten, dann schieben.")}
function acts(){const g=G,a=[];if(g.done)return a;
 if(tool==='phone'){if(g.act>=2&&g.act<3&&!g.called)a.push(['call',["Call the hotline","Hotline anrufen"],()=>call()]);if(g.act===4&&g.measured&&!g.part)a.push(['shop',["Order a part","Ersatzteil bestellen"],shop])}
 if(g.scene==='room')return a;
 if(g.scene==='back'){a.push(['front',["Go to the front","Nach vorne gehen"],()=>{g.scene='room';tool=null;anim.hx=anim.to=160;say("Back in front.","Wieder vorne.")}]);
  if(!g.panel&&g.inserted&&allOn()&&!g.nut)a.push(['shutp',["Screw the panel back on","Rückwand anschrauben"],()=>{g.panel=true;g.screws='111111';g.fixed=true;g.refit=true;g.needBoot=false;g.mode='off';g.scene='room';g.prog=null;g.towel=false;g.bowl=false;g.meterOn=false;tool=null;sfx.screw();anim.hx=anim.to=160;act(6);say("Panel's on. Tap, plug, hottest programme.","Rückwand dran. Hahn, Stecker, heißestes Programm.")}]);return a}
 if(g.tilting){a.push(['up',["Tilt up","Anheben"],()=>{g.tilt=Math.max(-3,g.tilt-1);say(g.tilt?"Not level yet.":"That looks level.",g.tilt?"Noch nicht gerade.":"Sieht gerade aus.")}],['down',["Tilt down","Absenken"],()=>{g.tilt=Math.min(3,g.tilt+1);say(g.tilt?"Not level yet.":"That looks level.",g.tilt?"Noch nicht gerade.":"Sieht gerade aus.")}],['push',["Push it in","Reinschieben"],()=>{g.tilting=false;g.inserted=true;g.pushed=false;g.nut=3;g.spun=false;sfx.plug();say("It's in. Turn the drum and listen.","Sie ist drin. Trommel drehen und horchen.")}]);return a}
 if(g.inserted&&g.nut&&!g.spun)a.push(['drum',["Turn the drum by hand","Trommel von Hand drehen"],()=>{if(g.tilt){sfx.scrape();boo('scrape',1300);g.inserted=false;g.nut=3;g.tilting=true;return say("It scrapes. I missed the bracket. Try again, level this time.","Es schleift. Halter verfehlt. Noch mal, diesmal gerade.")}g.spun=true;sfx.spin();say("No scraping. Now tighten the nut.","Kein Schleifen. Jetzt die Mutter anziehen.")}]);
 a.push(['back',["Step back","Einen Schritt zurück"],()=>{g.scene='back';g.lead=null;tool=null;say(...(allOn()&&g.inserted?["All connected. The panel can go back on.","Alles angeschlossen. Die Rückwand kann wieder dran."]:["A step back.","Ein Schritt zurück."]))}]);return a}

// ===== inventory =====
const ITEMS={manual:["Manual","Anleitung"],phone:["Phone","Telefon"],driver:["Driver","Dreher"],ratchet:["Ratchet","Ratsche"],meter:["Meter","Messgerät"],bowl:["Bowl","Schüssel"],towel:["Towel","Handtuch"],part:["New part","Neuteil"]};
const inv=()=>{const g=G,a=['manual','phone'];if(g.tools){a.push('driver','ratchet','meter');if(!g.bowl)a.push('bowl');if(!g.towel||g.wet)a.push('towel')}if(g.part&&!g.inserted)a.push('part');return a};
function pick(i){sfx.click();if(i==='manual')return manual();tool=tool===i?null:i;if(tool==='phone'){if(G.act===1)say("First I want my laundry back.","Erst will ich meine Wäsche zurück.");else if(G.act===2&&G.called)say("Drain first. Then the hottest programme, empty.","Erst abpumpen. Dann das heißeste Programm, leer.");else if(acts().some(a=>a[0]==='call'||a[0]==='shop'))say("Who shall I call?","Wen rufe ich an?");else say("Camera ready. Tap something to photograph it.","Kamera bereit. Tippe an, was du fotografieren willst.")}draw()}

// ===== hints: always the next useful step =====
function next(){const g=G;
 if(g.done)return['',"Enjoy it.","Genieß es."];if(waiting)return['h-display',"One minute. Then the plug can go back in.","Eine Minute. Dann darf der Stecker wieder rein."];
 if(g.scene==='room'&&g.act<=2&&(g.laundry==='in'||g.act===1||g.needBoot)&&!(g.act===2&&g.mode==='run')){
  if(g.mode==='err')return['h-plug',"In error mode nothing responds. Pull the plug.","Im Fehlermodus reagiert nichts. Zieh den Stecker."];if(g.mode==='off')return['h-plug',"Plug it back in, then hit START/PAUSE at once.","Stecker wieder rein, dann sofort START/PAUSE drücken."];if(g.mode==='boot')return['h-start',"START/PAUSE! Now!","START/PAUSE! Jetzt!"];if(g.mode==='pausing')return['h-display',"Watch the lock symbol.","Achte auf das Schloss-Symbol."];
  return['h-door',g.door?"Take the laundry out.":"Open the door.",g.door?"Nimm die Wäsche raus.":"Mach die Tür auf."]}
 if(g.act===2){if(g.mode==='off')return['h-plug',"It needs power.","Sie braucht Strom."];if(g.mode==='run')return['h-display',"Wait for it.","Abwarten."];if(!g.sticker)return g.door?['h-sticker',"Read the sticker inside the door.","Lies den Aufkleber innen an der Tür."]:['h-door',"Open the door: there's a sticker inside.","Mach die Tür auf: Innen ist ein Aufkleber."];
  if(!g.called)return tool==='phone'?['a-call',"Call the hotline.","Ruf die Hotline an."]:['i-phone',"Use the phone.","Nimm das Telefon."];if(g.door)return['h-door',"Close the door.","Mach die Tür zu."];const w=g.drained?'11':'spin';if(g.prog!==w)return['h-dial',g.drained?"Choose the hottest programme.":"Choose Spin & Drain.",g.drained?"Wähl das heißeste Programm.":"Wähl Schleudern & Abpumpen."];return['h-start',"Press START/PAUSE.","Drück START/PAUSE."]}
 if(g.act===6&&!g.wet&&g.panel){if(g.scene!=='room')return['a-front',"Go to the front.","Geh nach vorne."];if(!g.tap)return['h-tap',"Open the tap.","Mach den Hahn auf."];if(!g.plug)return['h-plug',"Plug it in.","Stecker rein."];if(g.mode==='run')return g.checked?['h-display',"Wait for 90 degrees.","Warte auf 90 Grad."]:['h-under',"Look underneath for drips.","Schau drunter, ob es tropft."];if(g.mode==='f05')return['h-plug',"Unplug and plug in again.","Stecker ziehen und wieder rein."];if(g.door)return['h-door',"Close the door.","Tür zu."];if(g.prog!=='11')return['h-dial',"Choose the hottest programme.","Wähl das heißeste Programm."];return['h-start',"Press START/PAUSE.","Drück START/PAUSE."]}
 if(g.scene==='room'){if(g.act===6&&g.mode==='run')return['h-display',"Wait for it.","Abwarten."];if(g.act===6&&g.mode!=='f05'&&g.mode!=='off'){if(!g.tap)return['h-tap',"Open the tap.","Mach den Hahn auf."];if(g.prog!=='11')return['h-dial',"Choose the hottest programme.","Wähl das heißeste Programm."];if(g.mode==='idle')return['h-start',"Press START/PAUSE.","Drück START/PAUSE."]}
  if(g.plug)return['h-plug',"Pull the plug first. Always.","Erst den Stecker ziehen. Immer."];if(g.tap)return['h-tap',"Close the water tap.","Dreh den Wasserhahn zu."];if(!g.cool)return['h-door',"Touch the glass: has it cooled down?","Fass das Glas an: Ist es kalt?"];if(!g.tools)return['h-box',"Take the tools.","Nimm das Werkzeug."];return['h-behind',"Go behind the machine.","Geh hinter die Maschine."]}
 const use=(i,h,en,de)=>[tool===i?h:'i-'+i,en,de];
 if(g.scene==='back'){if(g.plug||g.tap||!g.cool||!g.tools)return['a-front',"Something isn't safe or ready yet. Go to the front.","Etwas ist noch nicht sicher oder bereit. Geh nach vorne."];if(g.panel){const i=g.screws.indexOf('1');return i<0?['h-panel',"Take the panel off.","Nimm die Rückwand ab."]:use('driver','h-screw'+i,"Use the screwdriver on the screws.","Schraubendreher auf die Schrauben.")}if(g.inserted&&allOn()&&!g.wet)return['a-shutp',"Put the panel back on.","Schraub die Rückwand an."];if(!g.photo&&allOn()&&!g.inserted)return use('phone','h-heater',"Photograph the wires first.","Fotografiere zuerst die Kabel.");return['h-heater',"Look at the heater up close.","Schau dir die Heizung aus der Nähe an."]}
 if(g.wet)return use('towel',g.out&&!g.inserted?'h-hole':'h-plate',"Dry the plugs with the towel.","Trockne die Stecker mit dem Handtuch.");
 if(!g.inserted&&!g.out){if(!g.photo&&allOn())return use('phone','h-plate',"Photograph the wires first.","Fotografiere zuerst die Kabel.");const k=Object.keys(g.leads).find(k=>g.leads[k]);if(k)return['h-at-'+k,"Pull off the plugs.","Zieh die Stecker ab."];if(!g.measured)return use('meter',g.probes&1?'h-at-l':'h-at-n',"Measure across the two outer terminals.","Miss zwischen den zwei äußeren Anschlüssen.");if(!g.part)return tool==='phone'?['a-shop',"Order: 1700 W, 230 V, with a sensor hole.","Bestell: 1700 W, 230 V, mit Fühlerloch."]:['i-phone',"Order a new heater on the phone.","Bestell am Telefon eine neue Heizung."];if(!g.bowl)return use('bowl','h-floor',"Put the bowl under the heater.","Stell die Schüssel unter die Heizung.");if(!g.towel)return use('towel','h-floor',"Add the towel.","Leg das Handtuch dazu.");if(g.nut<3)return use('ratchet','h-nut',"Loosen the nut: ratchet, 10 mm.","Löse die Mutter: Ratsche, 10 mm.");if(!g.pushed){return tool==='ratchet'?['i-ratchet',"Put the ratchet away. Push the bolt in by hand.","Leg die Ratsche weg. Drück den Bolzen von Hand rein."]:['h-nut',"Push the bolt in by hand.","Drück den Bolzen von Hand rein."]}return['h-plate',"Wiggle the plate.","Wackle an der Platte."]}
 if(g.tilting)return g.tilt?[g.tilt>0?'a-up':'a-down',"Hold it level.","Halte sie gerade."]:['a-push',"Level. Push it in.","Gerade. Schieb sie rein."];
 if(!g.inserted)return use('part','h-hole',"Slide the new heater in.","Schieb die neue Heizung rein.");if(!g.spun)return['a-drum',"Turn the drum and listen.","Dreh die Trommel und horch."];if(g.nut)return use('ratchet','h-nut',"Tighten the nut.","Zieh die Mutter an.");
 if(!allOn()){if(tool)return['i-'+tool,"Free your hands first.","Erst die Hände freimachen."];if(g.lead)return['h-at-'+g.lead,"It belongs here.","Der gehört hierhin."];return['h-lead-'+Object.keys(g.leads).find(k=>!g.leads[k]),"Pick a plug, then its place.","Nimm einen Stecker, dann seinen Platz."]}
 return['a-back',"Step back and close the panel.","Geh zurück und schraub die Rückwand an."]}
function hint(){const[id,en,de]=next();G.helped++;tip=id;say(en,de);draw()}

// ===== recap =====
function recap(){open(d=>{el('h2',["You fixed it","Du hast sie repariert"],d);
 const j=el('div','',d,'jw');[['safe','#c9301f',["Safe: plug out before the first screw","Sicher: Stecker raus vor der ersten Schraube"]],['dry','#2f8fb0',["Dry: no water on the plugs","Trocken: kein Wasser an den Steckern"]],['clever','#b8860b',["Clever: no silly detours","Klug: keine Umwege"]]].forEach(([k,c,n])=>{const s=el('span',n,j,G[k]?'':'off');s.style.setProperty('--c',c);if(!G[k])s.append(t([" (missed)"," (verpasst)"]))});
 if(G.jumper)el('p',["You washed the laundry at 90 degrees. It fits the cat now.","Du hast die Wäsche bei 90 Grad gewaschen. Jetzt passt sie der Katze."],d);
 el('h3',["How the real repair works","So läuft die echte Reparatur"],d);const o=el('ol','',d);[["Drain the water, let the machine cool.","Wasser abpumpen, Maschine abkühlen lassen."],["Pull the plug, close the tap.","Stecker ziehen, Hahn zu."],["Unscrew the back panel.","Rückwand abschrauben."],["Photograph the wires, then pull them off.","Kabel fotografieren, dann abziehen."],["Measure: about 31 ohms is healthy for 1700 W, O.L is burned out.","Messen: etwa 31 Ohm sind bei 1700 W gesund, O.L ist durchgebrannt."],["Loosen the 10 mm nut, leave it on, push the bolt in.","10er-Mutter lösen, drauf lassen, Bolzen reindrücken."],["Wiggle the element out, catch the water, keep the plugs dry.","Element rauswackeln, Wasser auffangen, Stecker trocken halten."],["Slide the new one in level and turn the drum: no scraping.","Neues gerade einschieben und Trommel drehen: kein Schleifen."],["Tighten, connect everything including the earth wire.","Festziehen, alles anschließen, auch die Erdung."],["Panel on, tap open, plug in, test at 90 degrees and check for leaks.","Rückwand dran, Hahn auf, Stecker rein, bei 90 Grad testen und auf Lecks prüfen."]].forEach(x=>el('li',x,o));
 el('h3',["Tools","Werkzeug"],d);el('p',["Screwdriver, ratchet with 10 mm socket, multimeter, bowl, towel, phone.","Schraubendreher, Ratsche mit 10er-Nuss, Multimeter, Schüssel, Handtuch, Telefon."],d);
 el('p',["It's a game. Real machines differ. If you're not sure, call a professional.","Es ist ein Spiel. Echte Maschinen sind anders. Wenn du unsicher bist, ruf einen Profi."],d);
 const r=el('div','',d,'row');btn(r,["Play again","Noch mal spielen"],()=>{close();begin(true)},'d-again');btn(r,["Admire the crown","Krone bewundern"],close,'d-close')})}

// ===== DOM =====
const map=new Map(),bar=new Map();
function sync(m,parent,list,make){const ids=new Set(list.map(o=>o.id));for(const[k,b]of m)if(!ids.has(k)){b.remove();m.delete(k)}list.forEach((o,i)=>{let b=m.get(o.id);if(!b){b=document.createElement('button');b.type='button';m.set(o.id,b)}if(parent.children[i]!==b)parent.insertBefore(b,parent.children[i]||null);b.classList.toggle('tip',tip===o.id);make(b,o)})}
let hover=null;const cmd=()=>{const tn=tool&&t(ITEMS[tool]);$('cmd').textContent=tn?(hover?(opt.lang==='de'?`${tn} benutzen mit: ${t(hover)}`:`Use ${tn} with ${t(hover)}`):(opt.lang==='de'?`${tn} benutzen mit...`:`Use ${tn} with...`)):hover?t(hover):''};
const actMap=new Map();
function draw(){if(!playing)return;const g=G;document.documentElement.lang=opt.lang;
 sync(map,$('hots'),hots().map(h=>({...h,id:'h-'+h.id})),(b,o)=>{b.id=o.id;b.style.cssText=`left:${o.x/3.2}%;top:${o.y/1.6}%;width:${o.w/3.2}%;height:${o.h/1.6}%`;b.setAttribute('aria-label',t(o.name));
  b.onpointerenter=b.onfocus=()=>{hover=o.name;cmd()};b.onpointerleave=b.onblur=()=>{hover=null;cmd()};
  b.onclick=()=>{tip=null;at={x:o.x+o.w/2,y:o.y+o.h/2};hover=o.name;const tl=tool;if(tl&&g.scene==='room'&&!['cat'].includes(o.id.slice(2))){tool=null;if(tl!=='phone'){sfx.no();say("The front doesn't need tools.","Vorne braucht es kein Werkzeug.");return draw()}}o.act(tl);draw()}});
 sync(actMap,$('acts'),acts().map(([id,n,f])=>({id:'a-'+id,n,f})),(b,o)=>{b.id=o.id;b.textContent=t(o.n);b.style.borderColor=tip===o.id?'#f7c02c':'';b.onclick=()=>{tip=null;sfx.click();o.f();draw()}});
 sync(bar,$('inv'),inv().map(i=>({id:'i-'+i,i})),(b,o)=>{b.id=o.id;if(!b.firstChild){b.append(iconCanvas(o.i),document.createElement('span'))}b.lastChild.textContent=t(ITEMS[o.i]);b.setAttribute('aria-pressed',tool===o.i);b.style.borderColor=tip===o.id?'#f7c02c':'';b.onclick=()=>{tip=null;pick(o.i)}});
 $('act').textContent=t(JOB[g.act-1]);$('msg').textContent=t(g.msg||'');$('hint').textContent=t(["Hint","Tipp"]);$('lang').textContent=opt.lang==='de'?'EN':'DE';$('snd').textContent=t(opt.snd?["Sound on","Ton an"]:["Sound off","Ton aus"]);$('menu').textContent=t(["Menu","Menü"]);
 const J=$('jew');J.replaceChildren(...[['safe','#e8402f'],['dry','#57c7d6'],['clever','#f7c02c']].map(([k,c])=>{const i=document.createElement('i');i.style.setProperty('--c',c);i.className=g[k]?'':'off';return i}));J.setAttribute('aria-label',t([`Jewels: ${[g.safe&&'safe',g.dry&&'dry',g.clever&&'clever'].filter(Boolean).join(', ')||'none'}`,`Juwelen: ${[g.safe&&'sicher',g.dry&&'trocken',g.clever&&'klug'].filter(Boolean).join(', ')||'keine'}`]));
 cv.setAttribute('aria-label',t({room:["Laundry room with the machine","Waschküche mit der Maschine"],back:["Back of the machine","Rückseite der Maschine"],close:["Close-up of the heating element","Nahaufnahme des Heizelements"]}[g.scene]));
 cmd();store.set('save',g)}

// ===== painting =====
function lock(x,y,on){cx.fillStyle=on?'#ffd45a':'#3a3440';cx.fillRect(x+1,y,5,1);cx.fillRect(x,y+1,1,2);cx.fillRect(x+6,y+1,1,2);cx.fillRect(x,y+3,7,5)}
function paint(now){requestAnimationFrame(paint);if(!playing)return;shake=shake>.3?shake*.9:0;const a=calm?0:shake;cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#1c1524';cx.fillRect(0,0,320,160);cx.setTransform(1,0,0,1,Math.round((Math.random()-.5)*2*a),Math.round((Math.random()-.5)*2*a));scene(now);cx.setTransform(1,0,0,1,0,0);effects(now)}
function effects(now){fx=fx.filter(e=>now-e.s<e.ms);for(const e of fx){const u=Math.max(0,(now-e.s)/e.ms),v=calm?.3:u;
 if(e.k==='x'){const r=v<.15?10:7;for(const[c,w]of[['#1c1524',5],['#ff4a30',3]])for(let i=-r;i<=r;i++){cx.fillStyle=c;cx.fillRect(e.x+i-(w>>1)|0,e.y+i-(w>>1)|0,w,w);cx.fillRect(e.x+i-(w>>1)|0,e.y-i-(w>>1)|0,w,w)}}
 if(e.k==='miss'){const h=Math.round(14*(1-v));cx.fillStyle='#e8402f';cx.fillRect(0,0,320,h);cx.fillRect(0,160-h,320,h);cx.fillRect(0,0,h,160);cx.fillRect(320-h,0,h,160)}
 if(e.k==='zap'){cx.fillStyle=`rgba(12,8,24,${.75*(1-v*.4)})`;cx.fillRect(0,0,320,160);const n=calm?1:Math.floor(u*9);for(let b=0;b<6;b++){let x=e.x,y=e.y,q=b*1.05+n*.7;for(let i=0;i<9;i++){const nx=x+Math.cos(q)*9+Math.sin(n*7+i*5+b)*6,ny=y+Math.sin(q)*9+Math.cos(n*5+i*3+b)*6;for(let k=0;k<12;k++){cx.fillStyle=k&1?'#fffbe0':'#ffd45a';cx.fillRect(x+(nx-x)*k/12|0,y+(ny-y)*k/12|0,2,2)}x=nx;y=ny}}cx.fillStyle='#fffbe0';cx.fillRect(e.x-4,e.y-4,9,9);ctxText(cx,'230 V',Math.min(240,Math.max(20,e.x-28)),e.y>90?e.y-60:e.y+44,'#ffd45a',2)}
 if(e.k==='splash'){for(let i=0;i<70;i++){const an=i*2.4,sp=30+(i*37)%90,x=100+Math.cos(an)*sp*v*1.6,y=80+Math.sin(an)*sp*v*.7-60*v+150*v*v,z=2+i%4;cx.fillStyle=['#5aa9c0','#7fd0e0','#d9f6fb'][i%3];cx.fillRect(x|0,y|0,z,z+1)}}
 if(e.k==='scrape'){for(let i=0;i<34;i++){const w=(v*2.5+i*.13)%1,x=60+(i*29)%130+w*46*(i&1?1:-1),y=48+w*w*60-w*30;cx.fillStyle=['#ffd45a','#fffbe0','#ff8a3a'][i%3];cx.fillRect(x|0,y|0,2,2)}cx.fillStyle='#e8402f';for(let j=0;j<3;j++)for(let i=0;i<70*Math.min(1,v*2);i++)cx.fillRect(65+i,14+j*6+((i*7)%3),2,1)}}}
function scene(now){const g=G,f=now/1000;
 if(g.scene==='back'){cx.drawImage(backArt(!g.panel,g.screws,allOn()),0,0);return}
 if(g.scene==='close'){cx.drawImage(closeArt(g),0,0);if(g.tilting)sideView(cx,g.tilt,false);else if(g.inserted&&!g.spun)sideView(cx,g.tilt,true);
  if(g.out&&!g.inserted){cx.fillStyle='#9fe0ee';const y=96+(f*40)%34;cx.fillRect(100,y,2,3)}return}
 // room
 cx.drawImage(roomArt(),0,0);
 cx.save();cx.translate(306,34);if(!g.tap)cx.rotate(Math.PI/2);cx.fillStyle='#1c1524';cx.fillRect(-9,-4,18,8);cx.fillStyle='#e8402f';cx.fillRect(-8,-3,16,6);cx.fillStyle='#ff8a70';cx.fillRect(-8,-3,16,1);cx.restore();
 // cord and plug
 cx.fillStyle='#17171c';const px=g.plug?30:50,py=g.plug?76:110;for(let i=0;i<=240;i++){const u=i/240,x=px+(186-px)*u,y=py+(130-py)*Math.min(1,u*(g.plug?5:2));cx.fillRect(x|0,y|0,3,3)}
 cx.fillStyle='#1c1524';cx.fillRect(px-6,py-6,13,13);cx.fillStyle='#4a4a56';cx.fillRect(px-5,py-5,11,11);cx.fillStyle='#6d6d7c';cx.fillRect(px-5,py-5,11,2);if(!g.plug){cx.fillStyle='#d5dde4';cx.fillRect(px-11,py-3,5,2);cx.fillRect(px-11,py+2,5,2)}
 // machine
 const spin=g.mode==='run'||g.mode==='boot',sh=!calm&&g.mode==='run'?Math.round(Math.sin(f*40)):0,m=machineArt(g.laundry==='in',g.door);cx.drawImage(m,sh,0);
 if(spin&&!g.door){cx.save();cx.beginPath();cx.arc(236+sh,96,27.5,0,7);cx.clip();cx.translate(236+sh,96);cx.rotate(calm?0:f*(g.prog==='spin'?14:4));cx.drawImage(m,-236,-96);cx.restore();if(run&&g.prog!=='spin'){cx.fillStyle='#5fb4cc88';cx.fillRect(214,108,44,2)}}
 const D={err:'F08',boot:'2:45',pausing:'2:45',paused:f%1<.6?'2:45':'',idle:g.prog==='spin'?'SPIN':g.prog?'P '+g.prog:'- -',off:'',h2o:'H2O',f05:'F05'};
 let txt=D[g.mode];if(g.mode==='run'){const u=run?Math.min(1,(now-run.s)/run.ms):0;txt=run&&run.final?Math.round(20+68*u)+'°C':g.prog==='spin'?'1400':g.wet&&g.act===6?Math.round(20+16*u)+'°C':'14°C'}if(g.done)txt='90°C';
 if(g.mode!=='off'){const bad=['err','h2o','f05'].includes(g.mode);if(!bad||f%1<.7)ctxText(cx,txt,245,38,bad?'#ff5a40':'#8df0c0');lock(270,37,locked())}
 if(g.laundry==='in'&&!g.door&&g.misses&&g.mode!=='run'&&g.mode!=='boot'){cx.drawImage(sprite('face',l=>{l.put(S(s=>{s.rr(227,78,16,32,'#7fd0e0',3);s.rr(227,102,26,13,'#7fd0e0',3)}));l.r(227,79,16,4,'#fff');for(const x of[230,237]){l.r(x,88,4,5,'#fff');l.r(x+1,90,2,3,C.ink)}l.r(232,98,6,4,C.ink);l.r(233,100,4,2,'#ff8fa3')}),0,calm?0:Math.round(Math.sin(f*5)));
  cx.fillStyle='#fff6df';for(let i=0;i<Math.min(g.misses,10);i++){const k=i%5,x=214+Math.floor(i/5)*20;if(k<4)cx.fillRect(x+k*4,118,1,9);else for(let q=0;q<17;q++)cx.fillRect(x-2+q,126-(q>>1),1,1)}}
 if(g.jail&&g.laundry==='in'&&!g.door&&g.mode!=='run'){cx.drawImage(sprite('bars',l=>{l.put(S(s=>{for(let i=-2;i<3;i++)s.r(234+i*11,64+Math.abs(i)*5,4,64-Math.abs(i)*10,'#8b97a3');s.r(208,94,56,4,'#8b97a3')}));l.put(S(s=>s.rr(229,92,14,13,C.gold,2)));l.r(235,96,2,5,C.ink)}),0,0)}
 if(g.mode==='h2o')cx.drawImage(sprite('cactus',l=>{l.e(236,120,24,5,'#e2c07a');l.put(S(s=>{s.rr(231,82,10,38,'#4f9a5e',4);s.path([[231,104],[222,104],[222,94]],'#4f9a5e',2);s.path([[241,98],[250,98],[250,88]],'#4f9a5e',2)}));l.r(234,79,4,4,'#ff8fa3')}),0,0);
 if(g.mode==='f05'){cx.fillStyle='#5aa9c0';cx.fillRect(170,146,60,4);cx.fillRect(180,144,40,8);if(!calm)for(let i=0;i<5;i++){const u=(f*.5+i*.2)%1;cx.fillStyle=i&1?'#5a5560':'#77717e';const r=3+u*5|0;cx.fillRect(196+i*8+Math.sin(f*2+i)*4|0,28-u*26|0,r,r)}}
 // start button
 cx.fillStyle='#1c1524';cx.beginPath();cx.arc(299,98,19,0,7);cx.fill();cx.fillStyle=g.mode==='boot'&&f*4%2<1?'#f7c02c':'#fff6df';cx.beginPath();cx.arc(299,98,18,0,7);cx.fill();cx.fillStyle='#8b97a3';cx.beginPath();cx.arc(299,99,13,0,7);cx.fill();cx.fillStyle='#d9dfe4';cx.beginPath();cx.arc(299,98,13,0,7);cx.fill();cx.fillStyle='#1c1524';for(let i=0;i<7;i++)cx.fillRect(291+i,92+i,1,13-i*2);cx.fillRect(300,92,3,13);cx.fillRect(304,92,3,13);
 // props
 cx.drawImage(sprite('bas'+(g.laundry==='basket'),l=>basket(l,24,156,g.laundry==='basket')),0,0);
 if(g.act>=3&&!g.tools)cx.drawImage(sprite('box',l=>toolbox(l,110,156)),0,0);
 const up=g.done||(g.misses>=3&&g.act===1);cx.drawImage(sprite('cat'+up+g.jumper,l=>up?cat(l,276,31,g.jumper):cat(l,90,156,g.jumper)),0,0);
 // hero
 const d=anim.to-anim.hx,mv=Math.abs(d)>1;anim.hx=calm?anim.to:anim.hx+Math.sign(d)*Math.min(Math.abs(d),3);
 const wt=finale?(now-finale)/1000:9,win=g.done,pose=win?'win':mv?(f*8%2<1?'w1':'w2'):anim.to===142?'reach':'idle';
 if(win)anim.to=138;const hx=Math.round(anim.hx);cx.drawImage(g.swim?sprite('sw'+pose+(win&&wt>2)+opt.look,l=>{hero(l,60,173,pose,win&&wt>2,LOOKS[opt.look]);swim(l,60,173)}):heroArt(pose,win&&wt>2,opt.look),hx-60,-16);
 if(win){if(wt<=2){cx.drawImage(sprite('crown',l=>l.put(S(s=>crown(s,40,20)))),hx-40,Math.round(-34+45*Math.min(1,wt/2)))}
  if(!calm)for(let i=0;i<26;i++){cx.fillStyle=['#f7c02c','#e8402f','#57c7d6','#ff8fa3','#5aa77c'][i%5];cx.fillRect((i*53)%320+Math.sin(f*2+i)*6|0,(i*31+f*36)%160|0,3,3)}}
 else if(waiting){cx.fillStyle='#1c1524';cx.fillRect(37,8,58,20);cx.fillStyle='#fff6df';cx.fillRect(38,9,56,18);const u=(f*37%60)|0;ctxText(cx,'0:'+String(u).padStart(2,'0'),54,15,'#1c1524')}
 if(g.mode==='run'&&run&&run.final&&!calm)for(let i=0;i<4;i++){const u=(f*.6+i*.25)%1;cx.fillStyle='#dfeceb';const r=2+u*3|0;cx.fillRect(210+i*14,26-u*22|0,r*2,r)}
 if(g.mode==='boot'){const r=Math.max(0,(bootEnd-now)/bootLen);cx.fillStyle='#1c1524';cx.fillRect(184,4,104,16);cx.fillStyle='#fff6df';cx.fillRect(185,5,102,14);cx.fillStyle='#1c1524';cx.fillRect(187,7,98,10);cx.fillStyle=r<.3?'#e8402f':r<.6?'#f7c02c':'#5fc27a';cx.fillRect(188,8,96*r|0,8)}
}

// ===== start, menu, settings =====
function title(){playing=false;clearT();hush();$('game').hidden=true;$('title').hidden=false;const s=store.get('save');document.documentElement.lang=opt.lang;
 $('new').textContent=t(["New game","Neues Spiel"]);$('cont').textContent=t(["Continue","Weiterspielen"]);$('cont').hidden=!(s&&s.v===1&&!s.done&&(s.act>1||s.misses));$('pickl').textContent=t(["Your hero","Deine Figur"]);$('lang0').textContent=opt.lang==='de'?'English':'Deutsch';$('slowl').textContent=t(["More time for the quick moment","Mehr Zeit beim schnellen Moment"]);$('slow').checked=opt.slow;
 $('disc').textContent=t(["It's a game, not a repair guide. Real machines carry dangerous voltage. If you're not sure, call a professional.","Ein Spiel, keine Reparaturanleitung. Echte Geräte führen gefährliche Spannung. Wenn du unsicher bist, ruf einen Profi."]);
 $('pick').replaceChildren(...LOOKS.map((_,i)=>{const b=document.createElement('button');b.id='look'+i;b.setAttribute('aria-label',t([`Hero ${i+1}`,`Figur ${i+1}`]));b.setAttribute('aria-pressed',opt.look===i);const c=document.createElement('canvas');c.width=c.height=36;c.getContext('2d').drawImage(heroArt('idle',false,i),-42,-49);b.append(c);b.onclick=()=>{opt.look=i;saveOpt();title();$('look'+i).focus()};return b}))}
const saveOpt=()=>store.set('opt',opt);
function settle(){if(['boot','pausing','paused'].includes(G.mode)&&G.laundry==='in'){G.mode='err';G.needBoot=true}else if(G.mode==='boot'||G.mode==='pausing')G.mode='err';else if(G.mode==='run')G.mode='idle';if(G.mode==='paused')G.mode='idle'}
function begin(isNew,from){clearT();tool=null;tip=null;finale=0;waiting=0;const base=fresh();G=isNew?base:Object.assign(base,from||store.get('save'));settle();anim={hx:148,to:148};playing=true;$('title').hidden=true;$('game').hidden=false;
 if(isNew)say("The machine stopped and the door is locked. My laundry is still in there.","Die Maschine steht, die Tür ist zu. Meine Wäsche ist noch drin.");draw();if(isNew){const c=$('card');c.textContent=t(JOB[0]);c.classList.remove('on');void c.offsetWidth;c.classList.add('on')}}
const flip=()=>{opt.lang=opt.lang==='de'?'en':'de';saveOpt()};
$('new').onclick=()=>{sfx.click();begin(true)};$('cont').onclick=()=>{sfx.click();begin(false)};$('lang0').onclick=()=>{flip();title()};$('slow').onchange=e=>{opt.slow=e.target.checked;saveOpt()};
$('hint').onclick=()=>{sfx.click();hint()};$('lang').onclick=()=>{flip();draw()};$('snd').onclick=()=>{opt.snd=!opt.snd;if(!opt.snd)hush();saveOpt();draw()};$('menu').onclick=title;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&playing&&!dlg.open&&tool){tool=null;draw()}});
const hot=window.claude?.hot;hot?.snapshot(()=>({g:playing?G:null}));
const bootUp=d=>{title();if(d&&d.g&&d.g.v===1)begin(false,d.g)};
hot?.ready?hot.ready(bootUp):bootUp(hot?.data);requestAnimationFrame(paint);
}
