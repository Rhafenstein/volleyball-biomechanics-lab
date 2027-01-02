// Keep one navigation and one player mounted across orientation and window changes.
function positionStudyNav() {
  const nav = document.querySelector('.study2 .page-nav');
  const header = document.querySelector('.study2 > header');
  if (!nav || !header) return;
  const home = document.createComment('Desktop study navigation');
  nav.before(home);
  const narrow = matchMedia('(max-width: 960px)');
  function place() {
    const focused = nav.contains(document.activeElement) ? document.activeElement : null;
    if (narrow.matches) header.after(nav);
    else home.after(nav);
    if (focused) focused.focus({preventScroll:true});
  }
  place();
  if (narrow.addEventListener) narrow.addEventListener('change', place);
  else narrow.addListener(place);
}
positionStudyNav();
const all=s=>[...document.querySelectorAll(s)];
const videos=all('video'), panels=all('.rate'),key=document.querySelector('.markers');
function closeMenus(except){
 if(key&&except!==key)key.open=false;
 for(const p of panels)if(p!==except){
  p.firstElementChild.setAttribute('aria-expanded','false');
  p.lastElementChild.inert=true;
 }
}
document.addEventListener('click',e=>closeMenus(e.target.closest('.rate,.markers')));
document.addEventListener('focusin',e=>closeMenus(e.target.closest('.rate,.markers')));
document.addEventListener('keydown',e=>{
 const menu=e.target.closest('.options');
 if(menu&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
  e.preventDefault();
  const options=[...menu.children],i=options.indexOf(e.target);
  options[e.key==='Home'?0:e.key==='End'?options.length-1:(i+(e.key==='ArrowUp'?-1:1)+options.length)%options.length].focus({preventScroll:true});
 }
 if(e.key==='Escape'){document.querySelector('.rate [aria-expanded=true],.markers[open] summary')?.focus();closeMenus()}
});
for(const p of panels){
 const [toggle,menu]=p.children,v=p.closest('.clip').querySelector('video');
 menu.id='speed-'+panels.indexOf(p);toggle.setAttribute('aria-controls',menu.id);
 toggle.onclick=()=>{
  const show=menu.inert;menu.inert=!show;toggle.setAttribute('aria-expanded',show);
  if(show)menu.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
 function sync(){
  toggle.textContent=v.playbackRate+'×';
  toggle.setAttribute('aria-label','Playback speed '+toggle.textContent+', '+v.getAttribute('aria-label'));
  for(const b of menu.children)b.setAttribute('aria-pressed',Number(b.dataset.rate)===v.playbackRate);
 }
 for(const b of menu.children)b.onclick=()=>{v.defaultPlaybackRate=v.playbackRate=Number(b.dataset.rate);sync();closeMenus();toggle.focus({preventScroll:true})};
 v.defaultPlaybackRate=v.playbackRate=.5;v.onratechange=sync;sync();
 v.onplay=()=>{videos.forEach(other=>{if(other!==v)other.pause()});closeMenus()};
}
const links=all('.page-nav a'), sectionsV=links.map(a=>document.querySelector(a.hash));
function track(){
 let i=sectionsV.reduce((a,s,i)=>s.getBoundingClientRect().top<Math.min(230,innerHeight*.42)?i:a,0);
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)i=sectionsV.length-1;
 links.forEach((a,j)=>j===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 if(scrollY>100)try{localStorage.setItem('vbl:'+document.body.dataset.id,links[i].hash)}catch{}
}
addEventListener('scroll',track,{passive:true});addEventListener('resize',track);track();
const change=document.querySelector('#clean'),marks=document.querySelector('#marks');
let on=true;
for(const v of videos)v.dataset.marked=v.getAttribute('src');
change.onclick=()=>{
 on=!on;change.textContent=(on?'Hide ':'Show ')+(document.body.dataset.id==='A001'?'drawing':'joint dots');change.setAttribute('aria-pressed',!on);
 videos.forEach(v=>{
  const time=v.readyState?v.currentTime:+(v.dataset.position||0),run=!v.paused,speed=v.defaultPlaybackRate;
  v.dataset.position=time;
  v.onloadedmetadata=()=>{v.currentTime=time;v.playbackRate=speed;if(run&&!v.closest('.clip').hidden)v.play().catch(()=>{})};
  v.src=on?v.dataset.marked:v.dataset.clean;
  v.poster=on?v.dataset.poster:v.dataset.plain;
  if(!v.closest('.clip').hidden)v.load();
 });
};
marks.onclick=()=>{marks.textContent=document.body.classList.toggle('noMarks')?'Show picture marks':'Hide picture marks'};
for(const v of videos){const el=v.closest('.clip');el.append(el.querySelector('.clipnote'))}

;(()=>{
const d=document.createElement('dialog')
d.id='pictureDialog';d.setAttribute('aria-labelledby','pictureCaption')
d.innerHTML='<div><span id="pictureCaption"></span><button type="button">Close ×</button></div><section></section>'
document.body.append(d)
const box=d.querySelector('section'),cap=d.querySelector('span')
d.querySelector('button').onclick=()=>d.close()
d.onclick=e=>{if(e.target===d)d.close()}
d.onclose=()=>{box.querySelector('video')?.pause();box.replaceChildren()}
for(const b of document.querySelectorAll('#F01 .photoFrame'))b.onclick=()=>{
 const img=b.querySelector('img').cloneNode();img.loading='eager';cap.textContent=img.alt;box.replaceChildren(img);d.showModal()
}
for(const b of document.querySelectorAll('[data-loop]'))b.onclick=()=>{
 const second=b.dataset.loop==='1',v=document.createElement('video'),start=((second?1166:890)-843)/60,end=((second?1212:936)-843)/60
 videos.forEach(x=>x.pause());v.controls=v.muted=v.playsInline=true;v.src=videos[0].dataset.clean
 v.defaultPlaybackRate=v.playbackRate=.25;v.onloadedmetadata=()=>{v.currentTime=start}
 v.ontimeupdate=()=>{if(v.currentTime>=end||v.currentTime<start-.05)v.currentTime=start}
 cap.textContent=(second?'Return':'First ball')+' · 0.25×';box.replaceChildren(v);d.showModal();v.play().catch(()=>{})
}
})()
