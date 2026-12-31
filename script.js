"use strict";
const introUrl = window.MARC_SITE?.introVideoUrl?.trim();
if (introUrl) {
  try {
    const url = new URL(introUrl);
    const link = document.getElementById('intro-video-link');
    if (link && url.protocol === 'https:') link.href = url.href;
  } catch { /* Keep the existing working introduction link. */ }
}
// Card list on the homepage: one category (in the address, e.g. #games) plus one tag.
// Without JavaScript every card is visible.
{
const $=i=>document.getElementById(i),cards=[...document.querySelectorAll('.card')],bar=[...document.querySelectorAll('.bar a')];
const NAME={all:'things',tools:'tools',games:'games',workshops:'workshops',events:'events',articles:'articles and videos'};
// addresses used by older links, on this site and elsewhere
const OLD={work:'tools',private:'tools',found:'tools',teams:'tools',makers:'tools',watch:'articles'};
let cat='all',tag='',open=false;
const has=(c,t)=>!t||c.dataset.tags.split('|').includes(t);
function draw(){
  const pool=cards.filter(c=>cat==='all'||c.dataset.cat===cat),counts={};
  pool.forEach(c=>c.dataset.tags.split('|').forEach(t=>counts[t]=(counts[t]||0)+1));
  if(tag&&!counts[tag])tag='';
  const hits=pool.filter(c=>has(c,tag)),few=cat==='all'&&!tag&&!open;
  cards.forEach(c=>c.hidden=!hits.includes(c)||(few&&!('top' in c.dataset)));
  bar.forEach(a=>a.dataset.cat===cat?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  // on a phone the bar scrolls sideways: keep the chosen filter in sight
  const on=bar.find(a=>a.dataset.cat===cat),strip=on.parentElement;strip.scrollLeft=on.offsetLeft-(strip.clientWidth-on.offsetWidth)/2;
  $('more').hidden=!few;
  $('status').textContent=few?`${hits.filter(c=>!c.hidden).length} picks out of ${cards.length}`:`${hits.length} ${NAME[cat]}${tag?`, tag “${tag}”`:''}`;
  const names=Object.keys(counts).filter(t=>t===tag||(counts[t]>(cat==='all'?3:1)&&counts[t]<pool.length)).sort((a,b)=>counts[b]-counts[a]);
  $('tagbar').replaceChildren(...names.map(t=>{const b=document.createElement('button');b.type='button';b.dataset.tag=t;b.textContent=t===tag?`${t} ×`:`${t} ${counts[t]}`;b.setAttribute('aria-pressed',t===tag);return b}));
  document.querySelectorAll('.tags button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tag===tag));
}
function toList(){const y=document.querySelector('.bar').parentElement.getBoundingClientRect();if(y.top<0||y.top>innerHeight*.6)$('work').scrollIntoView()}
function route(){let h=location.hash.slice(1);h=OLD[h]||h;if(h in NAME){cat=h;tag='';open=false;draw();toList()}}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tag]');if(b){const t=b.dataset.tag;tag=tag===t?'':t;const inBar=b.closest('#tagbar');draw();if(inBar)[...$('tagbar').children].find(x=>x.dataset.tag===t)?.focus();else toList();return}
  const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)route();
});
$('more').onclick=()=>{const next=cards.find(c=>c.hidden);open=true;draw();next?.querySelector('h3 a')?.focus({preventScroll:true})};
addEventListener('hashchange',route);draw();route();
}
